from django.urls import path
from .views import (
    FileUploadView, FileListView, FileDeleteView, QuestionAnswerView,
    GitHubImportView, RepoFileContentView, RepoIndexView, RepoListView,
)

urlpatterns = [
    path('files/', FileListView.as_view(), name='file-list'),
    path('files/upload/', FileUploadView.as_view(), name='file-upload'),
    path('files/<int:pk>/', FileDeleteView.as_view(), name='file-delete'),
    path('qa/', QuestionAnswerView.as_view(), name='question-answer'),
    # GitHub repo endpoints
    path('github/import/', GitHubImportView.as_view(), name='github-import'),
    path('github/file/', RepoFileContentView.as_view(), name='repo-file-content'),
    path('github/index/', RepoIndexView.as_view(), name='repo-index'),
    path('repos/', RepoListView.as_view(), name='repo-list'),
]
