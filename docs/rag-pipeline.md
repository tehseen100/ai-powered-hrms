# HR Assistant: RAG Pipeline

## 1. Purpose

The HR Assistant answers employee HR questions using retrieved content from a document knowledge base. It uses a retrieval-augmented generation workflow rather than asking the chat model to answer solely from its pretrained knowledge.

The current implementation uses local Ollama models, PostgreSQL with pgvector, and FastAPI.

## 2. Components

| Component | Current implementation |
|---|---|
| Document formats | DOCX and text-based PDF |
| Text extraction | `python-docx`, `pypdf` |
| Text processing | Custom text cleaner and chunker |
| Chunk size | Up to 2,000 characters |
| Chunk overlap | 300 characters |
| Embedding API | Ollama `/api/embed` |
| Default embedding model | `nomic-embed-text:latest` |
| Vector dimensions | 768 |
| Vector storage | PostgreSQL `VECTOR(768)` |
| Similarity metric | Cosine distance |
| Retrieval limit in chat route | 3 chunks |
| Retrieval distance threshold | 0.42 (provisional) |
| Default chat model | `qwen3:0.6b` |
| Generation API | Ollama `/api/chat` |

The configured model names can be changed through backend environment variables.

## 3. Ingestion flow

1. Read supported files from the repository-root `docs/knowledge_base/` directory.
2. Extract paragraphs and tables from DOCX, or extract text from PDF pages.
3. Identify a document-control metadata table.
4. Extract document ID, version, effective/review dates, owner, and approval status where present.
5. Remove the identified metadata table from the content used for semantic retrieval.
6. Clean the text and split it into overlapping chunks.
7. Generate embeddings locally through Ollama.
8. Store document metadata and chunk content/embeddings in the database.

The ingestion command is:

```bash
cd backend
uv run python -m app.cli.ingest_knowledge_base
```

**Current implementation constraint:** this script explicitly requires `DB_PROVIDER=neon`. It is not a provider-neutral ingestion command. Configure both `NEON_POOLED_DATABASE_URL` and `NEON_DIRECT_DATABASE_URL` in the backend environment. The application uses the pooled URL, while Alembic migrations use the direct URL.

The ingestion script expects the metadata table to contain a document ID, approval status, and at least four recognized metadata fields. Supported extensions are `.docx` and `.pdf`.

## 4. Retrieval flow

For a non-greeting question:

1. The backend creates a question embedding with the configured Ollama embedding model.
2. It calculates cosine distance between the question vector and stored chunk vectors.
3. It considers chunks from documents whose ingestion status is `completed`.
4. It filters out chunks with no embedding or embeddings from a different configured model.
5. It applies the current maximum cosine-distance threshold (`0.42`).
6. It sorts by ascending distance and returns up to three chunks to the chat route.

The threshold is marked provisional in the source and requires evaluation against a larger question/document test set.

## 5. Answer generation

The backend builds a prompt containing the employee question and retrieved text. The generation instructions direct the model to:

- Answer directly and naturally.
- Use retrieved information as the factual basis.
- Avoid guessing when the context does not establish a detail.
- Avoid narrating retrieval internals.
- Say when the available information is insufficient and direct the employee to HR.

The chat model is called through Ollama's `/api/chat` endpoint. Generation is non-streaming and uses a bounded context/output configuration in the service implementation.

Simple greetings are handled by the chat route without running retrieval or generation.

## 6. Failure behavior

If no chunks are retrieved, the generation service returns a fallback asking the employee to contact HR. Ollama embedding or generation failures are translated by the chat route into a service-unavailable response. Unexpected failures return a generic server error.

## 7. Demo knowledge base

The repository includes six fictional demonstration documents:

- Employee Handbook
- Leave Policy
- Attendance Policy
- Employee Onboarding Guide
- Code of Conduct
- Benefits and Compensation Guide

These are sample content for demonstrating ingestion and retrieval. They are not real organizational policies.

## 8. Known limitations and evaluation work

- The corpus is small and fictional.
- The distance threshold is provisional.
- The current chat route retrieves at most three chunks.
- Answer quality depends on document quality, chunk boundaries, embedding quality, and the small local chat model.
- PDF ingestion extracts text; scanned/image-only PDFs are not OCR-processed by the current loader.
- The ingestion command currently requires Neon, even though the general application database settings also support local PostgreSQL.
- RAG evaluation should include representative questions, expected evidence, retrieval relevance, answer faithfulness, and explicit insufficient-context cases before operational use.
