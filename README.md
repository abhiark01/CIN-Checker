# CIN Checker

### Indian Corporate Identifier Validation Platform

Validate and analyze Indian Corporate Identity Numbers (CINs) and Limited Liability Partnership Identification Numbers (LLPINs) through a structured web application.

**CIN Checker** provides batch validation, automatic identifier classification, structured information extraction and understandable validation errors.

---

## Overview

Indian corporate identifiers follow defined formats that contain information about an organization's registration and classification.

Manually checking multiple identifiers can be time-consuming and error-prone.

CIN Checker simplifies this process by allowing users to submit multiple CINs and LLPINs together and receive individual validation results with relevant explanations.

The application combines a React frontend with a Python FastAPI backend and PostgreSQL database.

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

### 6. Existing Application Features
- Single-CIN search.
- Search history.
- Dashboard statistics.
- Responsive interface.
- Batch result pagination.

---

## Application Architecture

```mermaid
flowchart TD
    A[User] --> B[React Frontend]
    B --> C[FastAPI Backend]
    C --> D[Identifier Classifier]
    D --> E[CIN Validator]
    D --> F[LLPIN Validator]
    E --> G[Batch Validator]
    F --> G
    G --> H[Structured API Response]
    H --> B
    C --> I[SQLAlchemy]
    I --> J[(PostgreSQL)]
```

The batch validation workflow processes identifiers independently and returns structured results to the frontend.

The validation endpoint does not require database writes for batch validation. Existing single-CIN search and history functionality uses the database.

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
│   │   ├── hooks/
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

- Python 3.10 or compatible version supported by the project dependencies.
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

Create your local environment file using `.env.example` as a reference.

Configure your local PostgreSQL connection using your own credentials. Do not commit the `.env` file.

Start the backend:

```powershell
python -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

Backend URL:

```text
http://127.0.0.1:8000
```

Swagger API documentation:

```text
http://127.0.0.1:8000/docs
```

### 3. Frontend Setup

Open another terminal:

```powershell
cd frontend
```

Install dependencies:

```powershell
npm install
```

Create the local frontend environment file using `.env.example` as a reference.

Configure the API base URL to point to the local backend.

Start the frontend:

```powershell
npm run dev
```

Frontend URL:

```text
http://localhost:5173
```

---

## API Usage

### Batch Identifier Validation

**Endpoint**

```http
POST /api/v1/identifiers/validate
```

**Request Body**

```json
{
  "input": "U01234MH2001PTC000123\nAAA-1234\nINVALID"
}
```

**Response Example**

```json
{
  "total_processed": 3,
  "valid_count": 2,
  "invalid_count": 1,
  "results": [
    {
      "line_number": 1,
      "original_input": "U01234MH2001PTC000123",
      "normalized_input": "U01234MH2001PTC000123",
      "identifier_type": "CIN",
      "entity_type": "Company",
      "is_valid": true,
      "errors": [],
      "details": {}
    },
    {
      "line_number": 2,
      "original_input": "AAA-1234",
      "normalized_input": "AAA-1234",
      "identifier_type": "LLPIN",
      "entity_type": "LLP",
      "is_valid": true,
      "errors": [],
      "details": {}
    },
    {
      "line_number": 3,
      "original_input": "INVALID",
      "normalized_input": "INVALID",
      "identifier_type": "Unknown",
      "entity_type": "Unknown",
      "is_valid": false,
      "errors": [],
      "details": {}
    }
  ]
}
```

*Note: This is an illustrative response structure. The exact `details` and `errors` content depends on the validation result.*

### Other API Functionality

The backend also provides endpoints for:
- Individual CIN validation.
- Application health checks.
- Search history.
- Existing application statistics.

Refer to Swagger UI for the current endpoint definitions and request schemas.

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

1. A structurally valid CIN does not confirm that a company exists or is currently registered.
2. The application does not independently verify current company status with the Ministry of Corporate Affairs (MCA).
3. Industry-code validation does not establish that the industry classification is officially assigned to the company.
4. Incorporation-year validation does not independently verify an incorporation record.
5. Registration-number validation checks the implemented format, not the official Registrar of Companies record.
6. Some uncommon company-type descriptions remain unconfirmed.
7. LLPIN validation covers the implemented common format and may not cover every historical variation.
8. Search history currently has an unauthenticated shared-access limitation.
9. Invalid inputs may be persisted through existing search-history functionality.

**Do not use the output as a substitute for official company or LLP verification.**

---

## Security and Production Considerations

Before public production deployment, the application requires:

- Authentication and authorization for persistent search history.
- User-level access controls.
- Appropriate retention and deletion policies.
- Restricted production database credentials.
- Secure environment-variable management.
- Production-specific CORS configuration.
- Protection against unauthorized access to submitted identifiers.

The bulk validation workflow is designed to operate without database persistence. Persistent search functionality should remain restricted until the required access controls are implemented.

---

## Current Development Status

| Component | Status |
|---|---|
| CIN structural validation | Implemented |
| LLPIN common-format validation | Implemented |
| Identifier classification | Implemented |
| Batch validation API | Implemented |
| Detailed validation responses | Implemented |
| React batch checker | Implemented |
| Search history | Existing functionality |
| Dashboard statistics | Existing functionality |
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