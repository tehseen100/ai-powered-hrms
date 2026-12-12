# System Architecture

## 1. Overview

AI-Powered HRMS is organized as a frontend application, a REST API backend, a relational database, and a local AI service used by the HR Assistant.

```text
Browser
  |
  | React UI / Axios / JWT bearer token
  v
FastAPI application
  |-- Authentication and role checks
  |-- Employee, department, designation APIs
  |-- Dashboard summary API
  |-- HR Assistant API
  |
  +------ SQLAlchemy async ------> PostgreSQL
  |                                  |
  |                                  +-- HRMS tables
  |                                  +-- Knowledge documents
  |                                  +-- Document chunks / pgvector
  |
  +------ HTTP ------------------> Ollama
                                     |-- Embedding model
                                     +-- Chat model
```

The frontend and backend are separate applications. The frontend sends JSON requests to the backend using the API base URL configured by `VITE_API_BASE_URL`. The Axios client attaches the access token from browser `sessionStorage` when one is present.

## 2. Frontend

The frontend uses React 19 and Vite. Feature-oriented code is organized under `frontend/src/features/`:

- `auth/`: login page, authentication context, and auth API calls.
- `dashboard/`: role-specific dashboard components and summary service.
- `employees/`: employee list, details, form, and service.
- `departments/`: department list, form, and service.
- `designations/`: designation list, form, and service.
- `chat/`: HR Assistant interface and chat service.

Shared layout and navigation components are under `frontend/src/components/layout/`. `ProtectedRoute` applies authentication and allowed-role checks to frontend routes. Backend authorization remains the authoritative access-control layer.

The current chat page stores conversation messages in `sessionStorage`, scoped by the signed-in account identifier. This is browser-session storage, not server-side conversation history.

## 3. Backend

The backend is a FastAPI application created in `backend/src/app/main.py`. API routers are mounted under `/api/v1`.

| Package | Responsibility |
|---|---|
| `api/v1/` | HTTP endpoints and request orchestration |
| `core/` | Settings, authentication dependencies, roles, password/JWT helpers |
| `db/` | SQLAlchemy declarative base and asynchronous database session |
| `models/` | SQLAlchemy ORM models |
| `schemas/` | Pydantic request and response models |
| `cli/` | Interactive account creation, database/RAG checks, ingestion utilities |
| `rag/ingestion/` | Document extraction, metadata parsing, text cleaning, chunking |
| `rag/services/` | Embedding, retrieval, and answer generation |

Settings are loaded from `backend/.env` through Pydantic Settings. The application can use local PostgreSQL settings or Neon connection strings, selected by `DB_PROVIDER`.

## 4. Authentication and authorization

The login endpoint validates an email/password pair and returns a JWT access token. Passwords are stored as password hashes. Authenticated requests send the token using the `Authorization: Bearer <token>` header.

The implemented roles are:

- **Admin**
- **HR Manager**
- **Employee**

The backend checks the authenticated user's role for protected operations. Employee accounts are linked to an employee record through `users.employee_id`; employee-specific API logic restricts record access to that linked employee.

## 5. Database and migrations

SQLAlchemy async models define the application tables. Alembic migrations are stored in `backend/migrations/`. Run migrations from the `backend/` directory so the project settings and Alembic configuration resolve as expected:

```bash
uv run alembic upgrade head
```

The RAG migration enables PostgreSQL's `vector` extension and creates the knowledge-document and chunk tables.

## 6. AI service boundary

The backend calls Ollama over HTTP. The embedding service uses Ollama's `/api/embed` endpoint. The generation service uses `/api/chat`. Model names and connection settings are configurable through environment variables, with defaults defined in `core/config.py`.

The database stores 768-dimensional embeddings. The retrieval service performs cosine-distance similarity search through pgvector and returns the closest eligible chunks under the configured threshold.
