# CIN Checker

Check the format of Indian Corporate Identification Numbers (CINs) and Limited Liability Partnership Identification Numbers (LLPINs). Paste a mixed list, review each line and expand CIN results to see the information encoded in the identifier.

**Format validation only.** The application does not query the Ministry of Corporate Affairs (MCA). A matching format cannot establish that an entity is registered, active or currently listed.

> [!WARNING]
> **Single-CIN search history is shared and unauthenticated.** Anyone who can reach the history endpoint can read other visitors’ saved searches, including invalid entries. Use a trusted local environment and avoid entering confidential information. Bulk checks do not write to search history.

## Using the checker

1. Open **Bulk Checker** at `/checker`, the default page. Paste one identifier per line and select **Validate All**. A request can contain up to 1,000 non-empty lines and a maximum JSON body of 128 KiB.
2. Review the totals for processed, valid and invalid formats. The backend classifies each entry as a CIN, LLPIN or unknown. A malformed entry can still be recognized as a candidate so the checker can explain the specific error.
3. Review results in input order, 50 per page. Blank lines are skipped, original line numbers are retained and duplicates are processed separately. An invalid entry does not prevent the other lines from being checked.
4. Expand a row to see decoded fields and, when it differs, the normalized identifier. The checker removes whitespace within each line and uppercases ASCII letters before validation. Error positions refer to the normalized value.

**Overview** (`/overview`) offers a single-CIN quick search, the five latest saved searches and database-wide counts. **Search History** (`/history`) shows saved results newest first, with timestamps in local time. **About** (`/about`) explains the identifier structure and limitations.

## What the results mean

| CIN positions | Field | Check performed |
|---|---|---|
| 1 | Listing status | `L` for listed or `U` for unlisted, as encoded |
| 2–6 | Industry code | Five digits, with leading zeros preserved |
| 7–8 | State or registration jurisdiction | Two letters checked against the supported codes |
| 9–12 | Incorporation year | Four digits from 1850 through the current calendar year in India |
| 13–15 | Company type or ownership category | Three letters checked against the supported codes |
| 16–21 | Registration number | Six digits, with leading zeros preserved |

The [CIN validator](backend/app/services/cin_validator.py) applies a 21-character structure, local code lists and a year plausibility range. These rules may miss uncommon or historical identifiers. Notes flag historical mappings and uncertain descriptions. The checker does not independently verify the National Industrial Classification (NIC) assignment, actual incorporation date, ownership or Registrar of Companies (ROC) records. See the [CIN field layout reference](https://www.ujjivansfb.bank.in/banking-blogs/banking-services/cin-number-format-decode-example).

The [LLPIN validator](backend/app/services/llpin_validator.py) supports the common `AAA-1234` format of three letters, an ASCII hyphen and four digits. Coverage of every historical format is unconfirmed. Listing status, state, incorporation year, company type and industry code appear as **Not encoded**.

## Privacy and deployment

- **Bulk Checker** sends the list to the API for processing. Results are held in page memory and cleared when you leave or reload the page. They do not contribute to saved history or statistics.
- **Quick CIN search** saves each accepted request to PostgreSQL, including duplicates and values that fail format validation. The saved record includes the normalized input, validation result, available components and timestamp. There is no per-user isolation or automatic expiry.
- **Before public deployment**, implement authentication, enforce authorization on the server, isolate users’ records and establish retention and deletion policies. Review whether invalid input should be stored. Configure HTTPS, rate limits, backups and logging that excludes submitted identifiers. Use a restricted runtime database role separate from the migration owner.

## Technology and architecture

- **Frontend** — React, TypeScript, Vite, Tailwind CSS, React Router, Axios and Lucide React.
- **Backend** — Python, FastAPI, Pydantic v2 and Uvicorn. Python services classify identifiers and apply the validation rules.
- **Storage** — PostgreSQL, SQLAlchemy 2 and Psycopg 3, with Alembic migrations. The batch service does not access PostgreSQL, but the application requires database configuration at startup. The health check, single-CIN search, history and statistics require a running database.

```text
CIN-Checker/
  backend/
    app/
      api/v1/endpoints/    health.py, cin.py, identifiers.py
      core/                config.py
      db/                  base.py, session.py
      models/              search_history.py
      schemas/             cin.py, identifiers.py
      services/            cin_validator.py, llpin_validator.py,
                           identifier_classifier.py, batch_validator.py
      main.py
    alembic/versions/
    tests/
    alembic.ini, requirements.txt, local-db.ps1, .env.example
  frontend/
    src/
      components/cin/
      components/layout/
      hooks/, pages/, services/, types/
      App.tsx, main.tsx, index.css, skyline.svg
    package.json, package-lock.json, tsconfig.json, vite.config.ts, index.html, .env.example
  .gitignore
  README.md
```

## Local setup on Windows

Install Python 3.11+ with the Python launcher (commands use 3.12), Node.js 22.12+ or 24 LTS with npm, and PostgreSQL with command-line tools (commands use 18). Open PowerShell in the project root. Choose one database option.

### Option A — isolated local development server

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\backend\local-db.ps1
```

This creates a password-protected cluster at `%LOCALAPPDATA%\CINChecker\pg18`, listening on 127.0.0.1 port 55439. It generates a development-only cluster owner password, writes backend/.env and creates cin_checker. Keep .env private and outside shared backups. The owner is a cluster superuser. Use this option only for local development. Specify a different PostgreSQL binaries directory with `-Bin` if needed. Run the same command to start it again after a reboot. It does not reset the database.

To stop that server after shutting down the API, run

```powershell
& "C:\Program Files\PostgreSQL\18\bin\pg_ctl.exe" stop -D "$env:LOCALAPPDATA\CINChecker\pg18" -m fast
```

### Option B — your existing PostgreSQL server

For a new database on the default port, enter psql with an administrator account.

```powershell
& "C:\Program Files\PostgreSQL\18\bin\psql.exe" -U postgres -d postgres
```

```sql
CREATE ROLE cin_app LOGIN;
\password cin_app
CREATE DATABASE cin_checker OWNER cin_app;
\q
```

```powershell
if (!(Test-Path backend\.env)) { Copy-Item backend\.env.example backend\.env }
notepad.exe backend\.env
```

### Environment configuration

Option A generates `backend/.env` for you. For Option B, replace the placeholders below in your private `backend/.env` with the role, password, host, port and database you configured. Percent-encode special characters in the password.

```dotenv
DATABASE_URL=postgresql+psycopg://<DB_USER>:<URL_ENCODED_PASSWORD>@<DB_HOST>:<DB_PORT>/<DB_NAME>
FRONTEND_ORIGINS=http://localhost:5173,http://127.0.0.1:5173
```

`FRONTEND_ORIGINS` accepts comma-separated origins without spaces. Process environment variables override the backend file. Confirm the target database before applying migrations.

The frontend reads the public API address from `frontend/.env`. The local default is shown below.

```dotenv
VITE_API_BASE_URL=http://localhost:8000/api/v1
```

Restart Vite after changing the address. Treat all `VITE_` variables as public. Keep secrets out of frontend variables and example files. Commit only the [backend template](backend/.env.example) and [frontend template](frontend/.env.example), never the local `.env` files.

### Backend — terminal 1

```powershell
Set-Location backend
py -3.12 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m alembic upgrade head
.\.venv\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```

### Frontend — terminal 2, from the project root

```powershell
Set-Location frontend
if (!(Test-Path .env)) { Copy-Item .env.example .env }
npm.cmd ci
npm.cmd run dev
```

Open [Bulk Checker](http://localhost:5173/checker) or [Overview](http://localhost:5173/overview). For subsequent starts, ensure PostgreSQL is running and repeat the Uvicorn and Vite commands in their respective directories. Reinstall dependencies when they change and apply any new migrations. Ctrl+C stops each foreground server.

## API

Use [Swagger UI](http://localhost:8000/docs) to inspect schemas and try requests, or [OpenAPI JSON](http://localhost:8000/openapi.json).

| Method | Path | Response |
|---|---|---|
| GET | /api/v1/health | API and database connectivity |
| POST | /api/v1/identifiers/validate | Ordered batch results and counts, without saving searches |
| POST | /api/v1/cin/validate | Saved search, message and nullable extracted_components |
| GET | /api/v1/cin/history?page=1&page_size=10 | items, page, page_size (1–100), total |
| GET | /api/v1/cin/statistics | total, valid, invalid |

### Batch request

Send a JSON object with a single `input` string to `POST /api/v1/identifiers/validate`. The following format examples include a malformed third entry.

```json
{
  "input": "U01234MH2001PTC000123\nAAA-1234\nAAA-12X4"
}
```

The response contains `total_processed`, `valid_count`, `invalid_count` and `results`. Each result includes the line number, original and normalized input, candidate identifier and entity types, `is_valid`, `errors` and available `details`. The third line has a letter where the LLPIN requires a digit at position 7.

Individual format errors are returned with HTTP 200. An empty list, invalid request schema or more than 1,000 non-empty lines returns HTTP 422. A JSON body over 128 KiB returns HTTP 413.

### Single-CIN request

The following PowerShell example checks database connectivity and **saves a search to shared history**.

```powershell
Invoke-RestMethod http://localhost:8000/api/v1/health
$cin = Read-Host "CIN to check and save"
Invoke-RestMethod http://localhost:8000/api/v1/cin/validate -Method Post -ContentType application/json -Body (@{cin=$cin} | ConvertTo-Json)
```

Requests exceeding 128 raw characters or containing blank, non-ASCII or non-printable values after whitespace removal receive HTTP 422 and are not stored. Accepted requests return HTTP 200 with `INVALID_FORMAT` or `FORMAT_VALID_UNVERIFIED` when saved successfully. Database failures return HTTP 503.

## Checks

From backend with the virtual environment installed and the development database running, use

```powershell
.\.venv\Scripts\python.exe -m unittest discover -s tests
.\.venv\Scripts\python.exe -m alembic check
.\.venv\Scripts\python.exe -m tests.integration
```

Integration tests require CREATE SCHEMA permission and a free port 18001. They migrate and remove their own randomly named test schema. Use a development database only. From frontend, run `npm.cmd run build` to type-check and generate dist.
