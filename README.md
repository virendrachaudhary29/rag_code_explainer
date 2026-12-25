# CodeLens AI

A codebase exploration workspace for understanding unfamiliar public repositories using a retrieval-augmented generation (RAG) pipeline.

**React · Django REST Framework · Gemini · AST chunking · ChromaDB (local) · PostgreSQL/SQLite (hosted option)**

## Two modes

- **Interactive sample:** the built-in TaskFlow example is usable without registration or credentials. It runs a lightweight local lexical retrieval walkthrough over bundled sample code, clearly labeled as demo retrieval; it does not generate AI answers.
- **Live RAG:** authenticated users import public GitHub repositories, browse source, index a bounded set of files with semantic embeddings, and ask Gemini questions based on retrieved chunks. The answer includes the actual retrieved filenames and line ranges.

Repository and upload access is scoped to the authenticated user. Public registration and file uploads are disabled by default in production. A public demo can be deployed without a backend or API key.

## Architecture

```mermaid
flowchart LR
    U[React workspace] -->|Authenticated request| B[Django REST API]
    B --> G[Public GitHub API]
    G --> C[AST and bounded code chunks]
    C --> E[Embedding provider]
    E --> V[Scoped vector index]
    U -->|Question + repository ID| B
    B --> V
    V -->|Retrieved sources| B
    B --> M[Gemini model]
    B --> U
```

Local development supports Sentence Transformers and ChromaDB. For lightweight hosting, the Gemini embedding provider and per-scope database-backed cosine search avoid downloading a large local model. The database implementation is intended for small portfolios, not large-scale vector search.

## Run locally

Python 3.12+, Node 22+ and optionally Docker Compose are recommended. Create a fresh configuration:

```bash
cp .env.example .env
python -c "import secrets; print(secrets.token_urlsafe(48))"
```

Put the generated secret in your local `.env`. Set `GEMINI_API_KEY` to a fresh private API key to enable generated answers. Never commit your key.

### Backend

```bash
python -m venv .venv
# Activate the virtual environment for your operating system.
python -m pip install -r requirements-local.txt
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver
```

### Frontend

```bash
cd frontend
npm ci
npm run dev
```

Visit http://localhost:5173. Try the sample immediately, or sign in to import a real public repository. Repository imports accept a root GitHub HTTPS URL, and supported files exclude hidden paths, generated directories, credential-like filenames and oversized files.

The existing local Chroma data used a different unscoped index; new indexes are isolated by authenticated user and repository. Re-import and re-index each repository after this migration.

## Deploy safely

### Public frontend (Vercel)

Use the repository's `frontend` root, Vite framework preset, `npm run build` and `dist` output. The supplied routing configuration allows direct access to `/workspace`. Without `VITE_API_BASE_URL`, the deployed frontend presents the standalone sample and clearly disables live import.

### Optional full backend (Render or another Django host)

Create a private-environment Django web service with a persistent PostgreSQL database. For a small demo, use the lightweight requirements and remote embeddings instead of running the local transformer model on a memory-constrained host.

Build:

```bash
pip install -r requirements.txt
python manage.py collectstatic --noinput
```

Start:

```bash
python manage.py migrate --noinput && gunicorn rag_code_explainer.wsgi:application --bind 0.0.0.0:$PORT --workers 1 --timeout 120
```

Configure environment variables in the hosting dashboard (never in Git):

| Variable | Production value |
| --- | --- |
| DJANGO_DEBUG | false |
| SECRET_KEY | fresh generated secret, at least 32 characters |
| DJANGO_ALLOWED_HOSTS | exact backend host |
| DATABASE_URL | private PostgreSQL connection URL |
| CORS_ALLOWED_ORIGINS | exact deployed frontend origin |
| TRUST_PROXY_SSL | true if the platform's trusted reverse proxy provides X-Forwarded-Proto |
| GEMINI_API_KEY | fresh key configured only on backend |
| GEMINI_MODEL | compatible model available to that key (default gemini-flash-latest) |
| EMBEDDING_PROVIDER | gemini |
| GEMINI_EMBEDDING_MODEL | compatible text embedding model (default gemini-embedding-001) |
| VECTOR_BACKEND | database |
| ALLOW_PUBLIC_REGISTRATION | false |
| ALLOW_FILE_UPLOADS | false |

Create a private admin or demo account with the hosting service shell or a secure admin setup. Do not publish the credential. Set frontend `VITE_API_BASE_URL=https://YOUR_BACKEND_HOST/api/` and redeploy. Verify the `/health/` route, login, public repository import, indexing and at least one sourced RAG answer using a real key before describing full RAG as live.

The public sample avoids unlimited anonymous Gemini usage. Live API calls require authenticated access and apply per-user rate limits and file/chunk bounds. Further work is required for distributed rate limiting, large-scale ingestion, and external security review.

## Tests

```bash
DJANGO_DEBUG=true python manage.py test explainer_app
cd frontend
npm run build
```

Backend tests cover parser line attribution, safe URL/path validation, scoped retrieval, anonymous and cross-user access, and source citations. AI provider calls are mocked in the tests: end-to-end Gemini generation requires a fresh valid key and hosting configuration.

## Security

Previously committed environment files and databases are not made safe by ignore rules alone. Rotate any exposed provider keys, review Git history and remove sensitive tracked artifacts after preserving only necessary local backups. The Docker ignore file excludes existing generated data and secrets from new images. Use only public or explicitly approved sample source, and never expose user uploads as publicly accessible media.

[Security policy](SECURITY.md)
