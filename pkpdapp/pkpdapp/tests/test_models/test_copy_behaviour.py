#
# This file is part of PKPDApp (https://github.com/pkpdapp-team/pkpdapp) which
# is released under the BSD 3-clause license. See accompanying LICENSE.md for
# copyright notice and full license details.
#
"""
Behavioural tests for ``Project.copy`` that complement the field-by-field
round trip in test_copy_roundtrip.py: edge-case projects, independence of the
copy, access handling, atomicity and the API endpoint.
"""
import os
from unittest import mock

from django.contrib.auth.models import User
from django.core.files.base import ContentFile
from django.utils import timezone
from django.test import TestCase
from rest_framework.test import APIClient

from pkpdapp import models as m
from pkpdapp.tests.copy_fixtures import TempMediaMixin, build_maximal_project


def make_empty_project(name="empty"):
    compound = m.Compound.objects.create(name=name, compound_type="LM")
    return m.Project.objects.create(name=name, compound=compound)


class TestCopyEdgeCases(TestCase):
    def test_project_with_nothing_in_it(self):
        project = make_empty_project()
        new_project = project.copy()
        self.assertNotEqual(new_project.pk, project.pk)
        self.assertNotEqual(new_project.compound_id, project.compound_id)
        self.assertEqual(new_project.name, "Copy of empty")
        self.assertEqual(new_project.datasets.count(), 0)

    def test_project_with_model_but_no_dataset(self):
        project = make_empty_project()
        m.CombinedModel.objects.create(
            name="model",
            project=project,
            pk_model=m.PharmacokineticModel.objects.get(name="1-compartmental model"),
        )
        new_project = project.copy()
        self.assertEqual(new_project.pk_models.count(), 1)
        self.assertEqual(new_project.datasets.count(), 0)

    def test_protocol_uses_the_new_projects_compound(self):
        project = make_empty_project()
        model = m.CombinedModel.objects.create(
            name="model",
            project=project,
            pk_model=m.PharmacokineticModel.objects.get(name="1-compartmental model"),
        )
        m.Protocol.objects.create(
            name="protocol",
            project=project,
            compound=project.compound,
            variable=model.variables.get(qname="PKCompartment.A1"),
        )
        new_project = project.copy()
        new_protocol = new_project.protocols.get(name="protocol")
        self.assertEqual(new_protocol.compound, new_project.compound)

    def test_use_efficacy_points_at_the_copied_experiment(self):
        project = make_empty_project()
        h = m.Unit.objects.get(symbol="h")
        chosen = m.EfficacyExperiment.objects.create(
            name="chosen", c50=1.0, c50_unit=h, compound=project.compound
        )
        m.EfficacyExperiment.objects.create(
            name="other", c50=2.0, c50_unit=h, compound=project.compound
        )
        project.compound.use_efficacy = chosen
        project.compound.save()

        new_compound = project.copy().compound
        self.assertEqual(new_compound.use_efficacy.name, "chosen")
        self.assertEqual(new_compound.use_efficacy.compound, new_compound)
        self.assertNotEqual(new_compound.use_efficacy_id, chosen.id)


class TestCopyIndependence(TempMediaMixin, TestCase):
    @classmethod
    def setUpTestData(cls):
        cls.project = build_maximal_project()
        cls.first = cls.project.copy()
        cls.second = cls.project.copy()

    def test_copies_share_no_per_project_rows(self):
        def ids(project):
            return {
                "compound": {project.compound_id},
                "datasets": set(project.datasets.values_list("pk", flat=True)),
                "groups": set(project.groups.values_list("pk", flat=True)),
                "covariates": set(project.covariates.values_list("pk", flat=True)),
                "models": set(project.pk_models.values_list("pk", flat=True)),
                "protocols": set(project.protocols.values_list("pk", flat=True)),
                "simulations": set(project.simulations.values_list("pk", flat=True)),
                "results": set(project.results.values_list("pk", flat=True)),
                "variables": {
                    v.pk for mod in project.pk_models.all() for v in mod.variables.all()
                },
                "doses": set(
                    m.Dose.objects.filter(protocol__project=project).values_list(
                        "pk", flat=True
                    )
                ),
                "subjects": set(
                    m.Subject.objects.filter(dataset__project=project).values_list(
                        "pk", flat=True
                    )
                ),
            }

        original, first, second = (
            ids(self.project),
            ids(self.first),
            ids(self.second),
        )
        for kind in original:
            self.assertTrue(original[kind], f"fixture has no {kind}")
            self.assertEqual(len(original[kind]), len(first[kind]), kind)
            self.assertEqual(len(original[kind]), len(second[kind]), kind)
            self.assertFalse(original[kind] & first[kind], kind)
            self.assertFalse(original[kind] & second[kind], kind)
            self.assertFalse(first[kind] & second[kind], kind)

    def test_deleting_the_copy_leaves_the_original_intact(self):
        project = m.Project.objects.get(
            pk=self.project.pk
        )
        before = (
            project.protocols.count(),
            project.pk_models.count(),
            m.Subject.objects.filter(dataset__project=project).count(),
            project.compound.efficacy_experiments.count(),
        )
        to_delete = project.copy()
        compound = to_delete.compound
        to_delete.delete()
        compound.delete()
        project.refresh_from_db()
        after = (
            project.protocols.count(),
            project.pk_models.count(),
            m.Subject.objects.filter(dataset__project=project).count(),
            project.compound.efficacy_experiments.count(),
        )
        self.assertEqual(before, after)
        self.assertEqual(
            project.compound.use_efficacy.name, "efficacy experiment"
        )

    def test_editing_the_copy_does_not_change_the_original(self):
        new_model = self.first.pk_models.first()
        old_model = self.project.pk_models.first()
        variable = new_model.variables.get(qname="PKCompartment.CL")
        old_default = old_model.variables.get(qname="PKCompartment.CL").default_value
        variable.default_value = old_default + 100.0
        variable.save()
        self.assertEqual(
            old_model.variables.get(qname="PKCompartment.CL").default_value,
            old_default,
        )


class TestCopyDocuments(TempMediaMixin, TestCase):
    @classmethod
    def setUpTestData(cls):
        cls.project = make_empty_project()
        cls.ready = cls.add_document("ready.pdf", m.Document.Status.READY)
        cls.processing = cls.add_document(
            "processing.pdf", m.Document.Status.PROCESSING
        )
        cls.failed = cls.add_document("failed.pdf", m.Document.Status.FAILED)
        # a shared document belongs to no project, so it is never copied
        shared = m.Document(filename="shared.pdf", project=None)
        shared.file.save("shared.pdf", ContentFile(b"%PDF-1.4 shared"))

    @classmethod
    def add_document(cls, name, status):
        document = m.Document(filename=name, project=cls.project, status=status)
        document.file.save(name, ContentFile(b"%PDF-1.4 " + name.encode()))
        return document

    def test_only_ready_documents_are_copied(self):
        new_project = self.project.copy()
        self.assertEqual(
            list(new_project.documents.values_list("filename", flat=True)),
            ["ready.pdf"],
        )

    def test_a_web_page_is_copied_with_its_url_and_date(self):
        page = m.Document(
            filename="docs.example.com/guide",
            project=self.project,
            status=m.Document.Status.READY,
            source_url="https://docs.example.com/guide",
            updated_at=timezone.now(),
        )
        page.file.save("guide.html", ContentFile(b"<p>hi</p>"))
        new_page = self.project.copy().documents.get(filename=page.filename)
        self.assertEqual(new_page.source_url, page.source_url)
        self.assertEqual(new_page.updated_at, page.updated_at)
        self.assertNotEqual(new_page.file.name, page.file.name)
        with new_page.file.open("rb") as new:
            self.assertEqual(new.read(), b"<p>hi</p>")

    def test_a_page_named_by_a_url_with_dot_segments_can_be_copied(self):
        # the name is a URL's host and path: not fit to be used as a file path
        page = m.Document(
            filename="example.com/a/../b?x=1",
            project=self.project,
            status=m.Document.Status.READY,
            source_url="https://example.com/a/../b?x=1",
        )
        page.file.save("page-12345678.html", ContentFile(b"<p>hi</p>"))
        new_page = self.project.copy().documents.get(filename=page.filename)
        self.assertNotIn("..", new_page.file.name)
        self.assertEqual(os.path.dirname(new_page.file.name), "documents")
        with new_page.file.open("rb") as new:
            self.assertEqual(new.read(), b"<p>hi</p>")

    def test_the_copy_has_a_file_of_its_own(self):
        new_document = self.project.copy().documents.get()
        self.assertNotEqual(new_document.file.name, self.ready.file.name)
        with new_document.file.open("rb") as new, self.ready.file.open("rb") as old:
            self.assertEqual(new.read(), old.read())

    def test_deleting_the_original_keeps_the_copys_file(self):
        # its own document, as deleting removes the file for good
        original = self.add_document("own.pdf", m.Document.Status.READY)
        new_document = self.project.copy().documents.get(filename="own.pdf")
        storage = new_document.file.storage
        with self.captureOnCommitCallbacks(execute=True):
            original.delete()
        self.assertTrue(storage.exists(new_document.file.name))

    def test_a_missing_file_does_not_fail_the_copy(self):
        missing = self.add_document("missing.pdf", m.Document.Status.READY)
        missing.file.storage.delete(missing.file.name)
        new_project = self.project.copy()
        self.assertTrue(new_project.documents.filter(filename="missing.pdf").exists())

    def test_chunks_are_copied_once_the_copy_is_committed(self):
        with mock.patch(
            "pkpdapp.utils.chatbot_documents.document_search_enabled",
            return_value=True,
        ), mock.patch(
            "pkpdapp.utils.chatbot_documents.copy_project_document",
            return_value=0,
        ) as copy_chunks:
            with self.captureOnCommitCallbacks(execute=False) as callbacks:
                new_document = self.project.copy().documents.get()
            copy_chunks.assert_not_called()
            for callback in callbacks:
                callback()
        copy_chunks.assert_called_once_with(
            old_document_id=self.ready.id, new_document=new_document
        )

    def test_chunks_are_not_copied_when_document_search_is_off(self):
        with mock.patch(
            "pkpdapp.utils.chatbot_documents.document_search_enabled",
            return_value=False,
        ), mock.patch(
            "pkpdapp.utils.chatbot_documents.copy_project_document"
        ) as copy_chunks:
            with self.captureOnCommitCallbacks(execute=True):
                new_project = self.project.copy()
        copy_chunks.assert_not_called()
        self.assertEqual(new_project.documents.count(), 1)

    def test_a_copy_that_finds_no_chunks_marks_the_document_failed(self):
        # the original says it has chunks, but none are stored
        m.Document.objects.filter(pk=self.ready.pk).update(chunk_count=3)
        with mock.patch(
            "pkpdapp.utils.chatbot_documents.document_search_enabled",
            return_value=True,
        ), mock.patch(
            "pkpdapp.utils.chatbot_documents.copy_project_document",
            return_value=0,
        ), mock.patch("pkpdapp.utils.chatbot_documents.delete_project_document"):
            with self.captureOnCommitCallbacks(execute=True):
                new_project = self.project.copy()
        self.assertEqual(
            new_project.documents.get().status, m.Document.Status.FAILED
        )

    def test_failing_chunk_copy_marks_the_document_failed_not_the_copy(self):
        with mock.patch(
            "pkpdapp.utils.chatbot_documents.document_search_enabled",
            return_value=True,
        ), mock.patch(
            "pkpdapp.utils.chatbot_documents.copy_project_document",
            side_effect=RuntimeError("qdrant is down"),
        ), mock.patch("pkpdapp.utils.chatbot_documents.delete_project_document"):
            with self.captureOnCommitCallbacks(execute=True):
                new_project = self.project.copy()
        new_document = new_project.documents.get()
        self.assertEqual(new_document.status, m.Document.Status.FAILED)
        self.assertIn("qdrant is down", new_document.error)
        self.ready.refresh_from_db()
        self.assertEqual(self.ready.status, m.Document.Status.READY)


class TestCopyAccess(TestCase):
    def setUp(self):
        self.owner = User.objects.create_user(username="owner", password="x")
        self.reader = User.objects.create_user(username="reader", password="x")
        self.copier = User.objects.create_user(username="copier", password="x")
        self.project = make_empty_project()
        m.ProjectAccess.objects.create(
            user=self.owner, project=self.project, read_only=False
        )
        m.ProjectAccess.objects.create(
            user=self.reader, project=self.project, read_only=True
        )

    def test_copy_without_user_mirrors_access(self):
        new_project = self.project.copy()
        access = {
            (a.user.username, a.read_only) for a in new_project.projectaccess_set.all()
        }
        self.assertEqual(access, {("owner", False), ("reader", True)})

    def test_copy_with_user_gives_only_that_user_write_access(self):
        new_project = self.project.copy(user=self.copier)
        access = list(new_project.projectaccess_set.all())
        self.assertEqual(len(access), 1)
        self.assertEqual(access[0].user, self.copier)
        self.assertFalse(access[0].read_only)
        # the original's access list is untouched
        self.assertEqual(self.project.projectaccess_set.count(), 2)


class TestCopyAtomicity(TempMediaMixin, TestCase):
    def test_failure_part_way_leaves_nothing_behind(self):
        project = build_maximal_project()
        counts = (
            m.Project.objects.count(),
            m.Compound.objects.count(),
            m.Dataset.objects.count(),
            m.CombinedModel.objects.count(),
            m.Protocol.objects.count(),
            m.Document.objects.count(),
        )
        with mock.patch.object(
            m.Simulation, "copy", side_effect=RuntimeError("boom")
        ):
            with self.assertRaises(RuntimeError):
                project.copy()
        self.assertEqual(
            counts,
            (
                m.Project.objects.count(),
                m.Compound.objects.count(),
                m.Dataset.objects.count(),
                m.CombinedModel.objects.count(),
                m.Protocol.objects.count(),
                m.Document.objects.count(),
            ),
        )

    def test_failing_document_copy_removes_the_files_already_stored(self):
        project = build_maximal_project()
        second = m.Document(filename="second.pdf", project=project)
        second.file.save("second.pdf", ContentFile(b"%PDF-1.4 second"))
        storage = second.file.storage
        before = set(storage.listdir("documents")[1])
        real_copy = m.Document.copy
        calls = []

        def copy_then_fail(document, new_project):
            if calls:
                raise RuntimeError("boom")
            calls.append(document)
            return real_copy(document, new_project)

        with mock.patch.object(m.Document, "copy", copy_then_fail):
            with self.assertRaises(RuntimeError):
                project.copy()
        self.assertEqual(before, set(storage.listdir("documents")[1]))


class TestCopyApi(TestCase):
    def setUp(self):
        self.user = User.objects.create_user(username="api_user", password="x")
        self.other = User.objects.create_user(username="other_user", password="x")
        self.project = make_empty_project()
        m.Dataset.objects.create(name="ds", project=self.project)
        m.ProjectAccess.objects.create(user=self.user, project=self.project)
        self.client = APIClient()
        self.client.force_authenticate(user=self.user)

    def test_copy_returns_a_new_project_owned_by_the_requester(self):
        response = self.client.put(f"/api/project/{self.project.pk}/copy/")
        self.assertEqual(response.status_code, 200, response.content)
        new_project = m.Project.objects.get(pk=response.data["id"])
        self.assertNotEqual(new_project.pk, self.project.pk)
        self.assertEqual(new_project.name, "Copy of empty")
        access = new_project.projectaccess_set.values_list(
            "user__username", "read_only"
        )
        self.assertEqual(list(access), [("api_user", False)])

    def test_user_without_access_cannot_copy(self):
        self.client.force_authenticate(user=self.other)
        before = m.Project.objects.count()
        response = self.client.put(f"/api/project/{self.project.pk}/copy/")
        self.assertIn(response.status_code, (403, 404))
        self.assertEqual(m.Project.objects.count(), before)

    def test_unauthenticated_cannot_copy(self):
        self.client.force_authenticate(user=None)
        before = m.Project.objects.count()
        response = self.client.put(f"/api/project/{self.project.pk}/copy/")
        self.assertIn(response.status_code, (401, 403))
        self.assertEqual(m.Project.objects.count(), before)
