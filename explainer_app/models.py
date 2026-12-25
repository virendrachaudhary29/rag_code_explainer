from django.conf import settings
from django.db import models


class CodeFile(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, null=True, blank=True)
    file = models.FileField(upload_to='code_files/')
    uploaded_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.file.name


class Repository(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, null=True, blank=True)
    url = models.URLField(max_length=500)
    owner = models.CharField(max_length=200)
    name = models.CharField(max_length=200)
    branch = models.CharField(max_length=100, default='main')
    fetched_at = models.DateTimeField(auto_now_add=True)
    indexed = models.BooleanField(default=False)

    def __str__(self):
        return f"{self.owner}/{self.name}"

    class Meta:
        verbose_name_plural = "repositories"
        constraints = [
            models.UniqueConstraint(fields=['user', 'owner', 'name'], name='unique_user_repo'),
        ]


class CodeChunk(models.Model):
    # Scope is constructed from authenticated user and repository/file IDs.
    scope = models.CharField(max_length=120, db_index=True)
    filename = models.CharField(max_length=500)
    content = models.TextField()
    embedding = models.JSONField()
    start_line = models.PositiveIntegerField(default=1)
    end_line = models.PositiveIntegerField(default=1)
