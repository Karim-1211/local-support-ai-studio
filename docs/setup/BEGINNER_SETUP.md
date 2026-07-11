# Beginner Setup — Phase 1

1. Extract ZIP to `C:\Projects\local-support-ai`.
2. Copy `.env.example` to `.env` and add your local PostgreSQL password.
3. Run `python --version`, `node --version`, `npm --version`, `git --version`.
4. Install Ollama, then run:
```bash
ollama pull llama3.2:3b
ollama pull nomic-embed-text
ollama list
```
5. Test `http://localhost:11434/api/tags`.
6. Backend:
```bash
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```
7. Frontend in another terminal:
```bash
cd frontend
npm install
npm run dev
```
The starter UI is visual only; RAG and database features come next.
