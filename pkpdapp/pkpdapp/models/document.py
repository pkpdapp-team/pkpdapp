#
# This file is part of PKPDApp (https://github.com/pkpdapp-team/pkpdapp) which
# is released under the BSD 3-clause license. See accompanying LICENSE.md for
# copyright notice and full license details.
#

import logging

from django.core.files.base import ContentFile
from django.db import models
from django.db.models import Q

logger = logging.getLogger(__name__)


class Document(models.Model):
    """
    A source document (PDF) that the chatbot can cite. A document with no
    project is shared by everyone; otherwise only users with access to the
    project can see it.
    """

    file = models.FileField(upload_to="documents/")
    filename = models.CharField(
        max_length=255,
        help_text="The name the document's chunks refer to it by.",
    )
    project = models.ForeignKey(
        "Project",
        on_delete=models.CASCADE,
        related_name="documents",
        null=True,
        blank=True,
        help_text="Leave empty for a document shared by all projects.",
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Status(models.TextChoices):
        PROCESSING = "processing"
        READY = "ready"
        FAILED = "failed"

    # Shared documents are ingested offline, so they default to ready. A project
    # upload is processing until its chunks are searchable.
    status = models.CharField(
        max_length=16, choices=Status.choices, default=Status.READY
    )
    error = models.TextField(blank=True, default="")
    chunk_count = models.PositiveIntegerField(null=True, blank=True)
    processing_started_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=["project", "filename"],
                name="unique_document_filename_per_project",
            ),
            models.UniqueConstraint(
                fields=["filename"],
                condition=Q(project__isnull=True),
                name="unique_shared_document_filename",
            ),
        ]

    def __str__(self):
        return self.filename

    def copy(self, new_project):
        """
        Copy a ready project document to another project, with a file of its
        own, so deleting either document never removes the other's file.

        Returns None for a document that is not ready: one still processing has
        no chunks to copy, and a failed one is not searchable. The chunks are
        not copied here; see `chatbot_documents.copy_project_document`.
        """
        if self.status != self.Status.READY:
            return None
        new_document = Document(
            filename=self.filename,
            project=new_project,
            status=self.status,
            error=self.error,
            chunk_count=self.chunk_count,
            processing_started_at=self.processing_started_at,
        )
        if self.file:
            try:
                with self.file.open("rb") as source:
                    content = source.read()
            except FileNotFoundError:
                # already missing from the original; do not fail the whole copy
                logger.warning(f"the file of document {self.id} is missing")
            else:
                new_document.file.save(self.filename, ContentFile(content), save=False)
        try:
            new_document.save()
        except Exception:
            if new_document.file:
                new_document.file.storage.delete(new_document.file.name)
            raise
        return new_document
