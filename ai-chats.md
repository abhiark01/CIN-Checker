# AI usage in CIN-Checker

**FileSure hiring assessment · Supplementary submission**

This document summarizes how I used AI coding assistance, the decisions I made and the evidence behind those decisions. It is **not an original AI chat transcript**. If FileSure requires exact prompts, responses or a chronological record, I need to supply the original conversations or exports separately. I have not reconstructed missing exchanges.

## 1. The problem I wanted to solve

An accountant, lawyer or business owner may have a spreadsheet containing both Indian Corporate Identification Numbers (CINs) and Limited Liability Partnership Identification Numbers (LLPINs). When a value fails a check, the user needs to find the source row, understand the error and know which details can be read from the identifier.

My objective was to let users paste one identifier per line, review a mixed batch in its original order and inspect individual results. A separate Quick CIN search supports a single company identifier.

**A valid result means the input passed the implemented format checks.** The application does not query the Ministry of Corporate Affairs (MCA) or establish registration, active status, current ownership or current listing.

| Layer | Technologies |
| --- | --- |
| Browser interface | React, TypeScript, Vite, Tailwind CSS |
| API and validation | Python, FastAPI, Pydantic |
| Database access and storage | SQLAlchemy, PostgreSQL |
| Interactive API documentation | FastAPI Swagger UI |

## 2. Why I used AI and how I directed the work

I used AI to trace behavior across the interface, API and database, compare the implementation with the assessment, and make targeted changes. A decision that looks local to one screen can also affect a response model, a database write and other screens that consume the same data.

I split the work into separate requests for the assessment audit, backend batch validation, frontend bulk checking, reference-data review, corrections and public-demo privacy. For the initial audit, I asked for findings and a prioritized plan before implementation. For the privacy update, I specified exactly what should change and what should remain intact.

The clearest example of my role was the decision to stop saving public searches. I chose the privacy requirement, the routes to disable and the features to preserve. The assistant traced the dependencies and implemented the changes. I distinguish that directly documented work from earlier phases where the available material establishes the requested scope and the resulting code, but does not establish authorship of every implementation detail.

## 3. Backend architecture and implementation

I asked AI to examine the route handlers, request and response schemas, validation services and persistence layer together. That separation helped identify where a change belonged.

| Responsibility | How the application handles it |
| --- | --- |
| Request handling | FastAPI routes accept single or batch requests. Pydantic checks the request shape and input constraints. |
| Batch processing | The batch service skips blank lines, preserves original line numbers and processes duplicates independently. |
| Validation | A classifier selects a candidate format. Dedicated services check CIN and LLPIN rules. Both CIN workflows use the same parser. |
| Persistence | The original single-CIN route wrote search records through SQLAlchemy. The local public-demo revision removes that write. The health endpoint still checks PostgreSQL connectivity. |

I wanted a malformed identifier to produce useful feedback without discarding the rest of a list. The API distinguishes an invalid **request** from an invalid **entry**. An empty batch receives HTTP 422. A well-formed request containing a malformed identifier can receive HTTP 200 with a line-specific error. The batch endpoint also limits requests to 1,000 non-empty lines and a 128 KiB JSON body.

## 4. Validation logic and reference data

I asked for a separate accuracy review of the CIN and LLPIN rules, followed by corrections and clearer explanations of uncertain mappings. The key distinction was between recognizing a candidate, checking its structure and establishing facts about a real entity.

### CIN

The parser checks 21 characters and separates six fields. For the illustrative value `U01234MH2001PTC000123`, the components are `U | 01234 | MH | 2001 | PTC | 000123`.

- The listing marker and local lookup tables give the labels Unlisted, Maharashtra and Private Limited.
- The industry and registration components remain strings so their leading zeros survive.
- The year check uses 1850 through the current year in India as an application plausibility range. It cannot establish an incorporation date.
- Some codes need qualification. For example, the application accepts `CTC` for compatibility and flags its meaning as unconfirmed. I would need authoritative evidence before presenting a definitive description.

### LLPIN

The supported common pattern is `AAA-1234`. It contains three ASCII letters, a hyphen and four digits. Historical variants may differ. I explicitly required **Not encoded** for listing status, state, incorporation year, company type and industry code because those attributes cannot be derived from this pattern.

For example, `AAA-12X4` has enough structure to be classified as an LLPIN candidate. The validator can then identify the letter at position seven where a digit is required. This is a worked example from the rules, not a reported test run.

## 5. Frontend assistance

I directed the frontend work around the user's review process. The bulk checker accepts multiline input, displays totals and presents expandable results in pages of 50. Original line numbers let users locate the source entry even when blank lines are skipped. Error positions refer to the normalized identifier after whitespace removal and ASCII uppercasing.

For the public demo, I asked the assistant to preserve the existing design and Quick CIN search. It reused the dashboard cards for identifier lengths and the batch limit, replaced recent searches with guidance, and retained the History route as a privacy notice. It also removed obsolete API calls and corrected text in the sidebar and About page that still implied history was available.

## 6. How I reviewed suggestions and controlled scope

I used explicit constraints and requested file-level reports so I could compare the changes with my requirements. I asked the assistant to identify remaining dependencies, distinguish source inspection from execution and provide manual verification steps. Three decisions illustrate how I evaluated the work.

| Issue | My direction | Implementation and review point |
| --- | --- | --- |
| Shared history exposed other visitors' submissions, including invalid values | Stop new writes and disable public history and statistics while preserving existing data. | The assistant removed the database session from single validation and unregistered both read routes. Hiding the history screen alone would have left the API accessible. |
| The existing `Search` response required a numeric record ID | Keep the response fields and avoid fabricated IDs. | The assistant made `id` nullable in Pydantic and TypeScript and used the actual UTC validation time for `searched_at`. Consumers that assume an integer ID need review. |
| Removing history could disrupt unrelated features | Preserve batch validation, validation mappings, health checks, styling and database schema. | The assistant removed history-specific callers and unused components. It left the database connectivity check in place and updated the related integration assertions without executing them. |

I also separated review, staging, committing and publishing into distinct authorizations. For the public-demo change I prohibited tests, builds, migrations, dependency changes and edits to environment files. Those constraints limited the scope of the work and the conclusions I could draw from it.

## 7. Evidence, limitations and independent verification

The available record documents a published README and a later **local, uncommitted public-demo update**. The README describes the earlier shared-history behavior. I cannot assume that a GitHub reviewer or a deployed instance sees the later changes. The exact submission revision matters.

The assistant reviewed the source and Git diff for the privacy update. No tests, builds or migrations were run for that update. Before describing the behavior as verified, I would independently check the following in an isolated development environment.

1. Compare the search table's row count before and after valid and invalid single-CIN submissions. Inspect both responses for a null ID and a real timestamp.
2. Request the history and statistics endpoints directly and confirm HTTP 404. Inspect browser network traffic for obsolete calls.
3. Submit a mixed batch with blank lines, duplicates and malformed entries. Compare the line numbers, explanations and decoded fields with the inputs.
4. Check the health endpoint separately. Database configuration is still required at startup, and the health check still needs a reachable PostgreSQL server.

I apply the same review standard to documentation. The supplied README lists Python 3.10, while the backend imports `StrEnum`, which requires Python 3.11 or later. This illustrates why I need to compare setup instructions with the actual source even when the instructions look complete.

## 8. What I learned and what I own

I learned to specify what a result means before asking for implementation. A recognized candidate can fail validation, a valid format can belong to an unverified entity, and a successful HTTP response can contain individual errors. Those distinctions affect both the API contract and what users see.

I also learned to follow sensitive input through the entire request lifecycle. Removing a history panel would not prevent database writes or direct reads. Removing a write does not erase older records or establish what an external logging system retains.

I am responsible for explaining the request flow, defending the validation rules and their limits, reviewing AI-generated changes and identifying what remains unverified. I also own the decision about which revision to submit and the obligation to provide original conversation evidence separately if requested.
