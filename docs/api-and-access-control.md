# API and Access Control

All application routes are mounted under `/api/v1`. Requests requiring authentication must include:

```http
Authorization: Bearer <access_token>
```

Use the running Swagger UI at `http://127.0.0.1:8000/docs` to inspect the live schemas and try requests.

## 1. Authentication

| Method | Path | Access | Description |
|---|---|---|---|
| POST | `/auth/login` | Public | Validate credentials and return an access token |
| GET | `/auth/me` | Authenticated | Return the current user and role |

A successful login returns a bearer token. The frontend stores it in `sessionStorage` and attaches it to subsequent API requests.

## 2. Employees

| Method | Path | Access | Description |
|---|---|---|---|
| POST | `/employees` | Admin, HR Manager | Create an employee |
| GET | `/employees` | Authenticated | List employees; Employee role receives only its linked employee record |
| GET | `/employees/{employee_id}` | Authenticated | Read an employee; Employee role is restricted to its own record |
| PATCH | `/employees/{employee_id}` | Admin, HR Manager | Update an employee |
| PATCH | `/employees/me` | Authenticated Employee account | Update the current user's linked employee profile |

List endpoints accept `skip` (minimum 0) and `limit` (1–100; default 20). Employee creation/update validates department and designation references and ensures the designation belongs to the selected department.

## 3. Departments

| Method | Path | Access | Description |
|---|---|---|---|
| POST | `/departments` | Admin | Create a department |
| GET | `/departments` | Admin, HR Manager, Employee | List departments |
| GET | `/departments/{department_id}` | Admin, HR Manager, Employee | Read a department |
| PATCH | `/departments/{department_id}` | Admin | Update a department |

List endpoints accept `skip` and `limit` pagination parameters.

## 4. Designations

| Method | Path | Access | Description |
|---|---|---|---|
| POST | `/designations` | Admin | Create a designation |
| GET | `/designations` | Admin, HR Manager, Employee | List designations |
| GET | `/designations/{designation_id}` | Admin, HR Manager, Employee | Read a designation |
| PATCH | `/designations/{designation_id}` | Admin | Update a designation |

A designation must reference an existing department. Designation names are unique within a department.

## 5. Dashboard

| Method | Path | Access | Description |
|---|---|---|---|
| GET | `/dashboard/summary` | Authenticated | Return total employee and department counts |

The summary endpoint returns `total_employees` and `total_departments`. Other dashboard tiles in the UI should not be interpreted as implemented backend modules unless an API exists for them.

## 6. HR Assistant

| Method | Path | Access | Description |
|---|---|---|---|
| POST | `/chat` | Authenticated | Retrieve relevant HR text and generate an answer |

Request body:

```json
{
  "question": "How do employees request annual leave?"
}
```

The question is trimmed, required, and limited to 1,000 characters. The response includes an answer, retrieved source metadata, and the number of retrieved chunks. The frontend currently presents the answer as the conversation response.

## 7. Standard response behavior

The API uses standard HTTP status codes, including:

- `200`: successful read/action
- `201`: resource created
- `400`: invalid related data or update request
- `401`: missing/invalid authentication or incorrect credentials
- `403`: inactive account or insufficient permission
- `404`: resource not found
- `409`: uniqueness/constraint conflict
- `422`: request validation failure
- `503`: HR Assistant model/embedding service unavailable

Consult the route implementations and generated OpenAPI schema for the definitive request/response models.
