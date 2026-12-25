from pathlib import Path
import logging

from django.conf import settings
from django.shortcuts import get_object_or_404
from rest_framework import views, status, parsers
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.throttling import ScopedRateThrottle

from .models import CodeFile, Repository
from .serializers import CodeFileSerializer, RepositorySerializer, GitHubImportSerializer
from .utils.vector_store import retrieve_relevant_chunks, store_code_chunks, delete_scope
from .utils.code_parser import extract_code_chunks
from .utils.gemini_client import get_gemini_answer
from .utils.github_fetcher import parse_github_url, fetch_repo_tree, fetch_file_content, is_code_file

logger = logging.getLogger(__name__)


def _scope(user, kind, pk):
    return f'user-{user.pk}-{kind}-{pk}'


def _error(message, code=400):
    return Response({'error':message}, status=code)


def _repo(user, value):
    if not isinstance(value, (str, int)) or not str(value).isdigit():
        return None
    return get_object_or_404(Repository, pk=value, user=user)


class ProtectedView(views.APIView):
    permission_classes = [IsAuthenticated]


class FileUploadView(ProtectedView):
    parser_classes = [parsers.MultiPartParser, parsers.FormParser]

    def post(self, request):
        if not settings.ALLOW_FILE_UPLOADS:
            return _error('File uploads are disabled on this deployment.', 403)
        file = request.FILES.get('file')
        if not file or file.size > 128_000 or not is_code_file(Path(file.name).name):
            return _error('Upload a supported UTF-8 code file under 128 KB.')
        if CodeFile.objects.filter(user=request.user).count() >= 10:
            return _error('Maximum of ten uploads reached.')
        try:
            content = file.read().decode('utf-8')
            file.seek(0)
        except UnicodeDecodeError:
            return _error('File must be UTF-8 text.')
        obj = CodeFile.objects.create(user=request.user, file=file)
        scope = _scope(request.user,'file',obj.pk)
        try:
            chunks = extract_code_chunks(content=content,filename=Path(file.name).name)[:settings.MAX_REPO_CHUNKS]
            if not chunks:
                raise ValueError('File contains no indexable code.')
            store_code_chunks(chunks,scope)
        except Exception:
            logger.warning('File indexing failed')
            obj.file.delete(save=False)
            obj.delete()
            return _error('Unable to index the file. Check the embedding configuration.',503)
        return Response(CodeFileSerializer(obj).data,status=201)


class FileListView(ProtectedView):
    def get(self, request):
        return Response(CodeFileSerializer(CodeFile.objects.filter(user=request.user),many=True).data)


class FileDeleteView(ProtectedView):
    def delete(self, request, pk):
        obj = get_object_or_404(CodeFile,pk=pk,user=request.user)
        delete_scope(_scope(request.user,'file',pk))
        obj.file.delete(save=False)
        obj.delete()
        return Response(status=204)


class QuestionAnswerView(ProtectedView):
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = 'qa'

    def post(self, request):
        question = request.data.get('question')
        if not isinstance(question,str) or not question.strip() or len(question)>1200:
            return _error('Enter a question between 1 and 1200 characters.')
        repo_id = request.data.get('repo_id')
        file_id = request.data.get('file_id')
        if repo_id is not None:
            repo = _repo(request.user,repo_id)
            if repo is None or not repo.indexed:
                return _error('Index an imported repository before asking a question.')
            scope = _scope(request.user,'repo',repo.pk)
        elif file_id is not None and str(file_id).isdigit():
            file = get_object_or_404(CodeFile,pk=file_id,user=request.user)
            scope = _scope(request.user,'file',file.pk)
        else:
            return _error('Select an indexed repository or uploaded file.')
        if not settings.GEMINI_API_KEY:
            return _error('AI generation is not configured on this server.',503)
        try:
            chunks = retrieve_relevant_chunks(question.strip(),scope)
            if not chunks:
                return _error('No matching source was found. Try re-indexing.')
            answer = get_gemini_answer(question.strip(),chunks)
            return Response({'answer':answer,'sources':[
                {'filename':c['filename'],'start_line':c['start_line'],'end_line':c['end_line']} for c in chunks]})
        except Exception:
            logger.warning('Answer generation failed')
            return _error('AI service is unavailable. Try again later.',503)


class GitHubImportView(ProtectedView):
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = 'import'

    def post(self, request):
        serializer = GitHubImportSerializer(data=request.data)
        if not serializer.is_valid():
            return _error('Enter a valid GitHub repository URL.')
        try:
            owner,name = parse_github_url(serializer.validated_data['url'])
            if (Repository.objects.filter(user=request.user).count() >= settings.MAX_USER_REPOS
                    and not Repository.objects.filter(user=request.user,owner=owner,name=name).exists()):
                return _error('Repository limit reached.')
            tree,branch = fetch_repo_tree(owner,name)
            if not any(x['type']=='file' for x in tree):
                return _error('No supported code files were found.')
            repo,_ = Repository.objects.update_or_create(user=request.user,owner=owner,name=name,
                defaults={'url':f'https://github.com/{owner}/{name}','branch':branch,'indexed':False})
            return Response({'repo':RepositorySerializer(repo).data,'tree':tree})
        except ValueError as exc:
            return _error(str(exc))
        except Exception:
            logger.warning('GitHub import failed')
            return _error('GitHub is temporarily unavailable.',503)


class RepoFileContentView(ProtectedView):
    def get(self, request):
        repo = _repo(request.user,request.query_params.get('repo_id'))
        if repo is None:
            return _error('Repository ID is required.')
        path = request.query_params.get('path','')
        if not is_code_file(path):
            return _error('Select a supported code file.')
        try:
            content = fetch_file_content(repo.owner,repo.name,path,repo.branch)
            return Response({'content':content,'path':path})
        except ValueError as exc:
            return _error(str(exc))
        except Exception:
            return _error('Unable to retrieve the file.',503)


class RepoIndexView(ProtectedView):
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = 'index'

    def post(self, request):
        repo = _repo(request.user,request.data.get('repo_id'))
        if repo is None:
            return _error('Repository ID is required.')
        try:
            tree,_ = fetch_repo_tree(repo.owner,repo.name,repo.branch)
            files = [x for x in tree if x['type']=='file' and is_code_file(x['path'])]
            # Prioritize actual source over documentation.
            files.sort(key=lambda x: (x['path'].lower().endswith('.md'), x['path'].count('/'), x['path']))
            chunks = []
            indexed_files = []
            for item in files[:settings.MAX_REPO_FILES]:
                try:
                    code = fetch_file_content(repo.owner,repo.name,item['path'],repo.branch)
                    extracted = extract_code_chunks(content=code,filename=item['path'])
                    if extracted:
                        chunks.extend(extracted[:settings.MAX_REPO_CHUNKS - len(chunks)])
                        indexed_files.append(item['path'])
                except Exception:
                    continue
                if len(chunks) >= settings.MAX_REPO_CHUNKS:
                    break
            if not chunks:
                return _error('No indexable source was retrieved.')
            count = store_code_chunks(chunks,_scope(request.user,'repo',repo.pk))
            repo.indexed = True
            repo.save(update_fields=['indexed'])
            return Response({'message':f'Indexed {len(indexed_files)} files', 'indexed_files':indexed_files,
                             'total_chunks':count,'file_limit':settings.MAX_REPO_FILES,'chunk_limit':settings.MAX_REPO_CHUNKS})
        except Exception:
            logger.warning('Repository indexing failed')
            return _error('Indexing failed; check the server embedding configuration or try again.',503)


class RepoListView(ProtectedView):
    def get(self, request):
        return Response(RepositorySerializer(Repository.objects.filter(user=request.user).order_by('-fetched_at'),many=True).data)
