# Phase 5 - Professional React Frontend

## Included

- ChatGPT-style technical support interface
- Conversation sidebar
- Conversation search
- Pin and delete conversation controls
- Prompt templates
- Grounded RAG chat
- Confidence badge
- Source citation cards
- Knowledge source manager
- File upload
- Website source ingestion
- Enable/disable, re-index and delete sources
- Ollama and PostgreSQL health indicators
- Desktop-first responsive design
- Mobile side panels
- Markdown rendering
- Copy-answer action
- Loading and error states

## Merge

Stop the frontend if it is running. From the project root:

```powershell
Copy-Item `
  "C:\Users\islam\Downloads\local-support-ai-phase-5\*" `
  "." `
  -Recurse -Force
```

## Install

Open a second terminal from the project root:

```powershell
cd frontend
npm install
```

Optional: copy `.env.example` to `.env`:

```powershell
Copy-Item ".env.example" ".env"
```

## Start

Keep FastAPI running in the backend terminal.

Start React:

```powershell
npm run dev
```

Open:

`http://localhost:5173`

## Acceptance checklist

- Ollama and Database show green
- Existing conversations appear
- Existing PDF sources appear
- New chat opens
- Wi-Fi question returns a grounded answer
- Citation cards appear
- Confidence badge appears
- World Cup question receives the strict refusal
- PDF upload works from the source panel
- Layout works when the browser is narrowed
