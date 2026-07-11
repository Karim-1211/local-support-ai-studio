# Contributing

Thank you for your interest in LocalSupport AI Studio.

## Development Workflow

1. Fork the repository.
2. Create a focused feature branch.
3. Keep secrets out of commits.
4. Run backend and frontend validation.
5. Open a pull request with a clear description and screenshots for UI changes.

```powershell
git checkout -b feature/short-description

cd backend
python -m compileall -q app scripts
pytest

cd ..\frontend
npm install
npm run build
```

## Commit Style

Use clear imperative messages:

```text
Add authenticated source management
Fix CORS preflight authorization
Improve ranked evidence interaction
Document local Ollama setup
```

## Pull Requests

A pull request should include:

- purpose and scope
- implementation summary
- testing performed
- screenshots for visual changes
- migration notes when database schema changes

## Code Quality

- Prefer small, readable functions.
- Validate input at API boundaries.
- Keep React state predictable.
- Preserve strict RAG grounding and guardrails.
- Do not weaken authentication or source authorization.
