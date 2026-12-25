# CodeLens AI

An AI-assisted codebase exploration tool that helps developers understand unfamiliar public GitHub repositories through retrieval-augmented generation (RAG).

**Stack:** React · Django REST Framework · PostgreSQL · ChromaDB · Sentence Transformers · Gemini · Docker Compose

## What it does

- Imports source files from a public GitHub repository.
- Splits code into searchable chunks using Python's abstract syntax tree (AST) and language-specific patterns.
- Stores embeddings in ChromaDB and retrieves relevant chunks for a natural-language question.
- Displays the repository's file tree, source code and generated explanations in a React workspace.

## Architecture

```mermaid
flowchart LR
    U[Developer] --> F[React workspace]
    F --> B[Django REST API]
    B --> G[GitHub API]
    B --> P[PostgreSQL metadata]
    G --> C[Code parser and chunker]
    C --> E[Sentence Transformers]
    E --> V[ChromaDB]
    F -->|Question| B
    B -->|Retrieve relevant code| V
    V -->|Context| B
    B --> M[Gemini model]
    M --> B
    B --> F
```

### Engineering decisions

- AST-aware chunking preserves functions and classes rather than splitting only at arbitrary character limits.
- Local sentence-transformer embeddings make semantic retrieval independent of the answer-generation API.
- Retrieval supplies a focused subset of source code to the language model instead of sending the entire repository.
- Docker Compose defines the frontend, backend and relational database services for a repeatable development environment.

## Run locally

### Prerequisites

- Docker Desktop or Docker Engine with Compose
- A Gemini API key and an available compatible model

Clone this repository and create a local configuration file from the example:

```bash
git clone https://github.com/virendrachaudhary29/rag_code_explainer.git
cd rag_code_explainer
cp .env.example .env
```

For Windows PowerShell, use `Copy-Item .env.example .env`.

Fill in the local `.env` with your own API key and Django secret. Review the development database configuration before starting.

```bash
docker compose up --build
```

Open [http://localhost:5173](http://localhost:5173). Initial indexing may take additional time while the embedding model downloads.

> This is a local development project. Model availability and provider SDKs can change, and the first run may require dependency or model configuration updates.

## Example workflow

1. Enter a public GitHub repository URL.
2. Import the repository and wait for indexing.
3. Explore its file tree and open a source file.
4. Ask a question about the code, for example: "Where is authentication handled?"
5. Verify the response against the source files.

## Current status and limitations

- This is a personal engineering project, not a production-ready service.
- RAG responses can be incomplete or inaccurate; verify them against the source.
- Large repositories can take time to fetch and index and may encounter GitHub API limits.
- Code retrieval quality depends on chunk boundaries, embedding relevance and the amount of context supplied.

## Next improvements

- Add automated tests for parsers, retrieval, repository URL validation and authorization boundaries.
- Add a small retrieval evaluation dataset with expected source-file matches.
- Document API endpoints and error responses.
- Add a short demo and screenshots.
- Review deployment configuration, isolation of user data, and dependency security before any public hosting.

## Configuration and data hygiene

Never commit API keys, secrets, database files, uploads, or vector indexes. Use your own local `.env` and synthetic sample data. The ignore file prevents new untracked artifacts from being inadvertently added; it does not remove already committed artifacts or history. Rotate any previously exposed credentials and review the repository's history before reuse.

For more information see [SECURITY.md](SECURITY.md).
