# Generated manually

from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('explainer_app', '0001_initial'),
    ]

    operations = [
        migrations.CreateModel(
            name='Repository',
            fields=[
                ('id', models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name='ID')),
                ('url', models.URLField(max_length=500)),
                ('owner', models.CharField(max_length=200)),
                ('name', models.CharField(max_length=200)),
                ('branch', models.CharField(default='main', max_length=100)),
                ('fetched_at', models.DateTimeField(auto_now_add=True)),
                ('indexed', models.BooleanField(default=False)),
            ],
            options={
                'verbose_name_plural': 'repositories',
            },
        ),
    ]
