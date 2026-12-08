from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('pkpdapp', '0081_document_processing_status'),
    ]

    operations = [
        migrations.AddField(
            model_name='document',
            name='source_url',
            field=models.URLField(
                blank=True,
                default='',
                help_text=(
                    'The page this document was fetched from; '
                    'empty for an upload.'
                ),
                max_length=2048,
            ),
        ),
        migrations.AddField(
            model_name='document',
            name='updated_at',
            field=models.DateTimeField(
                blank=True,
                help_text='When a PDF was last chunked, or a page last fetched.',
                null=True,
            ),
        ),
        migrations.AlterField(
            model_name='document',
            name='file',
            field=models.FileField(
                help_text=(
                    "The PDF, or for a document with a source URL, "
                    "the page's HTML."
                ),
                upload_to='documents/',
            ),
        ),
        migrations.AddConstraint(
            model_name='document',
            constraint=models.UniqueConstraint(
                condition=models.Q(('source_url', ''), _negated=True),
                fields=('project', 'source_url'),
                name='unique_document_url_per_project',
            ),
        ),
        migrations.AddConstraint(
            model_name='document',
            constraint=models.UniqueConstraint(
                condition=models.Q(
                    ('project__isnull', True),
                    models.Q(('source_url', ''), _negated=True),
                ),
                fields=('source_url',),
                name='unique_shared_document_url',
            ),
        ),
    ]
