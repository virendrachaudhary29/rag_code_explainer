from rest_framework import views, status, parsers
from rest_framework.response import Response
from rest_framework.permissions import AllowAny
from django.shortcuts import get_object_or_404
from .models import CodeFile, Repository
from .serializers import CodeFileSerializer, RepositorySerializer, GitHubImportSerializer
from .utils.vector_store import retrieve_relevant_chunks, store_code_chunks
from .utils.code_parser import extract_code_chunks
from .utils.gemini_client import get_gemini_answer
from .utils.github_fetcher import (
    parse_github_url, fetch_repo_tree, fetch_file_content, is_code_file
)
import os
import logging

logger = logging.getLogger(__name__)


class FileUploadView(views.APIView):
    permission_classes = [AllowAny]
    parser_classes = [parsers.MultiPartParser, parsers.FormParser]

    def post(self, request, *args, **kwargs):
        serializer = CodeFileSerializer(data=request.data)
        if serializer.is_valid():
            code_file = serializer.save()
            try:
                if code_file.file.path.endswith(".py"):
                    chunks = extract_code_chunks(file_path=code_file.file.path)
                    for chunk in chunks:
                        chunk["filename"] = code_file.file.name
                    store_code_chunks(chunks)
            except Exception as e:
                logger.error(f"Error parsing file: {e}")

            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class FileListView(views.APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        files = CodeFile.objects.all()
        for file in files:
            if not os.path.exists(file.file.path):
                file.delete()
        files = CodeFile.objects.all()
        serializer = CodeFileSerializer(files, many=True)
        return Response(serializer.data)


class FileDeleteView(views.APIView):
    permission_classes = [AllowAny]

    def delete(self, request, pk):
        code_file = get_object_or_404(CodeFile, pk=pk)
        if code_file.file and os.path.exists(code_file.file.path):
            os.remove(code_file.file.path)
        code_file.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class QuestionAnswerView(views.APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        question = request.data.get('question')
        filename = request.data.get('filename')

        if not question:
            return Response({"error": "Question is required"},
                            status=status.HTTP_400_BAD_REQUEST)
        try:
            relevant_chunks = retrieve_relevant_chunks(question, filename)
            answer = get_gemini_answer(question, relevant_chunks)
            return Response({"answer": answer, "chunks": relevant_chunks})
        except Exception as e:
            logger.error(f"Error in QA: {e}")
            return Response({"error": str(e)},
                            status=status.HTTP_500_INTERNAL_SERVER_ERROR)


# ── GitHub Import Views ────────────────────────────────────────────

class GitHubImportView(views.APIView):
    """Import a GitHub repository: fetch tree & save metadata."""
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = GitHubImportSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        url = serializer.validated_data['url']
        try:
            owner, repo_name = parse_github_url(url)
            tree, branch = fetch_repo_tree(owner, repo_name)

            repo_obj, _ = Repository.objects.update_or_create(
                owner=owner, name=repo_name,
                defaults={'url': url, 'branch': branch, 'indexed': False},
            )

            return Response({
                'repo': RepositorySerializer(repo_obj).data,
                'tree': tree,
            }, status=status.HTTP_200_OK)
        except ValueError as e:
            return Response({"error": str(e)}, status=status.HTTP_400_BAD_REQUEST)
        except Exception as e:
            logger.error(f"GitHub import error: {e}")
            return Response({"error": str(e)},
                            status=status.HTTP_500_INTERNAL_SERVER_ERROR)


class RepoFileContentView(views.APIView):
    """Fetch a single file's raw content from GitHub."""
    permission_classes = [AllowAny]

    def get(self, request):
        owner = request.query_params.get('owner')
        repo = request.query_params.get('repo')
        path = request.query_params.get('path')
        branch = request.query_params.get('branch', 'main')

        if not all([owner, repo, path]):
            return Response({"error": "owner, repo, path are required"},
                            status=status.HTTP_400_BAD_REQUEST)
        try:
            content = fetch_file_content(owner, repo, path, branch)
            return Response({"content": content, "path": path})
        except Exception as e:
            logger.error(f"File content error: {e}")
            return Response({"error": str(e)},
                            status=status.HTTP_500_INTERNAL_SERVER_ERROR)


class RepoIndexView(views.APIView):
    """Index (parse + embed) all code files from an imported repo."""
    permission_classes = [AllowAny]

    def post(self, request):
        repo_id = request.data.get('repo_id')
        repo_obj = get_object_or_404(Repository, pk=repo_id)

        try:
            owner, repo_name = repo_obj.owner, repo_obj.name
            branch = repo_obj.branch
            tree, _ = fetch_repo_tree(owner, repo_name, branch)

            code_files = [f for f in tree
                          if f['type'] == 'file' and is_code_file(f['path'])]

            total_chunks = 0
            indexed_files = []
            for file_info in code_files[:50]:  # cap at 50 files
                try:
                    content = fetch_file_content(
                        owner, repo_name, file_info['path'], branch)
                    chunks = extract_code_chunks(
                        content=content, filename=file_info['path'])
                    for chunk in chunks:
                        chunk['filename'] = f"{owner}/{repo_name}/{file_info['path']}"
                    store_code_chunks(chunks)
                    total_chunks += len(chunks)
                    indexed_files.append(file_info['path'])
                except Exception as e:
                    logger.warning(f"Skipping {file_info['path']}: {e}")

            repo_obj.indexed = True
            repo_obj.save()

            return Response({
                'message': f'Indexed {len(indexed_files)} files, {total_chunks} chunks',
                'indexed_files': indexed_files,
                'total_chunks': total_chunks,
            })
        except Exception as e:
            logger.error(f"Indexing error: {e}")
            return Response({"error": str(e)},
                            status=status.HTTP_500_INTERNAL_SERVER_ERROR)


class RepoListView(views.APIView):
    """List all imported repositories."""
    permission_classes = [AllowAny]

    def get(self, request):
        repos = Repository.objects.all().order_by('-fetched_at')
        serializer = RepositorySerializer(repos, many=True)
        return Response(serializer.data)
