#
# This file is part of PKPDApp (https://github.com/pkpdapp-team/pkpdapp) which
# is released under the BSD 3-clause license. See accompanying LICENSE.md for
# copyright notice and full license details.
#
import pkpdapp.tests  # noqa: F401
import tempfile
from datetime import timedelta
from unittest import mock

from django.core.files.base import ContentFile
from django.test import TestCase, override_settings
from django.utils import timezone

from pkpdapp.models import Compound, Document, Project
from pkpdapp.utils import chatbot, chatbot_documents, document_processing, safe_fetch

CHUNKS = [
    {
        "text": "t",
        "raw_text": "t",
        "filename": "up.pdf",
        "chunk_index": 0,
        "pages": [1],
    }
]


class ProcessDocumentTestCase(TestCase):
    def setUp(self):
        media = tempfile.TemporaryDirectory()
        self.addCleanup(media.cleanup)
        override = override_settings(MEDIA_ROOT=media.name)
        override.enable()
        self.addCleanup(override.disable)
        project = Project.objects.create(
            name="mine", compound=Compound.objects.create(name="demo")
        )
        self.document = Document(
            filename="up.pdf",
            project=project,
            status=Document.Status.PROCESSING,
            processing_started_at=timezone.now(),
        )
        self.document.file.save("up.pdf", ContentFile(b"%PDF-1.4"))

        self.chunk_pdf = self.patch("chunk_pdf", return_value=CHUNKS)
        self.add = self.patch_docs("add_project_document", return_value=1)
        self.delete = self.patch_docs("delete_project_document")
        patch = mock.patch("pkpdapp.utils.chatbot.get_client")
        patch.start()
        self.addCleanup(patch.stop)

    def patch(self, name, **kwargs):
        patch = mock.patch.object(document_processing, name, **kwargs)
        self.addCleanup(patch.stop)
        return patch.start()

    def patch_docs(self, name, **kwargs):
        patch = mock.patch.object(document_processing.chatbot_documents, name, **kwargs)
        self.addCleanup(patch.stop)
        return patch.start()

    def reload(self):
        return Document.objects.get(pk=self.document.pk)

    def test_a_processed_document_is_ready(self):
        document_processing.process_document(self.document.id)
        document = self.reload()
        self.assertEqual(document.status, Document.Status.READY)
        self.assertEqual(document.chunk_count, 1)
        self.assertEqual(document.error, "")
        path, filename = self.chunk_pdf.call_args.args
        self.assertEqual(path.read_bytes(), b"%PDF-1.4")
        self.assertEqual(filename, "up.pdf")
        self.assertEqual(self.add.call_args.kwargs["chunks"], CHUNKS)

    def test_a_failure_is_recorded_and_leaves_no_chunks(self):
        self.chunk_pdf.side_effect = ValueError("not readable")
        document_processing.process_document(self.document.id)
        document = self.reload()
        self.assertEqual(document.status, Document.Status.FAILED)
        self.assertEqual(document.error, "not readable")
        self.delete.assert_called_once_with(document_id=document.id)

    def test_an_embedding_failure_is_recorded(self):
        self.add.side_effect = RuntimeError("embedding service down")
        document_processing.process_document(self.document.id)
        self.assertEqual(self.reload().status, Document.Status.FAILED)

    def test_a_long_error_is_cut_short(self):
        self.chunk_pdf.side_effect = ValueError("x" * 5000)
        document_processing.process_document(self.document.id)
        self.assertEqual(len(self.reload().error), chatbot_documents.MAX_ERROR_LENGTH)

    def test_a_failing_clean_up_does_not_hide_the_error(self):
        self.chunk_pdf.side_effect = ValueError("not readable")
        self.delete.side_effect = RuntimeError("qdrant down")
        document_processing.process_document(self.document.id)
        self.assertEqual(self.reload().error, "not readable")

    def test_a_document_deleted_meanwhile_loses_its_chunks(self):
        def delete_then_return(**kwargs):
            Document.objects.filter(pk=self.document.pk).delete()
            return 1

        self.add.side_effect = delete_then_return
        document_processing.process_document(self.document.id)
        self.delete.assert_called_once_with(document_id=self.document.id)

    def test_an_unknown_document_is_ignored(self):
        document_processing.process_document(0)
        self.chunk_pdf.assert_not_called()

    def test_start_processing_runs_in_a_thread(self):
        with mock.patch.object(document_processing, "process_document") as process:
            document_processing.start_processing(7).join(timeout=5)
        process.assert_called_once_with(7)

    def test_mark_processing_resets_the_outcome(self):
        Document.objects.filter(pk=self.document.pk).update(
            status="failed", error="boom", chunk_count=3, processing_started_at=None
        )
        document_processing.mark_processing(self.reload())
        document = self.reload()
        self.assertEqual(document.status, Document.Status.PROCESSING)
        self.assertEqual(document.error, "")
        self.assertIsNone(document.chunk_count)
        self.assertIsNotNone(document.processing_started_at)

    def test_only_old_processing_documents_are_marked_failed(self):
        Document.objects.filter(pk=self.document.pk).update(
            processing_started_at=timezone.now() - timedelta(hours=1)
        )
        self.assertEqual(document_processing.fail_stale_documents(), 0)
        Document.objects.filter(pk=self.document.pk).update(
            processing_started_at=timezone.now() - timedelta(hours=3)
        )
        self.assertEqual(document_processing.fail_stale_documents(), 1)
        self.assertEqual(self.reload().status, Document.Status.FAILED)

    def test_every_processing_document_can_be_marked_failed(self):
        self.assertEqual(document_processing.fail_processing_documents(), 1)
        self.assertEqual(self.reload().status, Document.Status.FAILED)
        self.assertEqual(document_processing.fail_processing_documents(), 0)


PAGE = safe_fetch.FetchResult(
    url="https://docs.example.com/page", kind="html", body=b"<p>new</p>"
)
URL_CHUNKS = [{**CHUNKS[0], "filename": "docs.example.com/page", "pages": []}]


class ProcessUrlDocumentTestCase(TestCase):
    def setUp(self):
        media = tempfile.TemporaryDirectory()
        self.addCleanup(media.cleanup)
        override = override_settings(MEDIA_ROOT=media.name)
        override.enable()
        self.addCleanup(override.disable)
        project = Project.objects.create(
            name="mine", compound=Compound.objects.create(name="demo")
        )
        self.document = Document.objects.create(
            filename="docs.example.com/page",
            project=project,
            source_url="https://docs.example.com/page",
            status=Document.Status.PROCESSING,
            processing_started_at=timezone.now(),
        )
        self.fetch = self.patch(document_processing, "fetch_url", return_value=PAGE)
        self.chunk_html = self.patch(
            document_processing, "chunk_html", return_value=URL_CHUNKS
        )
        self.chunk_pdf = self.patch(
            document_processing, "chunk_pdf", return_value=URL_CHUNKS
        )
        self.add = self.patch(
            document_processing.chatbot_documents,
            "add_project_document",
            return_value=1,
        )
        self.delete = self.patch(
            document_processing.chatbot_documents, "delete_project_document"
        )
        self.patch(chatbot, "get_client")

    def patch(self, target, name, **kwargs):
        patch = mock.patch.object(target, name, **kwargs)
        self.addCleanup(patch.stop)
        return patch.start()

    def reload(self):
        return Document.objects.get(pk=self.document.pk)

    def give_content(self, body=b"<p>old</p>", count=4):
        """As if the page had been fetched and processed before."""
        self.document.file.save("old.html", ContentFile(body))
        Document.objects.filter(pk=self.document.pk).update(chunk_count=count)

    def test_a_page_is_fetched_chunked_stored_and_ready(self):
        document_processing.process_document(self.document.id)
        document = self.reload()
        self.assertEqual(document.status, Document.Status.READY)
        self.assertEqual(document.chunk_count, 1)
        self.assertIsNotNone(document.updated_at)
        self.assertEqual(document.file.read(), b"<p>new</p>")
        self.assertTrue(document.file.name.endswith(".html"))
        self.assertEqual(self.fetch.call_args.args[0], document.source_url)
        self.chunk_html.assert_called_once_with(b"<p>new</p>", document.filename)
        self.chunk_pdf.assert_not_called()

    def test_a_pdf_at_a_url_is_read_as_a_pdf(self):
        self.fetch.return_value = safe_fetch.FetchResult(
            url="https://docs.example.com/a.pdf", kind="pdf", body=b"%PDF-1.4 x"
        )
        document_processing.process_document(self.document.id)
        self.chunk_html.assert_not_called()
        path, filename = self.chunk_pdf.call_args.args
        self.assertEqual(filename, "docs.example.com/page")
        document = self.reload()
        self.assertEqual(document.status, Document.Status.READY)
        self.assertTrue(document.file.name.endswith(".pdf"))

    def test_a_page_that_cannot_be_fetched_fails_the_document(self):
        self.fetch.side_effect = safe_fetch.FetchError("An error (404).")
        document_processing.process_document(self.document.id)
        document = self.reload()
        self.assertEqual(document.status, Document.Status.FAILED)
        self.assertIn("404", document.error)
        self.chunk_html.assert_not_called()
        self.assertFalse(document.file)

    def test_a_refresh_that_cannot_fetch_keeps_what_the_document_had(self):
        self.give_content()
        self.fetch.side_effect = safe_fetch.FetchError("It took too long to answer.")
        document_processing.process_document(self.document.id)
        document = self.reload()
        self.assertEqual(document.status, Document.Status.READY)
        self.assertEqual(document.chunk_count, 4)
        self.assertIn("Could not refresh", document.error)
        self.assertIn("took too long", document.error)
        self.assertEqual(document.file.read(), b"<p>old</p>")
        self.delete.assert_not_called()  # the chunks are still there

    def test_a_refresh_replaces_the_file_and_the_chunks(self):
        self.give_content()
        old_name = self.document.file.name
        document_processing.process_document(self.document.id)
        document = self.reload()
        self.assertEqual(document.file.read(), b"<p>new</p>")
        self.assertFalse(document.file.storage.exists(old_name))
        self.assertEqual(document.chunk_count, 1)
        self.assertEqual(document.error, "")

    def test_a_refresh_of_an_unchanged_page_embeds_nothing(self):
        self.give_content(body=PAGE.body)
        document_processing.process_document(self.document.id)
        document = self.reload()
        self.assertEqual(document.status, Document.Status.READY)
        self.assertEqual(document.chunk_count, 4)
        self.assertIsNotNone(document.updated_at)
        self.chunk_html.assert_not_called()
        self.add.assert_not_called()

    def test_a_retry_of_an_unchanged_page_still_embeds_it(self):
        # failed documents have no chunks, so the same page must be read again
        self.give_content(body=PAGE.body, count=None)
        document_processing.process_document(self.document.id)
        self.add.assert_called_once()
        self.assertEqual(self.reload().chunk_count, 1)

    def test_a_chunking_failure_is_recorded(self):
        self.chunk_html.side_effect = ValueError("no text found")
        document_processing.process_document(self.document.id)
        document = self.reload()
        self.assertEqual(document.status, Document.Status.FAILED)
        self.assertEqual(document.error, "no text found")
        self.assertFalse(document.file)  # nothing stored for a failed page

    def test_a_document_deleted_while_fetching_leaves_no_file(self):
        def delete_then_return(*args, **kwargs):
            Document.objects.filter(pk=self.document.pk).delete()
            return 1

        self.add.side_effect = delete_then_return
        document_processing.process_document(self.document.id)
        self.delete.assert_called_once_with(document_id=self.document.id)
        storage = Document._meta.get_field("file").storage
        files = storage.listdir("documents")[1] if storage.exists("documents") else []
        self.assertEqual(files, [])

    def test_a_refresh_that_fails_after_fetching_keeps_what_the_document_had(self):
        self.give_content()
        self.add.side_effect = RuntimeError("embedding service down")
        document_processing.process_document(self.document.id)
        document = self.reload()
        self.assertEqual(document.status, Document.Status.READY)
        self.assertEqual(document.chunk_count, 4)
        self.assertIn("Could not refresh: embedding service down", document.error)
        self.assertEqual(document.file.read(), b"<p>old</p>")
        self.delete.assert_not_called()

    def test_names_that_slugify_alike_get_different_file_names(self):
        names = ["example.com/a/b", "example.com/a-b", "example.com/a/b?x=1"]
        files = {document_processing.page_file_name(n, "html") for n in names}
        self.assertEqual(len(files), 3)
        long = "example.com/" + "a" * 200
        self.assertNotEqual(
            document_processing.page_file_name(long + "1", "html"),
            document_processing.page_file_name(long + "2", "html"),
        )

    def test_mark_processing_for_a_refresh_keeps_the_chunk_count(self):
        self.give_content(count=4)
        document_processing.mark_processing(self.reload(), refresh=True)
        self.assertEqual(self.reload().chunk_count, 4)
        document_processing.mark_processing(self.reload())
        self.assertIsNone(self.reload().chunk_count)
