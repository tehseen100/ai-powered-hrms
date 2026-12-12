# Database Design

This document describes the SQLAlchemy models and migration structure present in the repository.

## 1. Core HRMS entities

### `roles`

Stores role names and optional descriptions. The application currently uses the role names `Admin`, `HR Manager`, and `Employee`.

### `users`

Stores login accounts:

- `id`: UUID primary key
- `email`: unique login email
- `hashed_password`: password hash
- `is_active`: account status
- `role_id`: foreign key to `roles`
- `employee_id`: optional, unique foreign key to `employees`
- `created_at`, `updated_at`: timestamps

An Admin or HR Manager account may exist without an employee link. Employee login creation links the user account to an existing employee record.

### `employees`

Stores employee profile and employment data:

- `id`: UUID primary key
- `employee_number`: unique employee identifier
- `first_name`, `last_name`
- `email`: unique email
- `phone`: optional
- `hire_date`
- `employment_status`
- `department_id`: foreign key to `departments`
- `designation_id`: foreign key to `designations`
- `created_at`, `updated_at`

The API validates that the selected designation belongs to the selected department when creating or updating an employee.

### `departments`

Stores department information:

- `id`: UUID primary key
- `name`: unique department name
- `description`: optional
- `is_active`
- `created_at`, `updated_at`

### `designations`

Stores designation names associated with a department:

- `id`: UUID primary key
- `name`
- `department_id`: foreign key to `departments`
- `created_at`

A unique constraint prevents duplicate designation names within the same department.

## 2. RAG entities

### `knowledge_documents`

Stores document-level metadata:

- Document identifier and title
- Organization and source filename
- SHA-256 file hash
- Version
- Effective and review dates
- Owner and approval status
- Ingestion status and optional ingestion error
- Creation and update timestamps

A unique constraint applies to `(document_id, version)`. The file hash is also unique.

### `document_chunks`

Stores extracted text chunks and their embeddings:

- `id`: UUID primary key
- `knowledge_document_id`: foreign key to `knowledge_documents`
- `chunk_index`
- `content`
- `embedding`: nullable `VECTOR(768)`
- `embedding_model`
- `metadata`: PostgreSQL JSONB
- `created_at`

The database enforces unique `(knowledge_document_id, chunk_index)` pairs and non-negative chunk indices. Deleting a knowledge document cascades to its chunks.

## 3. Relationships

```text
roles 1 -------- many users
employees 1 ---- 0..1 users
departments 1 -- many employees
departments 1 -- many designations
designations 1 - many employees
knowledge_documents 1 -- many document_chunks
```

The employee-to-user relationship is optional from the employee side: an employee record can exist before a login account is created.

## 4. Migrations

Migration scripts are located in `backend/migrations/versions/`. The current sequence creates core HRMS tables, adds users and roles, and adds RAG knowledge-document/chunk tables.

Apply all migrations:

```bash
cd backend
uv run alembic upgrade head
```

The RAG migration executes `CREATE EXTENSION IF NOT EXISTS vector`. Ensure the PostgreSQL instance permits this operation or has the extension enabled by an administrator.
