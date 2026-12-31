# CIN Checker

### Indian Corporate Identifier Validation Platform

Validate and analyze Indian Corporate Identity Numbers (CINs) and Limited Liability Partnership Identification Numbers (LLPINs) through a structured web application.

**CIN Checker** provides batch validation, automatic identifier classification, structured information extraction and understandable validation errors.

---

## Overview

Indian corporate identifiers follow defined formats that contain information about an organization's registration and classification.

Manually checking multiple identifiers can be time-consuming and error-prone.

CIN Checker simplifies this process by allowing users to submit multiple CINs and LLPINs together and receive individual validation results with relevant explanations.

The React frontend sends identifiers to a Python FastAPI backend. The public demo processes both single and bulk checks without saving valid or invalid submissions to search history.

**A valid result means the identifier passed the structural checks.** CIN Checker does not query the Ministry of Corporate Affairs (MCA) or confirm registration or active status for any company or LLP.

## Key Features

### 1. Batch Identifier Validation
- Submit multiple CINs and LLPINs in a single request.
- Process identifiers provided on separate lines.
- Preserve the order of submitted identifiers.
- Handle duplicate entries independently.
- Ignore empty lines.
- Display individual validation results.

### 2. Automatic Identifier Classification
Automatically identifies submitted values as:
- Corporate Identity Number (CIN)
- Limited Liability Partnership Identification Number (LLPIN)
- Unknown identifier

### 3. CIN Validation and Information Extraction

Validates the structural components of a CIN and extracts available information:

| Component | Description |
|---|---|
| Listing status | Listed or Unlisted |
| Industry code | Five-digit industry classification code |
| State code | State or jurisdiction identifier |
| Incorporation year | Four-digit year |
| Company type | Encoded company classification |
| Registration number | Six-digit registration component |

### 4. LLPIN Validation
- Recognizes the implemented common LLPIN format.
- Checks the expected character positions.
- Identifies malformed characters.
- Provides understandable validation errors.

### 5. Detailed Results
- Valid and invalid status.
- Identifier classification.
- Extracted CIN information.
- Component-level validation errors.
- Expandable result details.

### 6. Public Demo Features
- Quick CIN search on the Overview page without saving the search.
- Identifier lengths and the batch limit on the dashboard.
- A privacy notice on the History page (`/history`). To revisit a result after leaving the page, validate the identifier again.
- Responsive interface.
- Batch result pagination.

---

## Application Architecture

```mermaid
flowchart TD
    A[User] --> B[React Frontend]
    B --> C[FastAPI Backend]
    C -->|Bulk| D[Identifier Classifier]
    C -->|Single CIN| E[CIN Validator]
    D --> E
    D --> F[LLPIN Validator]
    E --> H[Structured API Response]
    F --> H
    H --> B
    C -->|Health check| I[SQLAlchemy]
    I --> J[(PostgreSQL)]
```

Both validation workflows are stateless. They process inputs in memory without reading from or writing to PostgreSQL. The API still requires `DATABASE_URL` at startup, and the health check connects to PostgreSQL.

| API endpoint | Public demo behavior |
|---|---|
| `POST /api/v1/cin/validate` | Returns the validation result with `id: null`. The `searched_at` timestamp records when validation ran. |
| `POST /api/v1/identifiers/validate` | Returns ordered CIN and LLPIN results and counts for the current request only. |
| `GET /api/v1/health` | Checks PostgreSQL connectivity. |
| `GET /api/v1/cin/history` | Removed. Returns HTTP 404. |
| `GET /api/v1/cin/statistics` | Removed. Returns HTTP 404. |

---

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, TypeScript |
| Build Tool | Vite |
| Styling | Tailwind CSS |
| Routing | React Router |
| HTTP Client | Axios |
| Backend | Python, FastAPI |
| Validation | Pydantic v2 |
| ORM | SQLAlchemy 2.x |
| Database | PostgreSQL |
| Database Driver | Psycopg 3 |
| Migrations | Alembic |
| API Documentation | Swagger UI |

---

## Project Structure

```text
CIN-Checker/
│
├── backend/
│   ├── alembic/
│   │   ├── versions/
│   │   └── env.py
│   │
│   ├── app/
│   │   ├── api/
│   │   │   └── v1/
│   │   │       └── endpoints/
│   │   │           ├── cin.py
│   │   │           ├── health.py
│   │   │           └── identifiers.py
│   │   │
│   │   ├── core/
│   │   │   └── config.py
│   │   │
│   │   ├── db/
│   │   ├── models/
│   │   ├── schemas/
│   │   └── services/
│   │       ├── batch_validator.py
│   │       ├── cin_validator.py
│   │       ├── identifier_classifier.py
│   │       └── llpin_validator.py
│   │
│   ├── tests/
│   ├── .env.example
│   ├── requirements.txt
│   └── local-db.ps1
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── cin/
│   │   │   └── layout/
│   │   │
│   │   ├── pages/
│   │   ├── services/
│   │   ├── types/
│   │   ├── App.tsx
│   │   └── main.tsx
│   │
│   ├── .env.example
│   ├── package.json
│   └── vite.config.ts
│
├── .gitignore
└── README.md
```

---

## Getting Started

### Prerequisites

Install the following:

- Python 3.11 or later.
- Node.js and npm.
- PostgreSQL.
- Git.

### 1. Clone the Repository

```bash
git clone https://github.com/abhiark01/CIN-Checker.git
cd CIN-Checker
```

### 2. Backend Setup

Navigate to the backend directory:

```powershell
cd backend
```

Create a virtual environment:

```powershell
python -m venv .venv
```

Activate it:

```powershell
.\.venv\Scripts\Activate.ps1
```

Install dependencies:

```powershell
pip install -r requirements.txt
```

Use `backend/.env.example` as a reference to create `backend/.env`. Set `DATABASE_URL` to your local PostgreSQL connection string before starting FastAPI, even if you only plan to validate identifiers. Keep the file private. PostgreSQL must be reachable for the health check to pass.

Start the backend:

```powershell
python -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

Open [Swagger UI](http://127.0.0.1:8000/docs) to inspect the available routes or [check database connectivity](http://127.0.0.1:8000/api/v1/health).

### 3. Frontend Setup

Open another terminal in the repository root.

```powershell
cd frontend
```

Install dependencies:

```powershell
npm install
```

Create the local frontend environment file using `.env.example` as a reference.

The default `VITE_API_BASE_URL` is `http://localhost:8000/api/v1`.

Start the frontend:

```powershell
npm run dev
```

Open [Bulk Checker](http://localhost:5173/checker) or [Overview](http://localhost:5173/overview) for a single CIN.

---

## Understanding CIN Structure

A Corporate Identity Number consists of 21 characters.

Example:

```text
U01234MH2001PTC000123
```

| Position | Length | Meaning | Example |
|---|---:|---|---|
| 1 | 1 | Listing status | U |
| 2–6 | 5 | Industry code | 01234 |
| 7–8 | 2 | State code | MH |
| 9–12 | 4 | Incorporation year | 2001 |
| 13–15 | 3 | Company type | PTC |
| 16–21 | 6 | Registration number | 000123 |

The validator checks the structure and supported reference codes and extracts the corresponding components.

---

## Validation Limitations

CIN Checker performs structural and reference-based validation. It is not an official government registration verification service.

Important limitations:

1. A structurally valid CIN or LLPIN does not establish that the MCA has registered the entity or that it is active.
2. The CIN listing marker describes the supplied identifier. It cannot confirm current listing status.
3. Industry-code validation does not establish that the industry classification is officially assigned to the company.
4. Incorporation-year validation does not independently verify an incorporation record.
5. Registration-number validation checks the implemented format, not the official Registrar of Companies record.
6. Some uncommon company-type descriptions remain unconfirmed.
7. LLPIN validation covers the implemented common format and may not cover every historical variation.

**Do not use the output as a substitute for official company or LLP verification.**

---

## Security and Production Considerations

The public demo no longer saves searches or exposes saved records through the API. Removing the history and statistics routes does not delete records stored by earlier versions.

Before production deployment, review the following safeguards.

- Authentication, authorization and per-user access controls before reintroducing saved searches.
- Retention and deletion policies for any existing records.
- Restricted production database credentials.
- Secure environment-variable management.
- Production-specific CORS configuration.
- Application and proxy logging settings to keep submitted identifiers out of logs.

---

## Current Development Status

| Component | Status |
|---|---|
| CIN structural validation | Implemented |
| LLPIN common-format validation | Implemented |
| Identifier classification | Implemented |
| Single-CIN and batch validation APIs | Stateless |
| Detailed validation responses | Implemented |
| React batch checker | Implemented |
| History page | Privacy notice only |
| Public history and statistics APIs | Removed (HTTP 404) |
| PostgreSQL connectivity check | Available through `/api/v1/health` |
| MCA integration | Not implemented |
| Production security controls | Pending |
| Public deployment | Pending |

---

## Project Repository

**GitHub:** [abhiark01/CIN-Checker](https://github.com/abhiark01/CIN-Checker)

---

## Disclaimer

CIN Checker is a software project for structured Indian corporate identifier validation and information extraction.

It is not affiliated with or endorsed by the Ministry of Corporate Affairs or any government authority.

Always consult official records for authoritative company and LLP information.
