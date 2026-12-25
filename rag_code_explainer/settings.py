import os
from pathlib import Path
from datetime import timedelta
from dotenv import load_dotenv
import dj_database_url
from django.core.exceptions import ImproperlyConfigured

load_dotenv()
BASE_DIR = Path(__file__).resolve().parent.parent


def flag(name, default='false'):
    return os.getenv(name, default).lower() in {'true','1','yes'}


def csv(name, default=''):
    return [x.strip() for x in os.getenv(name, default).split(',') if x.strip()]


DEBUG = flag('DJANGO_DEBUG', 'false')
SECRET_KEY = os.getenv('SECRET_KEY') or ('local-development-only-change-me' if DEBUG else '')
if not DEBUG and (len(SECRET_KEY) < 32 or SECRET_KEY.startswith('replace-')):
    raise ImproperlyConfigured('Set a fresh SECRET_KEY in production.')
ALLOWED_HOSTS = csv('DJANGO_ALLOWED_HOSTS', 'localhost,127.0.0.1')
if '*' in ALLOWED_HOSTS and not DEBUG:
    raise ImproperlyConfigured('Specify explicit production hosts.')

INSTALLED_APPS = [
    'django.contrib.admin','django.contrib.auth','django.contrib.contenttypes',
    'django.contrib.sessions','django.contrib.messages','django.contrib.staticfiles',
    'explainer_app','authentication','rest_framework','rest_framework_simplejwt','corsheaders',
]
MIDDLEWARE = [
    'django.middleware.security.SecurityMiddleware','corsheaders.middleware.CorsMiddleware',
    'whitenoise.middleware.WhiteNoiseMiddleware','django.contrib.sessions.middleware.SessionMiddleware',
    'django.middleware.common.CommonMiddleware','django.middleware.csrf.CsrfViewMiddleware',
    'django.contrib.auth.middleware.AuthenticationMiddleware','django.contrib.messages.middleware.MessageMiddleware',
    'django.middleware.clickjacking.XFrameOptionsMiddleware',
]
ROOT_URLCONF = 'rag_code_explainer.urls'
TEMPLATES = [{
    'BACKEND':'django.template.backends.django.DjangoTemplates','DIRS':[],'APP_DIRS':True,
    'OPTIONS': {'context_processors': [
        'django.template.context_processors.debug','django.template.context_processors.request',
        'django.contrib.auth.context_processors.auth','django.contrib.messages.context_processors.messages',
    ]},
}]
WSGI_APPLICATION = 'rag_code_explainer.wsgi.application'
DATABASES = {'default': dj_database_url.config(default=f'sqlite:///{BASE_DIR / "db.sqlite3"}', conn_max_age=60)}
AUTH_PASSWORD_VALIDATORS = [
    {'NAME':'django.contrib.auth.password_validation.UserAttributeSimilarityValidator'},
    {'NAME':'django.contrib.auth.password_validation.MinimumLengthValidator'},
    {'NAME':'django.contrib.auth.password_validation.CommonPasswordValidator'},
    {'NAME':'django.contrib.auth.password_validation.NumericPasswordValidator'},
]
LANGUAGE_CODE = 'en-us'
TIME_ZONE = 'UTC'
USE_I18N = True
USE_TZ = True
STATIC_URL = '/static/'
STATIC_ROOT = BASE_DIR / 'staticfiles'
MEDIA_ROOT = Path(os.getenv('MEDIA_ROOT', BASE_DIR / 'media'))
MEDIA_URL = '/media/'
DEFAULT_AUTO_FIELD = 'django.db.models.BigAutoField'
CORS_ALLOWED_ORIGINS = csv('CORS_ALLOWED_ORIGINS', 'http://localhost:5173,http://127.0.0.1:5173')
CSRF_TRUSTED_ORIGINS = csv('CSRF_TRUSTED_ORIGINS')
CORS_ALLOW_ALL_ORIGINS = False
SESSION_COOKIE_SECURE = not DEBUG
CSRF_COOKIE_SECURE = not DEBUG
SECURE_CONTENT_TYPE_NOSNIFF = True
SECURE_SSL_REDIRECT = flag('DJANGO_SSL_REDIRECT', 'false' if DEBUG else 'true')
if flag('TRUST_PROXY_SSL'):
    SECURE_PROXY_SSL_HEADER = ('HTTP_X_FORWARDED_PROTO', 'https')

GEMINI_API_KEY = os.getenv('GEMINI_API_KEY','')
GEMINI_MODEL = os.getenv('GEMINI_MODEL','gemini-flash-latest')
GEMINI_EMBEDDING_MODEL = os.getenv('GEMINI_EMBEDDING_MODEL','gemini-embedding-001')
LOCAL_EMBEDDING_MODEL = os.getenv('LOCAL_EMBEDDING_MODEL','all-MiniLM-L6-v2')
EMBEDDING_PROVIDER = os.getenv('EMBEDDING_PROVIDER','local')
VECTOR_BACKEND = os.getenv('VECTOR_BACKEND','chroma')
CHROMA_PATH = Path(os.getenv('CHROMA_PATH', BASE_DIR / 'chroma_db'))
ALLOW_PUBLIC_REGISTRATION = flag('ALLOW_PUBLIC_REGISTRATION','true' if DEBUG else 'false')
ALLOW_FILE_UPLOADS = flag('ALLOW_FILE_UPLOADS','true' if DEBUG else 'false')
MAX_REPO_FILES = min(int(os.getenv('MAX_REPO_FILES','15')), 50)
MAX_REPO_CHUNKS = min(int(os.getenv('MAX_REPO_CHUNKS','100')), 300)
MAX_USER_REPOS = min(int(os.getenv('MAX_USER_REPOS','10')), 25)
DATA_UPLOAD_MAX_MEMORY_SIZE = 512_000
FILE_UPLOAD_MAX_MEMORY_SIZE = 512_000

REST_FRAMEWORK = {
    'DEFAULT_AUTHENTICATION_CLASSES': ['rest_framework_simplejwt.authentication.JWTAuthentication'],
    'DEFAULT_PERMISSION_CLASSES': ['rest_framework.permissions.IsAuthenticated'],
    'DEFAULT_THROTTLE_CLASSES': ['rest_framework.throttling.AnonRateThrottle','rest_framework.throttling.UserRateThrottle'],
    'DEFAULT_THROTTLE_RATES': {
        'anon':'10/minute','user':'100/hour','index':'5/hour','qa':'20/hour','import':'15/hour','register':'5/hour',
    },
}
SIMPLE_JWT = {'ACCESS_TOKEN_LIFETIME': timedelta(minutes=30), 'REFRESH_TOKEN_LIFETIME': timedelta(hours=8)}
