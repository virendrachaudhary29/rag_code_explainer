from rest_framework import serializers
from .models import CodeFile, Repository


class CodeFileSerializer(serializers.ModelSerializer):
    class Meta:
        model = CodeFile
        fields = ('id','file','uploaded_at')
        read_only_fields = ('id','uploaded_at')


class RepositorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Repository
        fields = ('id','url','owner','name','branch','fetched_at','indexed')


class GitHubImportSerializer(serializers.Serializer):
    url = serializers.URLField(max_length=500)
