# GitHub Publishing Guide

Recommended repository name:

```text
local-support-ai-studio
```

Recommended description:

```text
Local-first authenticated RAG technical-support platform built with FastAPI, React, Ollama, PostgreSQL and pgvector.
```

Recommended topics:

```text
rag
ollama
fastapi
react
postgresql
pgvector
local-llm
retrieval-augmented-generation
ai-engineering
technical-support
```

## Critical security step

Your local `.env` contains database and JWT credentials. It must not be committed.

From the project root:

```powershell
git check-ignore .env
git check-ignore frontend/.env
```

Both should print their paths.

If either file was previously tracked:

```powershell
git rm --cached .env -ErrorAction SilentlyContinue
git rm --cached frontend/.env -ErrorAction SilentlyContinue
git rm --cached backend/.env -ErrorAction SilentlyContinue
```

Rotate any exposed JWT secret before publishing.

## Verify repository contents

```powershell
git status --short
git ls-files | Select-String -Pattern "\.env$|node_modules|\.venv|dist|_phase_backups"
```

The second command should return no secret or generated directories.

Confirm the canonical knowledge base is present:

```powershell
Get-ChildItem ".\knowledge_base\core_manual"
```

## Create the public GitHub repository

On GitHub:

1. Click **New repository**.
2. Name it `local-support-ai-studio`.
3. Set visibility to **Public**.
4. Do not initialize it with another README, license, or `.gitignore`.
5. Create the repository.

## Push with Git

```powershell
cd "C:\Users\islam\Desktop\My Project\Ai Engineering Mid Term Exam\local-support-ai-starter"

git init
git branch -M main
git add .
git status
git commit -m "Release LocalSupport AI Studio v1.0"
```

Check existing remotes:

```powershell
git remote -v
```

For a new project:

```powershell
git remote add origin https://github.com/Karim-1211/local-support-ai-studio.git
```

If `origin` already exists:

```powershell
git remote set-url origin https://github.com/Karim-1211/local-support-ai-studio.git
```

Push:

```powershell
git push -u origin main
```

## Configure the repository page

Add the description and topics listed above.

In **Settings > General**:

- enable Issues
- keep the repository public
- add a social preview image later if desired

In **About**:

- add the description
- add the topics
- leave the website blank unless a live demo exists

## Final assessment check

The public repository must visibly include:

- complete backend source
- complete frontend source
- Alembic migrations
- `knowledge_base/core_manual/`
- `.env.example`
- exact local model names in `README.md`
- explicit local setup instructions
- screenshots
- license
- GitHub Actions workflow
