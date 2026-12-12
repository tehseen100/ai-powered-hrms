# AI-Powered HRMS

An internship project prototype for managing core Human Resource Management System (HRMS) records and providing an AI-powered HR information assistant.

> **Project status:** Academic/internship prototype. This repository is intended for demonstration, review, and further development. It is not presented as a production-ready HR platform.

## Features

- **Authentication and role-based access:** JWT bearer authentication with Admin, HR Manager, and Employee roles.
- **Employee management:** Create, list, view, and update employee records. Employees can view and update their own linked profile within the implemented field restrictions.
- **Department management:** View departments; Admin users can create and update them.
- **Designation management:** View designations; Admin users can create and update them.
- **Role-based dashboards:** Dashboard views for the three supported roles, including employee and department summary counts.
- **HR Assistant:** An authenticated chat endpoint using retrieval-augmented generation (RAG), PostgreSQL/pgvector similarity search, and locally hosted Ollama models.
- **Knowledge-base ingestion:** Extracts supported DOCX and text-based PDF files, reads document-control metadata, chunks text, generates embeddings, and stores documents/chunks.

## Technology stack

| Area              | Technologies                                                     |
| ----------------- | ---------------------------------------------------------------- |
| Backend API       | Python 3.13+, FastAPI, Pydantic Settings                         |
| Database access   | SQLAlchemy async, Psycopg 3                                      |
| Migrations        | Alembic                                                          |
| Database          | PostgreSQL; Neon is supported through connection-string settings |
| Vector search     | pgvector, 768-dimensional vectors                                |
| Authentication    | JWT, password hashing with pwdlib/Argon2                         |
| Local AI          | Ollama                                                           |
| Embeddings        | `nomic-embed-text:latest` by default                             |
| Chat model        | `qwen3:0.6b` by default                                          |
| Frontend          | React 19, Vite, React Router, Axios                              |
| Styling and icons | Tailwind CSS 4, Lucide React                                     |

## Repository layout

```text
HRMS/
├── backend/
│   ├── migrations/             # Alembic database migrations
│   ├── src/app/
│   │   ├── api/v1/             # FastAPI route modules
│   │   ├── cli/                # Account, ingestion, and test commands
│   │   ├── core/               # Settings, security, dependencies, roles
│   │   ├── db/                 # SQLAlchemy base and session
│   │   ├── models/             # ORM models
│   │   ├── rag/                # Document ingestion and RAG services
│   │   └── schemas/            # Pydantic request/response schemas
│   ├── .env.example
│   ├── pyproject.toml
│   └── uv.lock
├── frontend/
│   ├── src/
│   │   ├── components/         # Shared layout components
│   │   ├── features/           # Auth, chat, dashboard, HR modules
│   │   └── routes/             # Route guards
│   └── .env.example
└── docs/
    ├── knowledge_base/         # Fictional demonstration HR documents
    └── ...                     # Project documentation
```

## Prerequisites

Install the following before setup:

- Python **3.13 or newer**
- [`uv`](https://docs.astral.sh/uv/)
- Node.js and npm (use a Node version supported by the installed Vite release)
- PostgreSQL with the `pgvector` extension available for the RAG tables
- Ollama for local embedding and chat generation

The core HRMS API can use a local PostgreSQL database. The included knowledge-base ingestion command specifically requires `DB_PROVIDER=neon`; see [RAG pipeline](docs/rag-pipeline.md) before configuring the assistant.

## 1. Clone the repository

```bash
git clone https://github.com/tehseen100/ai-powered-hrms.git
cd ai-powered-hrms
```

## 2. Configure the backend

```bash
cd backend
cp .env.example .env
uv sync
```

Edit `backend/.env` and set at least:

```dotenv
APP_NAME=AI-Powered HRMS
APP_ENV=development
DEBUG=false

DB_PROVIDER=local
DB_HOST=localhost
DB_PORT=5432
DB_NAME=hrms_db
DB_USER=postgres
DB_PASSWORD=replace_with_your_database_password

JWT_SECRET_KEY=replace_with_a_long_random_secret
JWT_ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
```

`DB_PASSWORD` and `JWT_SECRET_KEY` are required settings. Do not commit `.env` files or real credentials.

Create the PostgreSQL database `hrms_db` (or change the database settings to match your database), then apply migrations:

```bash
uv run alembic upgrade head
```

The RAG migration creates the PostgreSQL `vector` extension and the knowledge-document/chunk tables. The database role must have permission to create the extension, or the extension must be enabled by the database administrator beforehand.

## 3. Create application accounts

From the `backend/` directory, run the relevant interactive command:

```bash
uv run python -m app.cli.create_admin
uv run python -m app.cli.create_hr_manager
```

To create an Employee login, first create the employee record through the HRMS application/API. Then run:

```bash
uv run python -m app.cli.create_employee_user
```

The Employee account command asks for the employee email and employee number and links the account to the matching active employee record. Passwords are entered interactively and are not passed as command-line arguments.

## 4. Start the backend

From `backend/`:

```bash
uv run uvicorn app.main:app --reload
```

The API is available at:

- API root: `http://127.0.0.1:8000/`
- Health check: `http://127.0.0.1:8000/health`
- Swagger UI: `http://127.0.0.1:8000/docs`
- ReDoc: `http://127.0.0.1:8000/redoc`

The current CORS configuration allows `http://localhost:5173`.

## 5. Configure and start the frontend

Open a second terminal at the repository root:

```bash
cd frontend
cp .env.example .env
npm ci
npm run dev
```

The frontend environment file should contain the API base URL:

```dotenv
VITE_API_BASE_URL=http://127.0.0.1:8000/api/v1
```

Open the local URL printed by Vite (normally `http://localhost:5173`).

Useful frontend checks:

```bash
npm run lint
npm run build
```

## 6. Configure the HR Assistant (RAG)

The assistant uses Ollama for both embeddings and text generation. Install/start Ollama, then pull the configured models:

```bash
ollama pull nomic-embed-text:latest
ollama pull qwen3:0.6b
```

The backend defaults are:

```dotenv
OLLAMA_BASE_URL=http://localhost:11434
OLLAMA_EMBEDDING_MODEL=nomic-embed-text:latest
OLLAMA_CHAT_MODEL=qwen3:0.6b
OLLAMA_TIMEOUT_SECONDS=180
OLLAMA_EMBEDDING_BATCH_SIZE=8
```

The ingestion script currently enforces `DB_PROVIDER=neon`. For that workflow, configure these additional backend settings in `backend/.env`:

```dotenv
DB_PROVIDER=neon
NEON_POOLED_DATABASE_URL=postgresql://...
NEON_DIRECT_DATABASE_URL=postgresql://...
```

Use the pooled Neon connection for application queries and the direct connection for Alembic migrations. Keep both connection strings secret. Apply migrations using the configured direct connection:

```bash
uv run alembic upgrade head
```

Place approved or demonstration HR documents in `docs/knowledge_base/` at the repository root. The ingestion code supports `.docx` and text-based `.pdf` files and expects a document-control metadata table containing fields such as Document ID, Version, and Approval Status.

From `backend/`, ingest the documents:

```bash
uv run python -m app.cli.ingest_knowledge_base
```

The script generates embeddings locally with Ollama and writes document/chunk records to the configured Neon database. See [RAG pipeline](docs/rag-pipeline.md) for details and current constraints.

## API overview

All application endpoints are under `/api/v1`.

| Area           | Endpoint                               | Purpose                                                         |
| -------------- | -------------------------------------- | --------------------------------------------------------------- |
| Authentication | `POST /auth/login`                     | Obtain an access token                                          |
| Authentication | `GET /auth/me`                         | Get the authenticated user                                      |
| Employees      | `GET /employees`                       | List employees (Employee role is restricted to its own record)  |
| Employees      | `POST /employees`                      | Create an employee                                              |
| Employees      | `GET /employees/{employee_id}`         | Get an employee (Employee role is restricted to its own record) |
| Employees      | `PATCH /employees/{employee_id}`       | Update an employee                                              |
| Employees      | `PATCH /employees/me`                  | Update the authenticated employee's own profile                 |
| Departments    | `GET /departments`                     | List departments                                                |
| Departments    | `GET /departments/{department_id}`     | Get a department                                                |
| Departments    | `POST /departments`                    | Create a department                                             |
| Departments    | `PATCH /departments/{department_id}`   | Update a department                                             |
| Designations   | `GET /designations`                    | List designations                                               |
| Designations   | `GET /designations/{designation_id}`   | Get a designation                                               |
| Designations   | `POST /designations`                   | Create a designation                                            |
| Designations   | `PATCH /designations/{designation_id}` | Update a designation                                            |
| Dashboard      | `GET /dashboard/summary`               | Get employee and department counts                              |
| HR Assistant   | `POST /chat`                           | Ask an authenticated HR question                                |

For role permissions and request behavior, see [API and access control](docs/api-and-access-control.md). Interactive API documentation is available at `/docs` while the backend is running.

## Scope and limitations

This prototype focuses on authentication, employee records, departments, designations, dashboards, and the HR Assistant. It does **not** implement full payroll, recruitment, performance management, leave-request processing, or attendance workflows. Sample dashboard tiles must not be interpreted as complete modules.

The six documents in `docs/knowledge_base/` are fictional demonstration content. They are not real company policy and should not be used as authoritative HR guidance.

The HR Assistant is a prototype RAG workflow. Its retrieval threshold is currently a provisional value and should be evaluated against a broader representative test set before any operational use. Model quality and response latency depend on the local Ollama environment.

## Security notes

- Never commit `.env`, database URLs, JWT secrets, or real passwords.
- Use strong unique secrets outside local demonstrations.
- Use HTTPS and review CORS, token lifetime, account provisioning, logging, and database permissions before deployment.
- The repository is an academic prototype and has not been documented as production-hardened.

## Documentation

- [System architecture](docs/architecture.md)
- [Database design](docs/database-design.md)
- [API and access control](docs/api-and-access-control.md)
- [RAG pipeline](docs/rag-pipeline.md)
- [Setup and verification](docs/setup-and-verification.md)
