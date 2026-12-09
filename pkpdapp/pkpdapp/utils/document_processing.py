#
# This file is part of PKPDApp (https://github.com/pkpdapp-team/pkpdapp) which
# is released under the BSD 3-clause license. See accompanying LICENSE.md for
# copyright notice and full license details.
#
"""Make a project document (an uploaded PDF, or a web page) searchable, in a
background thread.

Fetching a page and reading a PDF take from seconds to minutes, so the request
returns at once with the document `processing`, and a thread fetches the page
if there is a URL, chunks and embeds it, then marks it `ready` or `failed`.
Refreshing a page is the same again; if the page cannot be fetched, the document
keeps the content it had and says why in `error`.

There is no task queue: a thread lives and dies with its gunicorn worker, so a
document whose worker was restarted stays `processing` until
`fail_stale_documents` marks it failed, and the user can retry it.
"""
import hashlib
import logging
import tempfile
import threading
from datetime import timedelta
from pathlib import Path

from django.core.files.base import ContentFile
from django.db import close_old_connections, connection
from django.utils import timezone
from django.utils.text import slugify

from pkpdapp.models import Document
from pkpdapp.utils import chatbot_documents
from pkpdapp.utils.document_chunking import chunk_html, chunk_pdf
from pkpdapp.utils.safe_fetch import FetchError, FetchResult, fetch_url

logger = logging.getLogger(__name__)

# docling uses a lot of memory, so one conversion at a time per process
_conversion_slot = threading.Semaphore(1)
# longer than any conversion should take
STALE_AFTER = timedelta(hours=2)


def mark_processing(document: Document, refresh: bool = False) -> None:
    """Start (or restart) processing. A refresh keeps the chunk count, which is
    how processing knows the document still has content to fall back on."""
    document.status = Document.Status.PROCESSING
    document.error = ""
    if not refresh:
        document.chunk_count = None
    document.processing_started_at = timezone.now()
    document.save(
        update_fields=["status", "error", "chunk_count", "processing_started_at"]
    )


def fail_processing_documents(started_before=None) -> int:
    """Mark documents that are still processing as failed, e.g. because their
    thread is gone; only those started before the given time, if one is given."""
    documents = Document.objects.filter(status=Document.Status.PROCESSING)
    if started_before is not None:
        documents = documents.filter(processing_started_at__lt=started_before)
    return documents.update(
        status=Document.Status.FAILED, error="Processing was interrupted."
    )


def fail_stale_documents() -> int:
    """Mark documents whose processing never finished as failed."""
    return fail_processing_documents(started_before=timezone.now() - STALE_AFTER)


def page_file_name(name: str, extension: str) -> str:
    """The name a saved page is stored under: its document name, made safe.

    Slugifying drops characters, so two names can give the same slug; a hash
    of the whole name tells them apart.
    """
    digest = hashlib.sha256(name.encode()).hexdigest()[:8]
    return f"{slugify(name)[:80] or 'page'}-{digest}.{extension}"


def store_page(document: Document, page: FetchResult) -> None:
    """Save the fetched page as the document's file, replacing the old one."""
    old_name = document.file.name
    extension = "html" if page.kind == "html" else "pdf"
    name = f"documents/{page_file_name(document.filename, extension)}"
    storage = document.file.storage
    new_name = storage.save(name, ContentFile(page.body))
    updated = Document.objects.filter(pk=document.pk).update(file=new_name)
    if not updated:
        storage.delete(new_name)  # deleted while it was processing
        return
    if old_name and old_name != new_name:
        try:
            storage.delete(old_name)
        except Exception:
            logger.exception(f"could not delete the old file {old_name}")


def same_as_stored(document: Document, page: FetchResult) -> bool:
    try:
        if document.file.size != len(page.body):
            return False
        with document.file.open("rb") as stored:
            return stored.read() == page.body
    except (OSError, ValueError):
        return False


def chunks_of_page(document: Document, page: FetchResult) -> list[dict]:
    if page.kind == "pdf":
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory) / "page.pdf"
            path.write_bytes(page.body)
            return chunk_pdf(path, document.filename)
    return chunk_html(page.body, document.filename)


def _fail(document_id: int, had_content: bool, error: Exception) -> None:
    """Record a failure. A refresh (the document had content) keeps what it had,
    which is still searchable, and says why in `error`."""
    message = str(error) or type(error).__name__
    if had_content:
        # a refresh: what the document had is still searchable
        Document.objects.filter(pk=document_id).update(
            status=Document.Status.READY,
            error=f"Could not refresh: {message}"[: chatbot_documents.MAX_ERROR_LENGTH],
        )
    else:
        chatbot_documents.record_failure(document_id=document_id, error=error)


def process_document(document_id: int) -> None:
    """Fetch (if a page), chunk and embed a document, and record how it went.
    Never raises."""
    # imported here: chatbot imports chatbot_documents, which imports models
    from pkpdapp.utils.chatbot import get_client

    document = Document.objects.filter(pk=document_id).first()
    if document is None:
        return
    had_content = document.chunk_count is not None
    page = None
    try:
        if document.source_url:
            try:
                page = fetch_url(document.source_url, kinds=("html", "pdf"))
            except FetchError as error:
                _fail(document_id, had_content, error)
                return
            if had_content and same_as_stored(document, page):
                # nothing changed, so the chunks are still right
                Document.objects.filter(pk=document_id).update(
                    status=Document.Status.READY, error="", updated_at=timezone.now()
                )
                return
        with _conversion_slot:
            if page is None:
                chunks = chunk_pdf(Path(document.file.path), document.filename)
            else:
                chunks = chunks_of_page(document, page)
        count = chatbot_documents.add_project_document(
            client=get_client(), document=document, chunks=chunks
        )
        if page is not None:
            store_page(document, page)
    except Exception as error:
        logger.exception(f"could not process document {document_id}")
        _fail(document_id, had_content, error)
        return
    updated = Document.objects.filter(pk=document_id).update(
        status=Document.Status.READY,
        error="",
        chunk_count=count,
        updated_at=timezone.now(),
    )
    if not updated:
        # deleted while it was processing
        chatbot_documents.delete_project_document(document_id=document_id)


def _run(document_id: int) -> None:
    try:
        process_document(document_id)
    finally:
        # a thread's database connection is not closed for it
        close_old_connections()
        connection.close()


def start_processing(document_id: int) -> threading.Thread:
    thread = threading.Thread(
        target=_run,
        args=(document_id,),
        name=f"process-document-{document_id}",
        daemon=True,
    )
    thread.start()
    return thread
