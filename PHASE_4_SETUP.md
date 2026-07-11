# Phase 4 - Grounded AI Chat and Guardrails

## Features
- `/api/chat`
- Conversation persistence
- Source citations and confidence
- Exact out-of-domain refusal
- Prompt-injection blocking
- Unsupported-source fallback
- Llama 3.2 generation through Ollama
- Conversation list, detail, pin and delete APIs

## Merge
Extract this ZIP. Stop Uvicorn and run from the project root:

```powershell
Copy-Item `
  "C:\Users\islam\Downloads\local-support-ai-phase-4\*" `
  "." `
  -Recurse -Force
```

## Start
```powershell
cd backend
.venv\Scripts\Activate.ps1
pip install -r requirements-phase4.txt
uvicorn app.main:app --reload
```
