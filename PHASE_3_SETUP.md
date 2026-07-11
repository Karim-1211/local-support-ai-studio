# Phase 3 - Knowledge Base, Ingestion and Retrieval

## 1. Copy the files

Copy the contents of this ZIP into your existing `local-support-ai-starter`
project. Allow Windows to merge folders and replace files when asked.

The ZIP does not contain `.env`, passwords, virtual environments, or migrations.

## 2. Install the one additional package

Open the PyCharm terminal inside `backend`, activate `.venv`, and run:

```powershell
pip install -r requirements-phase3.txt
```

## 3. Start the backend

```powershell
uvicorn app.main:app --reload
```

Open:

`http://127.0.0.1:8000/docs`

You should now see:

- Health
- Knowledge Sources
- RAG Retrieval

## 4. Upload the core manual

In Swagger:

1. Open `POST /api/sources/upload`
2. Click **Try it out**
3. Select:
   `knowledge_base/core_manual/local_support_troubleshooting_manual.pdf`
4. Click **Execute**

The first embedding request may take several seconds.

A successful response should contain:

- `status`: `ready`
- `chunk_count`: greater than 0

## 5. Confirm records in PostgreSQL

Refresh these tables in pgAdmin:

- `knowledge_sources`
- `document_chunks`

The source table should have one record and the chunk table should have
multiple records with 768-dimensional embeddings.

## 6. Test semantic retrieval

Open `POST /api/retrieval/search`.

Use:

```json
{
  "query": "My Wi-Fi says connected but websites do not open",
  "top_k": 4
}
```

The response should contain chunks from the Wi-Fi troubleshooting section.

Also test:

```json
{
  "query": "pip is not recognized in PowerShell",
  "top_k": 4
}
```

## 7. Test website ingestion

Use `POST /api/sources/website`:

```json
{
  "url": "https://docs.python.org/3/installing/index.html",
  "name": "Python Package Installation Documentation"
}
```

Only use websites you are permitted to index.

## 8. OCR support

Image upload supports PNG, JPG and JPEG through Tesseract OCR.

Install Tesseract for Windows and ensure this command works:

```powershell
tesseract --version
```

OCR is an extra feature. The PDF manual and website ingestion work without it.

## 9. Important current limitation

This phase provides retrieval, not final answer generation. The next phase will
add:

- domain guardrails
- exact refusal response
- grounded Ollama chat generation
- source citations
- conversation saving
- prompt templates
