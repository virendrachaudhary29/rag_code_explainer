from rest_framework import serializers
from .models import CodeFile, Repository


class CodeFileSerializer(serializers.ModelSerializer):
    class Meta:
        model = CodeFile
        fields = '__all__'


class RepositorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Repository
        fields = '__all__'


class GitHubImportSerializer(serializers.Serializer):
    url = serializers.URLField()
