# Phase 7B — Professional Chat Experience

Included:
- Collapsible ranked evidence
- Existing prompt templates and folders retained
- Conversation search with result count and clear button
- Pinned chats sorted first
- Outside-click, Escape, scroll, and resize menu closing
- Improved menu z-index and hover behavior
- Folder and message animations
- Cleaner chat history timestamps

## Merge from project root

```powershell
Copy-Item `
  "C:\Users\islam\Downloads\local-support-ai-phase-7B\*" `
  "." `
  -Recurse -Force
```

## Frontend

```powershell
cd frontend
Remove-Item ".\node_modules\.vite" -Recurse -Force -ErrorAction SilentlyContinue
Remove-Item ".\dist" -Recurse -Force -ErrorAction SilentlyContinue
npm run dev -- --force
```

Hard refresh: `Ctrl + Shift + R`
