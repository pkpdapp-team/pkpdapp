#
# This file is part of PKPDApp (https://github.com/pkpdapp-team/pkpdapp) which
# is released under the BSD 3-clause license. See accompanying LICENSE.md for
# copyright notice and full license details.
#
"""Shared documents that are web pages: `documents chunk --url`, `ingest` and
`refresh-urls`."""
import pkpdapp.tests  # noqa: F401
import io
import json
import tempfile
from pathlib import Path
from unittest import mock

from django.core.management import call_command
from django.core.management.base import CommandError
from django.test import TestCase, override_settings
from qdrant_client import QdrantClient

from pkpdapp.models import Document
from pkpdapp.management.commands import documents as documents_command
from pkpdapp.utils import (
    chatbot,
    chatbot_documents,
    document_chunking,
    document_processing,
    safe_fetch,
)
from pkpdapp.tests.test_utils.test_chatbot_documents import fake_embed

URL = "https://docs.example.com/guide/intro"
NAME = "docs.example.com/guide/intro"


def page(body=b"<p>TMDD binding</p>"):
    return safe_fetch.FetchResult(url=URL, kind="html", body=body)


def chunks_of(html, filename, count=1):
    text = html.decode()
    return [
        {
            "text": f"{text} {index}",
            "raw_text": text,
            "filename": filename,
            "chunk_index": index,
            "pages": [],
            "headings": [],
        }
        for index in range(count)
    ]


class UrlDocumentsTestCase(TestCase):
    def setUp(self):
        self.media = tempfile.TemporaryDirectory()
        self.addCleanup(self.media.cleanup)
        self.work = tempfile.TemporaryDirectory()
        self.addCleanup(self.work.cleanup)
        override = override_settings(
            MEDIA_ROOT=self.media.name, CHATBOT_EMBEDDING_MODEL="model-a"
        )
        override.enable()
        self.addCleanup(override.disable)
        self.pages_dir = Path(self.work.name) / "pages"
        self.qdrant = QdrantClient(":memory:")
        self.fetch = self.patch(safe_fetch, "fetch_url", return_value=page())
        self.patch(safe_fetch, "check_url", side_effect=safe_fetch.canonical_url)
        self.patch(chatbot_documents, "get_qdrant", return_value=self.qdrant)
        self.patch(chatbot_documents, "embed", side_effect=fake_embed)
        self.patch(document_chunking, "make_chunker")
        self.chunk_html = self.patch(
            document_chunking,
            "chunk_html",
            side_effect=lambda html, filename: chunks_of(html, filename),
        )
        self.patch(document_chunking, "chunk_pdf")
        self.patch(
            document_processing,
            "chunk_html",
            side_effect=lambda html, filename: chunks_of(html, filename),
        )
        self.patch(chatbot, "get_client")
        self.patch(documents_command, "get_client")

    def patch(self, target, name, **kwargs):
        patch = mock.patch.object(target, name, **kwargs)
        self.addCleanup(patch.stop)
        return patch.start()

    def chunk(self, *args):
        out = io.StringIO()
        call_command(
            "documents",
            "chunk",
            *args,
            "--pdf-dir",
            str(Path(self.work.name) / "pdfs"),
            "--work-dir",
            self.work.name,
            "--pages-dir",
            str(self.pages_dir),
            stdout=out,
        )
        return out.getvalue()

    def chunks_path(self):
        return Path(self.work.name) / "chunks.jsonl"

    def ingest(self):
        call_command(
            "documents",
            "ingest",
            str(self.chunks_path()),
            "--pdfs",
            str(Path(self.work.name) / "pdfs"),
            "--pages",
            str(self.pages_dir),
        )

    def test_chunk_fetches_saves_and_chunks_a_page(self):
        (Path(self.work.name) / "pdfs").mkdir()
        self.chunk("--url", URL)
        pages = chatbot_documents.load_pages(self.pages_dir)
        self.assertEqual(list(pages), [NAME])
        self.assertEqual(pages[NAME]["url"], URL)
        self.assertEqual(
            (self.pages_dir / pages[NAME]["file"]).read_bytes(), b"<p>TMDD binding</p>"
        )
        [line] = self.chunks_path().read_text().splitlines()
        self.assertEqual(json.loads(line)["filename"], NAME)

    def test_chunk_reads_urls_from_a_file_ignoring_comments(self):
        urls = Path(self.work.name) / "urls.txt"
        urls.write_text(f"# the guide\n{URL}  # intro\n\n")
        self.chunk("--urls-file", str(urls))
        self.assertEqual(list(chatbot_documents.load_pages(self.pages_dir)), [NAME])

    def test_urls_whose_names_slugify_alike_keep_their_own_pages(self):
        bodies = {
            "https://example.com/a/b": b"<p>first</p>",
            "https://example.com/a-b": b"<p>second</p>",
        }
        self.fetch.side_effect = lambda url, **kw: safe_fetch.FetchResult(
            url=url, kind="html", body=bodies[url]
        )
        self.chunk(
            "--url", "https://example.com/a/b", "--url", "https://example.com/a-b"
        )
        pages = chatbot_documents.load_pages(self.pages_dir)
        self.assertEqual(len(pages), 2)
        saved = {
            page["url"]: (self.pages_dir / page["file"]).read_bytes()
            for page in pages.values()
        }
        self.assertEqual(saved, bodies)

    def test_chunk_keeps_pages_fetched_earlier(self):
        self.chunk("--url", URL)
        self.chunk("--url", "https://docs.example.com/other")
        self.assertEqual(len(chatbot_documents.load_pages(self.pages_dir)), 2)
        self.assertEqual(len(self.chunks_path().read_text().splitlines()), 2)

    def test_chunk_reports_a_page_it_cannot_fetch(self):
        self.fetch.side_effect = safe_fetch.FetchError("The site took too long.")
        with self.assertRaisesRegex(CommandError, "could not read"):
            self.chunk("--url", URL)
        self.assertEqual(chatbot_documents.load_pages(self.pages_dir), {})

    def test_chunk_with_nothing_to_read_is_refused(self):
        with self.assertRaisesRegex(CommandError, "no PDFs"):
            self.chunk()

    def test_ingest_stores_the_page_as_a_shared_document_with_its_url(self):
        self.chunk("--url", URL)
        self.ingest()
        document = Document.objects.get(project=None, filename=NAME)
        self.assertEqual(document.source_url, URL)
        self.assertIsNotNone(document.updated_at)
        with document.file.open("rb") as stored:
            self.assertEqual(stored.read(), b"<p>TMDD binding</p>")
        self.assertEqual(self.qdrant.count(chatbot_documents.COLLECTION).count, 1)

    def test_ingest_refuses_a_page_whose_file_is_missing(self):
        self.chunk("--url", URL)
        for file in self.pages_dir.glob("*.html"):
            file.unlink()
        with self.assertRaisesRegex(CommandError, "no saved page"):
            self.ingest()
        self.assertEqual(Document.objects.count(), 0)

    def refresh(self, *args):
        out = io.StringIO()
        call_command("documents", "refresh-urls", *args, stdout=out)
        return out.getvalue()

    def test_refresh_updates_a_changed_page_and_removes_its_old_chunks(self):
        self.chunk("--url", URL)
        self.ingest()
        self.chunk_html.side_effect = lambda html, filename: chunks_of(
            html, filename, count=1
        )
        self.fetch.return_value = page(b"<p>NONMEM now</p>")
        self.chunk_html.reset_mock()
        output = self.refresh()
        self.assertIn("stored", output)
        document = Document.objects.get(filename=NAME)
        with document.file.open("rb") as stored:
            self.assertEqual(stored.read(), b"<p>NONMEM now</p>")
        self.assertIsNotNone(document.updated_at)
        # one chunk, the new one: the old text was replaced, not added to
        points = list(chatbot_documents._scroll_all(
            self.qdrant, chatbot_documents.COLLECTION, with_payload=True
        ))
        self.assertEqual([p.payload["raw_text"] for p in points], ["<p>NONMEM now</p>"])

    def test_refresh_drops_the_chunks_a_shorter_page_no_longer_has(self):
        self.chunk_html.side_effect = lambda html, filename: chunks_of(
            html, filename, count=3
        )
        self.chunk("--url", URL)
        self.ingest()
        self.assertEqual(self.qdrant.count(chatbot_documents.COLLECTION).count, 3)
        self.chunk_html.side_effect = lambda html, filename: chunks_of(
            html, filename, count=1
        )
        self.fetch.return_value = page(b"<p>short</p>")
        self.assertIn("2 removed", self.refresh())
        self.assertEqual(self.qdrant.count(chatbot_documents.COLLECTION).count, 1)

    def test_refresh_of_an_unchanged_page_embeds_nothing(self):
        self.chunk("--url", URL)
        self.ingest()
        self.chunk_html.reset_mock()
        with mock.patch.object(chatbot_documents, "embed") as embed:
            self.assertIn("unchanged", self.refresh())
        embed.assert_not_called()
        self.chunk_html.assert_not_called()

    def test_refresh_reports_a_page_it_cannot_fetch_and_keeps_the_rest(self):
        self.chunk("--url", URL)
        self.ingest()
        self.fetch.side_effect = safe_fetch.FetchError("gone (404)")
        with self.assertRaisesRegex(CommandError, "could not refresh"):
            self.refresh()
        self.assertEqual(self.qdrant.count(chatbot_documents.COLLECTION).count, 1)
        document = Document.objects.get(filename=NAME)
        with document.file.open("rb") as stored:
            self.assertEqual(stored.read(), b"<p>TMDD binding</p>")

    def test_refresh_of_an_unknown_page_is_refused(self):
        with self.assertRaisesRegex(CommandError, "no shared page"):
            self.refresh("https://example.com/unknown")

    def test_refresh_ignores_project_documents(self):
        from pkpdapp.models import Compound, Project

        project = Project.objects.create(
            name="p", compound=Compound.objects.create(name="c")
        )
        Document.objects.create(
            filename="x", project=project, source_url="https://example.com/x"
        )
        self.assertEqual(self.refresh(), "")
        self.fetch.assert_not_called()
