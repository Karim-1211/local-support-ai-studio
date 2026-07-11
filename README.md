# LocalSupport AI Studio

<p align="center">
  <strong>A local-first, authenticated Retrieval-Augmented Generation platform for grounded technical support.</strong>
</p>

<p align="center">
  <img alt="Python" src="https://img.shields.io/badge/Python-3.12-3776AB?logo=python&logoColor=white">
  <img alt="FastAPI" src="https://img.shields.io/badge/FastAPI-API-009688?logo=fastapi&logoColor=white">
  <img alt="React" src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=111827">
  <img alt="Vite" src="https://img.shields.io/badge/Vite-7-646CFF?logo=vite&logoColor=white">
  <img alt="PostgreSQL" src="https://img.shields.io/badge/PostgreSQL-pgvector-4169E1?logo=postgresql&logoColor=white">
  <img alt="Ollama" src="https://img.shields.io/badge/Ollama-Local_AI-111111">
  <img alt="License" src="https://img.shields.io/badge/License-MIT-22C55E">
</p>

<p align="center">
  <a href="#quick-start">Quick Start</a> ·
  <a href="#architecture">Architecture</a> ·
  <a href="#features">Features</a> ·
  <a href="#knowledge-base-dataset">Dataset</a> ·
  <a href="#security">Security</a>
</p>

![LocalSupport AI Studio dashboard](docs/screenshots/dashboard-dark.png)

## Overview

**LocalSupport AI Studio** is a full-stack local RAG application that answers supported Windows, Wi-Fi, Python, and developer-environment troubleshooting questions from indexed knowledge sources.

The system combines strict domain guardrails, semantic retrieval, ranked citations, token-streamed generation, conversation memory, user authentication, and an administrator dashboard in a professional React interface.

The project was developed as an AI Engineering examination submission and is designed to demonstrate an end-to-end local AI product rather than a basic chatbot.

## Exact Local Models

| Purpose | Runtime | Exact model |
|---|---|---|
| Response generation | Ollama | **`llama3.2:3b`** |
| Text embeddings | Ollama | **`nomic-embed-text`** |

No paid cloud LLM API is required for the local workflow.

## Features

### AI and RAG

- ChatGPT-style token streaming
- PostgreSQL + pgvector semantic search
- Smarter Top-K retrieval, ranking, and deduplication
- Multi-source citations with similarity scores
- Confidence scoring and retrieval diagnostics
- Conversation memory and contextual follow-up suggestions
- Prompt-injection protection and strict out-of-domain refusal
- Transparent pipeline stages: search, rank, generate, complete

### Knowledge Sources

- PDF and plain-text ingestion
- Markdown-ready ingestion pipeline
- Website crawling and indexing
- OCR-ready scanned document workflow
- Source enable/disable, re-index, and delete actions
- Chunk counts, source health, and indexing status

### Professional Product Experience

- Secure user registration and login
- Administrator role and user-management dashboard
- Persistent conversations and automatic titles
- Folders, pinning, search, and prompt templates
- Ranked-evidence expand/collapse
- Export to PDF, DOCX, HTML, Markdown, and TXT
- Copy, regenerate, read aloud, and response feedback
- Responsive premium light and dark themes
- AI Studio Pro developer diagnostics

## Architecture

```text
React + Vite Client
        |
        | JWT-authenticated HTTP / streaming requests
        v
FastAPI Application
        |
        +--> Authentication and role authorization
        +--> Domain and prompt-injection guardrails
        +--> Conversation memory
        +--> Ollama query embedding: nomic-embed-text
        +--> PostgreSQL + pgvector retrieval
        +--> Evidence ranking and deduplication
        +--> Grounded RAG prompt
        +--> Ollama generation: llama3.2:3b
        |
        v
Streamed answer + citations + confidence + diagnostics
```

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React 19, Vite 7, JavaScript, custom CSS |
| Backend | Python 3.12, FastAPI, Uvicorn |
| Database | PostgreSQL, SQLAlchemy, Alembic |
| Vector search | pgvector |
| Local generation | Ollama `llama3.2:3b` |
| Local embeddings | Ollama `nomic-embed-text` |
| Document processing | PyMuPDF, BeautifulSoup, Pillow, Tesseract-ready OCR |
| Authentication | JWT, Argon2 password hashing, user/admin roles |
| Export | jsPDF, DOCX, HTML, Markdown, TXT |

## Repository Structure

```text
local-support-ai-studio/
├── backend/
│   ├── app/
│   │   ├── api/routes/
│   │   ├── core/
│   │   ├── database/
│   │   ├── models/
│   │   ├── rag/
│   │   ├── schemas/
│   │   └── services/
│   ├── migrations/
│   ├── scripts/
│   ├── tests/
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── auth/
│   │   ├── components/
│   │   ├── services/
│   │   └── styles/
│   ├── package.json
│   └── vite.config.js
├── knowledge_base/
│   ├── core_manual/
│   └── samples/
├── docs/
│   ├── screenshots/
│   └── architecture/
├── scripts/
├── .env.example
├── .gitignore
├── LICENSE
└── README.md
```

## Prerequisites

Install the following before running the project:

- Python **3.12**
- Node.js **20.19+ or 22.12+**
- PostgreSQL with the `vector` extension
- Ollama
- Git

Verify:

```powershell
python --version
node --version
npm --version
psql --version
ollama --version
git --version
```

## Quick Start

### 1. Clone the repository

```powershell
git clone https://github.com/Karim-1211/local-support-ai-studio.git
cd local-support-ai-studio
```

### 2. Download the local models

Start Ollama, then pull the exact models:

```powershell
ollama pull llama3.2:3b
ollama pull nomic-embed-text
```

Verify:

```powershell
ollama list
```

### 3. Create the PostgreSQL database

Create a database named `local_support_ai`, then enable pgvector:

```sql
CREATE DATABASE local_support_ai;
```

Connect to that database and run:

```sql
CREATE EXTENSION IF NOT EXISTS vector;
```

### 4. Configure environment variables

Copy the safe example:

```powershell
Copy-Item ".env.example" ".env"
```

Edit `.env` and replace every placeholder:

```env
APP_NAME=LocalSupport AI Studio
APP_ENV=development
APP_HOST=127.0.0.1
APP_PORT=8000
FRONTEND_URL=http://localhost:5173

DATABASE_HOST=localhost
DATABASE_PORT=5432
DATABASE_NAME=local_support_ai
DATABASE_USER=postgres
DATABASE_PASSWORD=replace_with_your_postgresql_password

OLLAMA_BASE_URL=http://localhost:11434
OLLAMA_CHAT_MODEL=llama3.2:3b
OLLAMA_EMBEDDING_MODEL=nomic-embed-text

CHUNK_SIZE=800
CHUNK_OVERLAP=120
RETRIEVAL_TOP_K=5
MIN_SIMILARITY_SCORE=0.35

JWT_SECRET_KEY=replace_with_a_long_random_secret
ACCESS_TOKEN_MINUTES=480
ALLOW_PUBLIC_REGISTRATION=true
```

Generate a secure JWT secret:

```powershell
python -c "import secrets; print(secrets.token_urlsafe(48))"
```

Configure the frontend:

```powershell
Copy-Item "frontend\.env.example" "frontend\.env"
```

Expected frontend setting:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000/api
```

### 5. Set up the backend

```powershell
cd backend

python -m venv .venv
.venv\Scripts\Activate.ps1

python -m pip install --upgrade pip
pip install -r requirements.txt
pip install -r requirements-phase9.txt
```

Apply migrations:

```powershell
$env:PYTHONPATH = (Get-Location).Path
alembic upgrade head
```

Create the initial administrator:

```powershell
python -m scripts.create_admin --email "admin@example.com" --name "Administrator" --password "Replace-With-A-Strong-Password!"
```

Start FastAPI:

```powershell
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000
```

Backend documentation:

```text
http://127.0.0.1:8000/docs
```

### 6. Set up the frontend

Open a second terminal:

```powershell
cd frontend
npm install
npm run dev
```

Application:

```text
http://localhost:5173
```

### 7. Add the examination knowledge base

The repository includes the canonical troubleshooting dataset under:

```text
knowledge_base/core_manual/
```

After login, use **Upload source** to upload the PDF or TXT manual. The application extracts, chunks, embeds, and stores the source in PostgreSQL with pgvector.

## Knowledge Base Dataset

The included dataset covers:

- Wi-Fi connected without internet
- Missing Wi-Fi networks
- Slow internet and DNS issues
- Windows Update failures
- Bluetooth troubleshooting
- Python installation and PATH
- `pip` command failures
- Virtual-environment activation
- Localhost and port conflicts
- Verification and escalation procedures

Commit the canonical source files in `knowledge_base/core_manual/`. Do not commit runtime copies from `knowledge_base/uploads/`.

## API and Health Verification

With the backend running:

```powershell
Invoke-RestMethod "http://127.0.0.1:8000/api/health"
```

Expected services:

```text
status          : ok
database        : available
ollama          : available
chat_model      : llama3.2:3b
embedding_model : nomic-embed-text
```

## Demonstration Checklist

1. Register or sign in.
2. Show Ollama and database health indicators.
3. Upload the core troubleshooting manual.
4. Ask a supported question and show token streaming.
5. Expand ranked evidence and explain confidence.
6. Ask a contextual follow-up to demonstrate memory.
7. Demonstrate folders, search, and pinning.
8. Export a conversation.
9. Open AI Studio Pro diagnostics.
10. Ask an unrelated question to demonstrate guardrails.
11. Open the admin dashboard and show user/source statistics.

## Security

- `.env` is intentionally ignored.
- Passwords are hashed with Argon2.
- Protected APIs require a JWT bearer token.
- Admin routes require the administrator role.
- Never commit PostgreSQL credentials or JWT secrets.
- Runtime uploads, caches, virtual environments, and builds are excluded.

See [SECURITY.md](SECURITY.md).

## Validation

Frontend production build:

```powershell
cd frontend
npm run build
```

Backend syntax validation:

```powershell
cd backend
python -m compileall -q app scripts
```

Backend tests:

```powershell
pytest
```

## Limitations

- The main workflow is designed for local execution.
- PostgreSQL, pgvector, and Ollama must be running.
- Model quality and response speed depend on local hardware.
- The knowledge base is deliberately scoped to supported technical-help topics.

## Roadmap

- Docker Compose onboarding
- Per-user private knowledge spaces
- Refresh-token rotation
- Expanded OCR language support
- Automated evaluation dataset and RAG metrics
- Optional cloud deployment profile

## Academic Integrity

This repository is an AI Engineering examination project. It demonstrates the design and implementation of a local RAG system, including retrieval, generation, persistence, authentication, guardrails, explainability, and full-stack product engineering.

## Author

**Karimul Islam**

- GitHub: [Karim-1211](https://github.com/Karim-1211)
- Project type: AI Engineering examination submission

## License

Released under the [MIT License](LICENSE).
