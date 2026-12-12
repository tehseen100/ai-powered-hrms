# Setup and Verification

This checklist complements the root README. Run backend commands from `backend/` and frontend commands from `frontend/`.

## Backend

1. Confirm Python 3.13+ and `uv` are installed.
2. Copy `.env.example` to `.env`.
3. Set `DB_PASSWORD` and `JWT_SECRET_KEY`; configure the database provider and connection values.
4. Ensure PostgreSQL is running and the target database exists.
5. Install dependencies:

   ```bash
   uv sync
   ```

6. Apply migrations:

   ```bash
   uv run alembic upgrade head
   ```

7. Optionally test database connectivity:

   ```bash
   uv run python -m app.cli.test_db_connection
   ```

8. Create an Admin and HR Manager account using the interactive CLI commands.
9. Start the API:

   ```bash
   uv run uvicorn app.main:app --reload
   ```

10. Check `http://127.0.0.1:8000/health` and `http://127.0.0.1:8000/docs`.

## Frontend

1. Copy `frontend/.env.example` to `frontend/.env`.
2. Confirm `VITE_API_BASE_URL` points to the backend API.
3. Install exact lockfile dependencies and start Vite:

   ```bash
   npm ci
   npm run dev
   ```

4. Run quality checks:

   ```bash
   npm run lint
   npm run build
   ```

## HR Assistant

1. Install and start Ollama.
2. Pull the configured embedding and chat models.
3. Configure Neon pooled and direct connection strings and set `DB_PROVIDER=neon`.
4. Apply migrations against the direct connection.
5. Confirm the demo files are in the repository-root `docs/knowledge_base/` directory.
6. Run the ingestion command from `backend/`.
7. Sign in to the frontend and submit a question whose answer is supported by the sample documents.
8. Test an out-of-scope question and verify that the assistant does not invent an HR answer.

The repository also includes standalone RAG retrieval and generation test scripts:

```bash
uv run python -m app.cli.test_rag_retrieval
uv run python -m app.cli.test_rag_generation
```

Both scripts require `DB_PROVIDER=neon` and an accessible Ollama service.

## Manual functional verification

- [ ] Admin can sign in.
- [ ] HR Manager can sign in.
- [ ] Employee account is linked to an existing employee record.
- [ ] Role-based frontend navigation is appropriate.
- [ ] Employee cannot retrieve another employee's record.
- [ ] Admin can create/update departments and designations.
- [ ] HR Manager can access employee management operations allowed by the API.
- [ ] Dashboard summary returns employee and department counts.
- [ ] HR Assistant answers a question supported by the knowledge base.
- [ ] HR Assistant returns an insufficient-information response for unsupported questions.
- [ ] Frontend lint and production build complete successfully.

This checklist describes verification steps; it does not assert that every item has been run on every machine.
