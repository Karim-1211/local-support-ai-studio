# Phase 6 - Professional AI Studio Enhancements

## Included

- Dark/light theme with local persistence
- Chat folders
- Create, rename and delete folders
- Move conversations between folders
- Rename conversations
- Context actions menu
- Keyboard shortcuts
- Duplicate PDF and website protection
- Improved sidebar organization
- Refined mobile behavior

## Database migration

No migration is required. The existing `chat_folders` table and
`conversations.folder_id` column are used.

## Merge

Stop FastAPI and Vite. From the project root:

```powershell
Copy-Item `
  "C:\Users\islam\Downloads\local-support-ai-phase-6\*" `
  "." `
  -Recurse -Force
```

## Restart

Backend terminal:

```powershell
cd backend
.venv\Scripts\Activate.ps1
uvicorn app.main:app --reload
```

Frontend terminal:

```powershell
cd frontend
npm run dev
```

## Acceptance checklist

- Swagger shows Chat Folders
- Create a folder
- Rename the folder
- Move a conversation into the folder
- Rename a conversation
- Pin/unpin a conversation
- Switch dark/light mode
- Ctrl+K starts a new chat
- Ctrl+/ focuses the composer
- Re-uploading the same PDF returns a duplicate warning
- Existing RAG chat and refusal tests still work
