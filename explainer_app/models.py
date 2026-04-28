from django.db import models


class CodeFile(models.Model):
    file = models.FileField(upload_to='code_files/')
    uploaded_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.file.name


class Repository(models.Model):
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
