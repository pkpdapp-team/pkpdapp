#
# This file is part of PKPDApp (https://github.com/pkpdapp-team/pkpdapp) which
# is released under the BSD 3-clause license. See accompanying LICENSE.md for
# copyright notice and full license details.
#
from pkpdapp.models import (
    Unit,
)
from django.utils import timezone
from django.db import models, transaction
from django.contrib.auth.models import User
from django.urls import reverse
import logging

logger = logging.getLogger(__name__)


def get_species_weight_unit():
    try:
        return Unit.objects.get(symbol="kg")
    except Unit.DoesNotExist:
        return None


class Project(models.Model):
    """
    A project, containing multiple :model:`pkpdapp.Dataset`,
    :model:`pkpdapp.PkpdModel` and users.
    """

    name = models.CharField(max_length=100, help_text="name of the project")
    description = models.TextField(
        help_text="short description of the project", blank=True, default=""
    )
    users = models.ManyToManyField(
        User, through="ProjectAccess", help_text="users with access to this project"
    )

    compound = models.OneToOneField(
        "Compound",
        on_delete=models.CASCADE,
    )

    created = models.DateTimeField(auto_now_add=True)

    tags = models.TextField(
        help_text="comma separated list of tags for this project",
        default="",
        blank=True,
    )

    pk_tags = models.ManyToManyField(
        "Tag",
        related_name="pk_projects",
        blank=True,
        help_text="saved PK model tags for this project",
    )

    pd_tags = models.ManyToManyField(
        "Tag",
        related_name="pd_projects",
        blank=True,
        help_text="saved PD model tags for this project",
    )

    # species is a enum field
    class Species(models.TextChoices):
        MOUSE = "M", "Mouse"
        RAT = "R", "Rat"
        HUMAN = "H", "Human"
        MONKEY = "K", "Monkey"
        OTHER = "O", "Other"

    species = models.CharField(
        max_length=1,
        choices=Species.choices,
        default=Species.OTHER,
        help_text="subject species",
    )

    species_weight = models.FloatField(
        default=1.0,
        help_text="species weight",
    )

    species_weight_unit = models.ForeignKey(
        Unit,
        on_delete=models.PROTECT,
        related_name="species_weight_units",
        default=get_species_weight_unit,
    )

    version = models.IntegerField(default=3)

    def get_absolute_url(self):
        return reverse("project-detail", kwargs={"pk": self.pk})

    def __str__(self):
        return str(self.name)

    def copy(self, user=None):
        """
        Copy the project, including all datasets, models, documents and users.

        The copy is atomic: if anything fails, nothing is left behind.
        """
        with transaction.atomic():
            return self._copy(user)

    def _copy(self, user):
        new_name = f"Copy of {self.name}"
        new_description = self.description
        new_created = timezone.now()
        new_compound = self.compound.copy()
        new_project = Project.objects.create(
            name=new_name,
            description=new_description,
            species=self.species,
            species_weight=self.species_weight,
            species_weight_unit=self.species_weight_unit,
            version=self.version,
            tags=self.tags,
            compound=new_compound,
            created=new_created,
        )
        new_project.pk_tags.set(self.pk_tags.all())
        new_project.pd_tags.set(self.pd_tags.all())
        group_map = {}
        # a project may not have a dataset yet
        dataset = self.datasets.first()
        if dataset is not None:
            dataset.copy(new_project, group_map)

        # copy project-level groups (e.g. the base "Sim-Group 1") directly so
        # they survive even when no protocol references them. Dataset-level
        # groups are already copied in Dataset.copy. Protocol.copy later does a
        # groups.get(name=...) so pre-creating these keeps copy idempotent.
        for group in self.groups.filter(dataset__isnull=True):
            group_map[group.id] = group.copy(
                new_protocol=None, new_project=new_project, new_dataset=None
            )

        covariate_map = {
            covariate.id: covariate.copy(new_project)
            for covariate in self.covariates.all()
        }
        from pkpdapp.models import CovariatePopulation

        for population in CovariatePopulation.objects.filter(
            subject_group_id__in=group_map,
            covariate_id__in=covariate_map,
        ):
            population.copy(
                group_map[population.subject_group_id],
                covariate_map[population.covariate_id],
            )

        from pkpdapp.utils.covariate_effects import remap_covariate_qname

        old_to_new_covariate = {
            old: new.id for old, new in covariate_map.items()
        }
        variable_map = {}
        for model in self.pk_models.all():
            new_model = model.copy(new_project, covariate_map)
            for variable in model.variables.all():
                new_qname = remap_covariate_qname(
                    variable.qname, old_to_new_covariate
                )
                new_variable = new_model.variables.get(qname=new_qname)
                variable_map[variable] = new_variable

        for simulation in self.simulations.all():
            simulation.copy(new_project, variable_map)
        for result in self.results.all():
            result.copy(new_project)
        if user is None:
            for user_access in self.projectaccess_set.all():
                user_access.copy(new_project)
        else:
            ProjectAccess.objects.create(
                user=user,
                project=new_project,
                read_only=False,
            )
        # last, so that nothing which can fail comes after a file is stored
        self._copy_documents(new_project)
        return new_project

    def _copy_documents(self, new_project):
        copied = []
        try:
            for document in self.documents.all():
                new_document = document.copy(new_project)
                if new_document is not None:
                    copied.append((document.id, new_document))
        except Exception:
            # the rollback removes the rows, but not the files
            for _, new_document in copied:
                if new_document.file:
                    new_document.file.storage.delete(new_document.file.name)
            raise
        if copied:
            transaction.on_commit(lambda: _copy_document_chunks(copied))


def _copy_document_chunks(copied_documents):
    """Store the chunks of copied documents for their copies.

    Runs once the project copy is committed, so a rolled back copy leaves
    nothing behind. A failure only marks that document failed, so the user can
    retry it, and never undoes the copy.
    """
    # imported here: chatbot_documents imports the models
    from pkpdapp.utils import chatbot_documents

    if not chatbot_documents.document_search_enabled():
        return
    for old_id, new_document in copied_documents:
        try:
            count = chatbot_documents.copy_project_document(
                old_document_id=old_id, new_document=new_document
            )
            if count != (new_document.chunk_count or 0):
                raise chatbot_documents.DocumentsError(
                    f"copied {count} chunks of {new_document.chunk_count}"
                )
        except Exception as error:
            logger.exception(f"could not copy the chunks of document {old_id}")
            try:
                chatbot_documents.record_failure(
                    document_id=new_document.id, error=error
                )
            except Exception:
                # the remaining documents still get their chunks
                logger.exception(f"could not mark document {new_document.id} failed")


class ProjectAccess(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    project = models.ForeignKey(Project, on_delete=models.CASCADE)
    read_only = models.BooleanField(
        default=False, help_text="True if user has read access only"
    )

    class Meta:
        unique_together = (
            "user",
            "project",
        )

    def get_project(self):
        return self.project

    def copy(self, project):
        return ProjectAccess.objects.create(
            user=self.user,
            project=project,
            read_only=self.read_only,
        )
