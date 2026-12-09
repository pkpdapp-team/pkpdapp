#
# This file is part of PKPDApp (https://github.com/pkpdapp-team/pkpdapp) which
# is released under the BSD 3-clause license. See accompanying LICENSE.md for
# copyright notice and full license details.
#
import pkpdapp.tests  # noqa: F401
import tempfile

from django.contrib.auth.models import User
from unittest import mock

from django.core.files.base import ContentFile
from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import override_settings
from rest_framework import status
from rest_framework.test import APIClient, APITestCase

from pkpdapp.api.serializers import DocumentSerializer
from pkpdapp.models import Compound, Document, Project, ProjectAccess
from pkpdapp.utils import safe_fetch


class DocumentViewTestCase(APITestCase):
    def setUp(self):
        media = tempfile.TemporaryDirectory()
        self.addCleanup(media.cleanup)
        override = override_settings(MEDIA_ROOT=media.name)
        override.enable()
        self.addCleanup(override.disable)

        compound = Compound.objects.create(name="demo")
        self.project = Project.objects.create(name="mine", compound=compound)
        self.other_project = Project.objects.create(
            name="theirs", compound=Compound.objects.create(name="other")
        )
        self.user = User.objects.create_user(username="testuser", password="12345")
        self.project.users.add(self.user)
        self.shared = self.make_document("shared.pdf", None)
        self.mine = self.make_document("mine.pdf", self.project)
        self.theirs = self.make_document("theirs.pdf", self.other_project)
        self.client = APIClient()
        self.client.force_authenticate(user=self.user)

    def make_document(self, name, project):
        document = Document(filename=name, project=project)
        document.file.save(name, ContentFile(b"%PDF-1.4 " + name.encode()))
        return document

    def download(self, document):
        return self.client.get(f"/api/documents/{document.id}/download/")

    def test_download_shared_document(self):
        response = self.download(self.shared)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response["Content-Type"], "application/pdf")
        self.assertTrue(response["Content-Disposition"].startswith("inline"))
        self.assertEqual(b"".join(response.streaming_content), b"%PDF-1.4 shared.pdf")

    def test_download_with_the_file_missing_is_a_404(self):
        self.shared.file.storage.delete(self.shared.file.name)
        self.assertEqual(
            self.download(self.shared).status_code, status.HTTP_404_NOT_FOUND
        )

    def test_download_document_of_own_project(self):
        self.assertEqual(self.download(self.mine).status_code, status.HTTP_200_OK)

    def test_cannot_download_document_of_other_project(self):
        self.assertEqual(
            self.download(self.theirs).status_code, status.HTTP_404_NOT_FOUND
        )

    def test_list_hides_other_projects_documents(self):
        response = self.client.get("/api/documents/")
        names = {d["filename"] for d in response.data}
        self.assertEqual(names, {"shared.pdf", "mine.pdf"})

    def test_list_filtered_by_project(self):
        response = self.client.get(f"/api/documents/?project_id={self.project.id}")
        names = {d["filename"] for d in response.data}
        self.assertEqual(names, {"mine.pdf"})

    def test_list_filtered_by_inaccessible_project_is_empty(self):
        other_id = self.other_project.id
        response = self.client.get(f"/api/documents/?project_id={other_id}")
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(list(response.data), [])

    def test_anonymous_cannot_download(self):
        response = APIClient().get(f"/api/documents/{self.shared.id}/download/")
        self.assertIn(
            response.status_code,
            (status.HTTP_401_UNAUTHORIZED, status.HTTP_403_FORBIDDEN),
        )


PDF = b"%PDF-1.4 uploaded"


@override_settings(QDRANT_URL="http://qdrant:6333", CHATBOT_EMBEDDING_MODEL="model")
class DocumentUploadTestCase(DocumentViewTestCase):
    def setUp(self):
        super().setUp()
        patch = mock.patch("pkpdapp.api.views.document.start_processing")
        self.start_processing = patch.start()
        self.addCleanup(patch.stop)

    def upload(self, name="new.pdf", content=PDF, project=None, **kwargs):
        project = project or self.project
        data = {"file": SimpleUploadedFile(name, content, "application/pdf")}
        if project != "none":
            data["project"] = project.id
        with self.captureOnCommitCallbacks(execute=True):
            return self.client.post("/api/documents/", data, format="multipart")

    def test_upload_to_own_project_starts_processing(self):
        response = self.upload()
        self.assertEqual(response.status_code, status.HTTP_201_CREATED, response.data)
        self.assertEqual(response.data["filename"], "new.pdf")
        self.assertEqual(response.data["status"], "processing")
        self.assertNotIn("file", response.data)
        document = Document.objects.get(filename="new.pdf")
        self.assertEqual(document.project, self.project)
        self.assertIsNotNone(document.processing_started_at)
        self.start_processing.assert_called_once_with(document.id)

    def test_upload_to_another_project_is_refused(self):
        response = self.upload(project=self.other_project)
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertFalse(Document.objects.filter(filename="new.pdf").exists())
        self.start_processing.assert_not_called()

    def test_upload_needs_a_project(self):
        response = self.upload(project="none")
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_upload_refuses_anything_but_a_pdf(self):
        for name, content in [("a.txt", PDF), ("a.pdf", b"not a pdf")]:
            response = self.upload(name=name, content=content)
            self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST, name)
        self.start_processing.assert_not_called()

    @override_settings(DOCUMENT_UPLOAD_MAX_BYTES=10)
    def test_upload_refuses_a_file_that_is_too_large(self):
        response = self.upload()
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("larger than", str(response.data))

    def test_upload_refuses_a_name_too_long_to_store(self):
        response = self.upload(name="x" * 90 + ".pdf")
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertEqual(
            self.upload(name="x" * 70 + ".pdf").status_code, status.HTTP_201_CREATED
        )

    def test_a_simultaneous_upload_of_the_same_name_is_refused_not_a_500(self):
        # the duplicate check passed, as it would for two requests at once
        with mock.patch.object(
            DocumentSerializer,
            "validate",
            side_effect=lambda data: {**data, "filename": "mine.pdf"},
        ):
            response = self.upload(name="mine.pdf")
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.start_processing.assert_not_called()

    def test_upload_refuses_a_name_the_project_already_has(self):
        response = self.upload(name="mine.pdf")
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_two_projects_can_upload_the_same_name(self):
        self.other_project.users.add(self.user)
        self.assertEqual(self.upload().status_code, status.HTTP_201_CREATED)
        response = self.upload(project=self.other_project)
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)

    @override_settings(QDRANT_URL=None)
    def test_upload_is_unavailable_without_document_search(self):
        response = self.upload()
        self.assertEqual(response.status_code, status.HTTP_503_SERVICE_UNAVAILABLE)

    def test_upload_needs_a_login(self):
        self.client.force_authenticate(user=None)
        self.assertIn(
            self.upload().status_code,
            (status.HTTP_401_UNAUTHORIZED, status.HTTP_403_FORBIDDEN),
        )

    def make_read_only(self):
        ProjectAccess.objects.filter(user=self.user, project=self.project).update(
            read_only=True
        )

    def test_a_read_only_collaborator_cannot_upload(self):
        self.make_read_only()
        self.assertEqual(self.upload().status_code, status.HTTP_400_BAD_REQUEST)
        self.start_processing.assert_not_called()

    def test_a_read_only_collaborator_cannot_delete_or_retry(self):
        self.make_read_only()
        Document.objects.filter(pk=self.mine.pk).update(status="failed")
        response = self.client.delete(f"/api/documents/{self.mine.id}/")
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)
        self.assertEqual(self.retry(self.mine).status_code, status.HTTP_403_FORBIDDEN)
        self.assertTrue(Document.objects.filter(pk=self.mine.pk).exists())

    def test_a_read_only_collaborator_can_still_download(self):
        self.make_read_only()
        self.assertEqual(self.download(self.mine).status_code, status.HTTP_200_OK)

    def test_delete_own_project_document(self):
        response = self.client.delete(f"/api/documents/{self.mine.id}/")
        self.assertEqual(response.status_code, status.HTTP_204_NO_CONTENT)
        self.assertFalse(Document.objects.filter(pk=self.mine.pk).exists())

    def test_delete_removes_the_stored_file_and_chunks(self):
        storage, name = self.mine.file.storage, self.mine.file.name
        # the mock must outlive the on-commit callbacks, which run on exit
        with (
            mock.patch(
                "pkpdapp.utils.chatbot_documents.delete_project_document"
            ) as delete_chunks,
            self.captureOnCommitCallbacks(execute=True),
        ):
            self.client.delete(f"/api/documents/{self.mine.id}/")
        self.assertFalse(storage.exists(name))
        delete_chunks.assert_called_once_with(document_id=self.mine.id)

    def test_deleting_a_project_removes_its_documents_chunks(self):
        # the mock must outlive the on-commit callbacks, which run on exit
        with (
            mock.patch(
                "pkpdapp.utils.chatbot_documents.delete_project_document"
            ) as delete_chunks,
            self.captureOnCommitCallbacks(execute=True),
        ):
            self.project.delete()
        delete_chunks.assert_called_once_with(document_id=self.mine.id)

    def test_cannot_delete_a_shared_document(self):
        response = self.client.delete(f"/api/documents/{self.shared.id}/")
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)
        self.assertTrue(Document.objects.filter(pk=self.shared.pk).exists())

    def test_cannot_delete_another_projects_document(self):
        response = self.client.delete(f"/api/documents/{self.theirs.id}/")
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)

    def test_cannot_change_a_document(self):
        response = self.client.patch(
            f"/api/documents/{self.mine.id}/", {"status": "failed"}
        )
        self.assertEqual(response.status_code, status.HTTP_405_METHOD_NOT_ALLOWED)

    def retry(self, document):
        with self.captureOnCommitCallbacks(execute=True):
            return self.client.post(f"/api/documents/{document.id}/retry/")

    def test_retry_processes_a_failed_document_again(self):
        Document.objects.filter(pk=self.mine.pk).update(status="failed", error="boom")
        response = self.retry(self.mine)
        self.assertEqual(response.status_code, status.HTTP_200_OK, response.data)
        self.assertEqual(response.data["status"], "processing")
        self.assertEqual(response.data["error"], "")
        self.start_processing.assert_called_once_with(self.mine.id)

    def test_retry_refuses_a_document_that_did_not_fail(self):
        response = self.retry(self.mine)
        self.assertEqual(response.status_code, status.HTTP_409_CONFLICT)
        self.start_processing.assert_not_called()

    def test_retry_refuses_shared_and_other_projects_documents(self):
        Document.objects.filter(pk__in=[self.shared.pk, self.theirs.pk]).update(
            status="failed"
        )
        self.assertEqual(
            self.retry(self.shared).status_code, status.HTTP_403_FORBIDDEN
        )
        self.assertEqual(
            self.retry(self.theirs).status_code, status.HTTP_404_NOT_FOUND
        )

    def test_listing_marks_abandoned_processing_as_failed(self):
        from datetime import timedelta
        from django.utils import timezone

        Document.objects.filter(pk=self.mine.pk).update(
            status="processing",
            processing_started_at=timezone.now() - timedelta(hours=3),
        )
        response = self.client.get(f"/api/documents/{self.mine.id}/")
        self.assertEqual(response.data["status"], "failed")
        self.assertIn("interrupted", response.data["error"])


@override_settings(QDRANT_URL="http://qdrant:6333", CHATBOT_EMBEDDING_MODEL="model")
class DocumentUrlTestCase(DocumentViewTestCase):
    """Adding a web page to a project by its URL."""

    URL = "https://docs.example.com/guide/intro"

    def setUp(self):
        super().setUp()
        patch = mock.patch("pkpdapp.api.views.document.start_processing")
        self.start_processing = patch.start()
        self.addCleanup(patch.stop)
        # no lookups: the host check has its own tests
        patch = mock.patch(
            "pkpdapp.api.serializers.document.check_url",
            side_effect=safe_fetch.canonical_url,
        )
        self.check_url = patch.start()
        self.addCleanup(patch.stop)

    def add_url(self, url=URL, project=None, **extra):
        project = project or self.project
        data = {"project": project.id, "source_url": url, **extra}
        with self.captureOnCommitCallbacks(execute=True):
            return self.client.post("/api/documents/", data, format="multipart")

    def make_page(self, status_value="ready", project=None):
        document = Document(
            filename="docs.example.com/page",
            project=project or self.project,
            source_url="https://docs.example.com/page",
            status=status_value,
            chunk_count=3 if status_value == "ready" else None,
        )
        document.file.save("page.html", ContentFile(b"<p>hi</p>"))
        return document

    def test_adding_a_url_starts_processing(self):
        response = self.add_url()
        self.assertEqual(response.status_code, status.HTTP_201_CREATED, response.data)
        self.assertEqual(response.data["filename"], "docs.example.com/guide/intro")
        self.assertEqual(response.data["source_url"], self.URL)
        self.assertEqual(response.data["status"], "processing")
        document = Document.objects.get(pk=response.data["id"])
        self.assertEqual(document.project, self.project)
        self.assertFalse(document.file)  # fetched in the background
        self.start_processing.assert_called_once_with(document.id)

    def test_the_url_is_stored_in_its_canonical_form(self):
        response = self.add_url("HTTPS://Docs.Example.com:443/guide/intro#top")
        self.assertEqual(response.data["source_url"], self.URL)

    def test_the_same_page_cannot_be_added_twice(self):
        self.add_url()
        response = self.add_url()
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("source_url", response.data)

    def test_two_projects_can_add_the_same_page(self):
        self.add_url()
        self.other_project.users.add(self.user)
        self.assertEqual(
            self.add_url(project=self.other_project).status_code,
            status.HTTP_201_CREATED,
        )

    def test_pages_with_the_same_name_get_a_number(self):
        self.add_url("https://docs.example.com/guide/intro?a=1")
        response = self.add_url("https://docs.example.com/guide/intro?a=1&b=2")
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(
            response.data["filename"], "docs.example.com/guide/intro?a=1&b=2"
        )
        Document.objects.filter(pk=response.data["id"]).update(
            filename="docs.example.com/guide/intro"
        )
        third = self.add_url(self.URL)
        self.assertEqual(
            third.data["filename"], "docs.example.com/guide/intro (2)"
        )

    def test_a_refused_url_is_a_validation_error(self):
        self.check_url.side_effect = safe_fetch.FetchError("Not a public address.")
        response = self.add_url("http://169.254.169.254/")
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("Not a public address.", str(response.data["source_url"]))
        self.start_processing.assert_not_called()

    def test_a_url_to_this_machine_is_refused_for_real(self):
        self.check_url.side_effect = safe_fetch.check_url
        for url in ["http://localhost/", "http://127.0.0.1/", "http://[::1]/x"]:
            with self.subTest(url=url):
                response = self.add_url(url)
                self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_give_a_file_or_a_url_but_not_both_or_neither(self):
        both = self.client.post(
            "/api/documents/",
            {
                "project": self.project.id,
                "source_url": self.URL,
                "file": SimpleUploadedFile("a.pdf", PDF, "application/pdf"),
            },
            format="multipart",
        )
        self.assertEqual(both.status_code, status.HTTP_400_BAD_REQUEST)
        neither = self.client.post(
            "/api/documents/", {"project": self.project.id}, format="multipart"
        )
        self.assertEqual(neither.status_code, status.HTTP_400_BAD_REQUEST)

    def test_adding_to_another_project_is_refused(self):
        response = self.add_url(project=self.other_project)
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_a_read_only_collaborator_cannot_add_a_url(self):
        ProjectAccess.objects.filter(user=self.user, project=self.project).update(
            read_only=True
        )
        self.assertEqual(self.add_url().status_code, status.HTTP_400_BAD_REQUEST)

    def test_adding_a_url_is_unavailable_without_document_search(self):
        with override_settings(QDRANT_URL=None):
            response = self.add_url()
        self.assertEqual(response.status_code, status.HTTP_503_SERVICE_UNAVAILABLE)

    def test_refresh_fetches_a_ready_page_again_keeping_its_content(self):
        document = self.make_page("ready")
        with self.captureOnCommitCallbacks(execute=True):
            response = self.client.post(f"/api/documents/{document.id}/refresh/")
        self.assertEqual(response.status_code, status.HTTP_200_OK, response.data)
        document.refresh_from_db()
        self.assertEqual(document.status, "processing")
        self.assertEqual(document.chunk_count, 3)  # the fallback
        self.start_processing.assert_called_once_with(document.id)

    def test_refresh_of_a_failed_page_starts_from_nothing(self):
        document = self.make_page("failed")
        response = self.client.post(f"/api/documents/{document.id}/refresh/")
        self.assertEqual(response.status_code, status.HTTP_200_OK, response.data)
        document.refresh_from_db()
        self.assertIsNone(document.chunk_count)

    def test_refresh_refuses_a_page_being_processed(self):
        document = self.make_page("processing")
        response = self.client.post(f"/api/documents/{document.id}/refresh/")
        self.assertEqual(response.status_code, status.HTTP_409_CONFLICT)
        self.start_processing.assert_not_called()

    def test_refresh_refuses_an_uploaded_pdf(self):
        response = self.client.post(f"/api/documents/{self.mine.id}/refresh/")
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_refresh_refuses_shared_other_and_read_only_documents(self):
        page = self.make_page("ready", project=self.other_project)
        self.assertEqual(
            self.client.post(f"/api/documents/{page.id}/refresh/").status_code,
            status.HTTP_404_NOT_FOUND,
        )
        shared = self.make_document("shared-page.pdf", None)
        shared.source_url = "https://docs.example.com/shared"
        shared.save()
        self.assertEqual(
            self.client.post(f"/api/documents/{shared.id}/refresh/").status_code,
            status.HTTP_403_FORBIDDEN,
        )
        mine = self.make_page("ready")
        ProjectAccess.objects.filter(user=self.user, project=self.project).update(
            read_only=True
        )
        self.assertEqual(
            self.client.post(f"/api/documents/{mine.id}/refresh/").status_code,
            status.HTTP_403_FORBIDDEN,
        )

    def test_a_saved_page_downloads_as_text_not_as_a_page(self):
        document = self.make_page("ready")
        response = self.download(document)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertTrue(response["Content-Type"].startswith("text/plain"))
        self.assertTrue(response["Content-Disposition"].startswith("attachment"))
        self.assertEqual(response["X-Content-Type-Options"], "nosniff")

    def test_download_of_a_page_not_yet_fetched_is_a_404(self):
        response = self.add_url()
        new_id = response.data["id"]
        self.assertEqual(
            self.client.get(f"/api/documents/{new_id}/download/").status_code,
            status.HTTP_404_NOT_FOUND,
        )
