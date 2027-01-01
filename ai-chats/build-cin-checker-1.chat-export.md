# Build CIN Checker (1)

**User:** Anonymous  
**Created:** 12/31/2026 17:26:47  
**Updated:** 1/1/2027 0:27:15  
**Exported:** 1/1/2027 12:09:22  
**Link:** [https://chatgpt.com/c/6b3642fe-80c4-83ec-900c-743132fff8e3](https://chatgpt.com/c/6b3642fe-80c4-83ec-900c-743132fff8e3)  

## Response:
12/31/2026, 5:26:28 PM · gpt-6-mini

Great\! That clarifies something important.

Your original backend is already running on **port 8000**, which is why Swagger works there.

You also started another backend instance on port 8001.

### Your current setup

| Component | Port | Status |
|--------|--------|--------|
| React frontend | 5173 | (Working) |
| FastAPI backend | 8000 | (Working) |
| Second FastAPI instance | 8001 | (Extra instance) |
| PostgreSQL | 55439 | Existing configuration |

### What should you do?

1. Keep using port 8000.
2. Stop the extra backend on port 8001 by pressing `CTRL + C` in that terminal.
3. Keep your frontend API configuration pointing to\:

```env
VITE_API_BASE_URL=http://localhost:8000/api/v1
```

4\. Don't change your PostgreSQL configuration.

### Now let's test the actual application.

Open these\:

- [CIN Checker](http://localhost:5173/?utm_source=chatgpt.com)
- [API documentation](http://localhost:8000/docs?utm_source=chatgpt.com)

**Next task\:** Go to the CIN Checker page, enter a CIN and click Validate.

Tell me what result appears. We'll test the validation engine before moving to company verification.

## Prompt:
12/31/2026, 5:26:50 PM

So I want correct port

## Response:
12/31/2026, 5:27:03 PM · gpt-6-mini

Let's standardize CIN Checker to use **port 8000 for the backend** and **5173 for the frontend**\.

Since `http://127.0.0.1:8000/docs` is already working, **port 8000 is your correct backend port**\. You don't need to change it to 8001.

### 1\. Stop the extra backend

In the terminal running port 8001, press\:

```powershell
CTRL + C
```

Keep the existing port 8000 backend running.

### 2\. Confirm the frontend API URL

Open\:

`C:\Users\fiyre\OneDrive\Dokumen\CIN-Checker\frontend\.env`

Set the API URL to\:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000/api/v1
```

Only change this if your frontend actually uses `VITE_API_BASE_URL`\. If the variable is different, check `frontend/src/services/api.ts` first.

### 3\. Confirm the final URLs

**Frontend** 5173

[localhost](http://localhost:5173/?utm_source=chatgpt.com)

---

**Backend** 8000

[127.0.0.1](http://127.0.0.1:8000/?utm_source=chatgpt.com)

---

**Swagger API docs** 8000

[127.0.0.1](http://127.0.0.1:8000/docs?utm_source=chatgpt.com)

**One question\:** Does the frontend currently validate a CIN successfully, or does it show an API/network error?

## Response:
12/31/2026, 5:31:11 PM · gpt-6-mini

Found the issue. **Port 8000 is already occupied by a running backend process.** That's why starting another Uvicorn instance on the same port produces the error.

Your output shows\:

- Port: `8000`
- Status: `LISTENING`
- PID: `23600`

### Step 1: Identify the running process

Run this in PowerShell\:

```powershell
Get-Process -Id 23600
```

Also check its command line\:

```powershell
Get-CimInstance Win32_Process -Filter "ProcessId = 23600" |
Select-Object ProcessId, Name, CommandLine
```

### Step 2: What we want

If PID `23600` is your existing CIN Checker Uvicorn server, that's good news. **Keep it running.** You don't need to start another backend.

Your correct setup is\:

| Service | Port |
|--------|--------|
| CIN Checker frontend | 5173 |
| CIN Checker backend | 8000 |
| PostgreSQL | 55439 |

### Step 3: Verify the backend

Open\:

[127.0.0.1](http://127.0.0.1:8000/docs?utm_source=chatgpt.com)

Send me the output of Step 1 so we can confirm that PID `23600` belongs to CIN Checker.

## Prompt:
12/31/2026, 5:31:56 PM

I need to run

## Response:
12/31/2026, 5:32:09 PM · gpt-6-mini

Understood. You want to start CIN Checker yourself on port **8000**, not rely on an already-running instance.

Let's stop the existing backend and restart it cleanly.

### Step 1: Identify the existing process

Run\:

```powershell
Get-CimInstance Win32_Process -Filter "ProcessId = 23600" |
Select-Object ProcessId, Name, CommandLine
```

If it shows `python.exe` running Uvicorn for CIN Checker, continue.

### Step 2: Stop the existing backend

```powershell
Stop-Process -Id 23600 -Force
```

### Step 3: Start CIN Checker backend on port 8000

```powershell
cd C:\Users\fiyre\OneDrive\Dokumen\CIN-Checker\backend

.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

### Step 4: Verify

Open\:

[127.0.0.1](http://127.0.0.1:8000/docs?utm_source=chatgpt.com)

(Expected) FastAPI Swagger documentation should appear.

**Important\:** Only stop PID `23600` after confirming it belongs to CIN Checker. Don't stop PostgreSQL or unrelated processes.

Keep this backend terminal open while using your application.

## Prompt:
12/31/2026, 5:33:18 PM

Got it and it's running

## Response:
12/31/2026, 5:33:32 PM · gpt-6-mini

Excellent\! Your CIN Checker backend is now running on **port 8000**\.

Your development setup should be\:

- **Frontend\:** [localhost](http://localhost:5173/?utm_source=chatgpt.com)
- **Backend\:** [127.0.0.1](http://127.0.0.1:8000/?utm_source=chatgpt.com)
- **API documentation\:** [127.0.0.1](http://127.0.0.1:8000/docs?utm_source=chatgpt.com)
- **PostgreSQL\:** port `55439`

Keep both frontend and backend terminals running.

Next, open CIN Checker, enter a sample CIN, and test validation. We'll verify that the frontend and backend communicate correctly before moving forward.

## Prompt:
12/31/2026, 5:33:53 PM

Next

## Response:
12/31/2026, 5:33:58 PM · gpt-6-mini

Now let's test the complete CIN Checker application, starting with CIN validation.

### Step 1: Open the application

Go to\:

[Open CIN Checker](http://localhost:5173/?utm_source=chatgpt.com)

### Step 2: Test a sample CIN

Enter this sample CIN\:

```text
U72900KA2020PTC123456
```

(Synthetic test CIN) This is for testing the 21-character format only, not a claim that this is a registered company.

Click **Validate**\.

### Step 3: Check the result

The application should attempt to extract these six components\:

| Component | Expected value |
|--------|--------|
| Listing status | U |
| Industry code | 72900 |
| State code | KA |
| Incorporation year | 2020 |
| Company type | PTC |
| Registration number | 123456 |

### Step 4: Tell me what happened

Did the application\:

1. Accept the CIN and display its components?
2. Reject it with a validation error?
3. Show an API or network error?

We'll use the result to decide the next fix.

## Prompt:
12/31/2026, 5:36:40 PM

Everything is working fine Next

## Response:
12/31/2026, 5:36:47 PM · gpt-6-mini

> **Searched 2 websites**
>
> 
>
> Worked for 8s

Great\! Your **CIN Checker is now running successfully**, and the basic validation workflow is working.

Let's move to the next development phase. Rather than adding random features, we'll make the application more reliable and useful for real-world company verification.

## Development roadmap

1. **Phase 1 - Basic application testing**
   
   (Completed)
   
   Frontend, backend, database connection, CIN validation, component extraction and search history.
2. **Phase 2 - Validation accuracy**
   
   Verify CIN structure, state codes, company classifications and other rules against authoritative MCA documentation.
3. **Phase 3 - Actual company verification**
   
   Investigate legitimate MCA data access and determine whether company existence and registration status can be checked.
4. **Phase 4 - Enhanced results**
   
   Company details, registration status, incorporation date and available company information.
5. **Phase 5 - Final-year project readiness**
   
   Error handling, security, testing, documentation and deployment.

### Phase 2 - Let's audit the validation engine first

The MCA provides official services for\:

- Searching company master data using CIN or company name.
- Viewing company registration details.
- Finding a CIN using registration number or company name. \[[MCA21 Application](https://www.mca.gov.in/MCA21/dca/WebHelp/Help_MCA21_English.pdf?utm_source=chatgpt.com#page=24); [मास्टर डेटा सेवाएँ](https://www.mca.gov.in/content/mca/global/hi/mca/master-data/MDS.html?utm_source=chatgpt.com); [Find CIN](https://mca.gov.in/content/mca/global/en/mca/fo-llp-services/findCinFinalSingleCom.html?utm_source=chatgpt.com)\]

Official portal: [MCA – Company Master Data](https://www.mca.gov.in/content/mca/global/en/mca/master-data/MDS.html?utm_source=chatgpt.com)\.

One important limitation: the official Find CIN page currently presents a CAPTCHA. We should not build an automated CAPTCHA bypass or assume an unrestricted public API exists. \[[Find CIN](https://mca.gov.in/content/mca/global/en/mca/fo-llp-services/findCinFinalSingleCom.html?utm_source=chatgpt.com); [V3 Website](https://mca.gov.in/content/mca/global/en/help-faq/faqs/mca-website.html?utm_source=chatgpt.com)\]

### Your next task in Codex

Before changing anything, let's inspect the existing validator.

Give Codex this instruction\:

**standard: **

Inspect the existing CIN Checker backend validation implementation.

I want a detailed audit of the current CIN validation logic.

Please:
1. Identify the exact files responsible for CIN validation.
2. Explain the 21-character CIN structure and how each position is validated.
3. Identify the state-code and company-type validation lists.
4. Identify the incorporation-year validation rules.
5. Check whether invalid characters, whitespace, lowercase input and incorrect lengths are handled correctly.
6. Identify any assumptions that are not verified against official MCA documentation.
7. Check the existing unit tests and identify missing test cases.

Important constraints:
- Do not modify any files.
- Do not change the UI or database.
- Do not run migrations.
- Do not run tests.
- Do not invent MCA APIs or company records.

Return a report with filenames, relevant functions and recommendations.

**Send me Codex's audit report.** We'll review the actual implementation before making changes. This avoids breaking the working application.

## Prompt:
12/31/2026, 5:38:14 PM

First I will clear you this is not an final year project this is the project given by company as assessment for hiring

## Response:
12/31/2026, 5:38:27 PM · gpt-6-mini

Understood. That changes how we should approach CIN Checker.

**CIN Checker is a company-assigned hiring assessment**, not a final-year project.

Our priority should be to demonstrate that you can build software that meets professional engineering expectations and the company's requirements.

### What we should prioritize

1. **Assessment requirements\:** Understand exactly what the company expects.
2. **Correctness\:** Ensure CIN validation follows reliable, documented rules.
3. **Functionality\:** Implement only features that serve the assessment requirements.
4. **Code quality\:** Clean architecture, maintainable code, proper error handling.
5. **Testing\:** Meaningful unit and API tests.
6. **Professional delivery\:** README, setup instructions, Git commits and a working demonstration.

### One important question

**Did the company provide a specific problem statement or assessment document for CIN Checker?**

If yes, share it here.

I want us to use that document as the source of truth. We shouldn't unnecessarily expand the application or build features the company never requested.

## Prompt:
12/31/2026, 5:39:13 PM

## The task: build a CIN checker

Every Indian company has a 21-character Corporate Identity Number (CIN), for example L17110MH1973PLC019786. Every LLP has an LLPIN, for example AAA-1234. Build a web page where someone pastes a list of CINs and LLPINs, one per line, and gets back what each one means:

- Valid or not (and if not, exactly what is wrong)
- Company or LLP
- Listed or unlisted
- State
- Year of incorporation
- Company type (public, private, one-person company, government company, …)

Research the CIN format yourself. Then put the page online on any free host (GitHub Pages, Vercel, Netlify, …).

**How we assess the project.** AI steering 35 points, system architecture 20, functionality 20, presentation 15 and design 10. We use automated checks and AI to assess submissions and rank qualified projects for interview slots. Design it as if it were going live on filesure.in tomorrow, for CAs, lawyers and business owners. We will judge:

- How clear and pleasant it is to use, the first time, with no instructions
- Layout, typography, spacing and colour
- How it looks and works on a phone as well as on a laptop
- What it shows when the input is empty, wrong, or very long

## Response:
12/31/2026, 5:39:18 PM · gpt-6-mini

Now that you've shared the actual assessment, we have a much clearer target. **We should treat the company's brief as the specification-not the features we previously assumed CIN Checker needed.**

I also want to correct our development direction: the current application is a working starting point, but it is not yet confirmed to satisfy the assessment.

## What the company actually expects

The central feature is a **bulk CIN and LLPIN parser**, not just a single-CIN validator.

| Requirement | What the application must do |
|--------|--------|
| Multiple inputs | Accept CINs and LLPINs, one per line |
| Validation | Identify valid and invalid identifiers |
| Error explanation | Explain exactly why each invalid entry fails |
| Identifier type | Distinguish Company from LLP |
| Listing status | Listed or unlisted, where applicable |
| State | Decode the state |
| Incorporation year | Extract the year |
| Company type | Public, private, OPC, government, etc. |
| Long input | Handle large pasted lists gracefully |
| Deployment | Be publicly accessible on a free hosting platform |

The assessment also explicitly rewards AI steering, architecture, functionality, presentation and design. We need to pay attention to all five.

## Important research finding: CIN and LLPIN are different

The CIN structure is documented in MCA-related material\:

| Position | Meaning | Example |
|--------|--------|--------|
| 1 | Listing status | L / U |
| 2-6 | Industry code | 17110 |
| 7-8 | State code | MH |
| 9-12 | Incorporation year | 1973 |
| 13-15 | Company type | PLC |
| 16-21 | ROC registration number | 019786 |

Source: MCA Corporate Data Management metadata. \[[\<table id="e1"\>](https://www.mcacdm.nic.in/docs/metadata.pdf?utm_source=chatgpt.com#page=1); [MCA21 Application](https://www.mca.gov.in/MCA21/dca/WebHelp/Help_MCA21_English.pdf?utm_source=chatgpt.com#page=24)\]

The LLPIN is different. Its commonly documented format is `AAA-1234`\: three letters followed by four digits. It is an identifier, not an encoded description of the LLP. \[[State Codes and CIN Format Guide – How to Read a CIN Number \| Learning Center](https://learn.cspratik.com/docs/other-resources/state-codes-cin-format/?utm_source=chatgpt.com); [LLPIN Explained: Meaning, Importance, CIN Difference &amp; How to Find It](https://www.ujjivansfb.bank.in/banking-blogs/personal-finance/llpin-meaning-how-to-find?utm_source=chatgpt.com); [Find LLPIN](https://www.mca.gov.in/content/mca/global/en/mca/fo-llp-services/find-llpin.html?utm_source=chatgpt.com)\]

This creates an important implementation distinction\:

| Requested information | CIN | LLPIN |
|--------|--------|--------|
| Validity | Format validation | Format validation |
| Entity type | Company | LLP |
| Listed/unlisted | Encoded | Not encoded |
| State | Encoded | Not encoded |
| Incorporation year | Encoded | Not encoded |
| Company type | Encoded | Not applicable |

For LLPIN, the application must show **"Not encoded in LLPIN"**, rather than inventing a state, year or listing status. Actual LLP details would require an authoritative registry lookup.

## What needs to change in your current application

(Scope gap identified)

Based on your screenshot, the existing application currently has a single CIN input and result display. The assessment requires a more complete experience\:

1. Multiline input accepting both CIN and LLPIN.
2. Batch processing of every non-empty line.
3. Separate validation rules for CIN and LLPIN.
4. Clear, field-specific validation errors.
5. Results displayed in a readable table.
6. Summary counts: total, valid, invalid, companies and LLPs.
7. Empty-state, large-input and mobile-responsive designs.
8. Public deployment.

## My recommended next step

Before modifying your working application, let's ask Codex to compare the existing implementation against the actual assessment.

**standard: **

I have received the official project assessment requirements for CIN Checker.

The application must accept multiple Indian CINs and LLPINs, one per line, and return structured validation results for each identifier.

Please audit the existing project against these requirements.

Assessment requirements:
1. Accept multiple CINs and LLPINs, one per line.
2. Identify whether each identifier is a Company CIN or LLPIN.
3. Validate each identifier independently.
4. Explain exactly why an identifier is invalid.
5. For CINs, extract listing status, state, incorporation year and company type.
6. For LLPINs, clearly indicate that listing status, state, incorporation year and company type are not encoded in the identifier.
7. Handle empty input, mixed input, duplicates and very long input.
8. Display results in a clear, responsive interface.
9. Be deployable on a free public hosting platform.

Assessment scoring:
- AI steering: 35
- System architecture: 20
- Functionality: 20
- Presentation: 15
- Design: 10

Tasks:
- Inspect the existing frontend and backend.
- Identify what is already implemented.
- Identify missing or incomplete requirements.
- Review the CIN and LLPIN validation logic.
- Recommend the smallest set of necessary changes.
- Recommend a free deployment architecture.

Constraints:
- Do not modify any files.
- Do not change the existing design.
- Do not run tests.
- Do not run migrations.
- Do not invent official MCA APIs.
- Do not claim format validation proves registration or existence.

Return a detailed gap analysis with exact filenames and recommended changes.

**Send me Codex's response.** Then we'll implement the missing requirements in a controlled order, preserving your existing working application and design wherever possible.

## Prompt:
12/31/2026, 5:40:24 PM

prompt?

## Response:
12/31/2026, 5:40:25 PM · gpt-6-mini

Yes. Copy the prompt below and paste it into **Codex**\. It will audit your existing CIN Checker against the company's assessment without modifying anything.

**standard: **

We need to align the existing CIN Checker project with the official company hiring assessment.

First, inspect the entire existing project and compare its current implementation against the requirements below.

## Official assessment requirements

Build a web page where users can paste multiple Indian CINs and LLPINs, one identifier per line.

For every identifier, display:
- Valid or invalid.
- Exact validation error, if invalid.
- Entity type: Company or LLP.
- Listed or unlisted, where applicable.
- State, where encoded.
- Incorporation year, where encoded.
- Company type: Public, Private, One Person Company, Government Company, etc., where applicable.

## Assessment evaluation criteria

- AI steering: 35 points.
- System architecture: 20 points.
- Functionality: 20 points.
- Presentation: 15 points.
- Design: 10 points.

The application should look production-ready for filesure.in and serve CAs, lawyers and business owners.

Pay particular attention to:
- First-time usability without instructions.
- Typography, spacing, layout and colour.
- Mobile and desktop responsiveness.
- Empty input state.
- Invalid input state.
- Very long input handling.

## Audit tasks

1. Inspect the complete frontend and backend architecture.
2. Identify the existing CIN validation implementation.
3. Determine whether LLPIN validation exists.
4. Check whether multiple identifiers can be processed in one request.
5. Check whether each result has the required fields.
6. Examine validation errors and edge cases.
7. Inspect the current UI for assessment compliance.
8. Review database usage and determine whether persistence is necessary.
9. Review API design and error handling.
10. Evaluate deployment readiness for free hosting.

## Important technical requirements

CIN:
- 21-character identifier.
- Extract the listing status, industry code, state code, incorporation year, company type and registration number.
- Validate each component using defensible rules.

LLPIN:
- Common format: AAA-1234.
- Identify it as an LLP.
- Do not invent listing status, state, incorporation year or company type from the LLPIN itself.
- Display fields that cannot be determined from the identifier as "Not encoded".

## Strict constraints

- DO NOT modify any files.
- DO NOT redesign the UI.
- DO NOT delete existing functionality.
- DO NOT run tests.
- DO NOT run database migrations.
- DO NOT change configuration or ports.
- DO NOT invent MCA APIs or claim that format validation verifies company registration.

## Expected output

Provide a detailed report containing:

1. Existing features that already satisfy the assessment.
2. Missing requirements.
3. Incorrect or incomplete implementations.
4. Exact filenames and relevant functions.
5. Recommended frontend changes.
6. Recommended backend changes.
7. Recommended API request and response structure.
8. Security and performance concerns.
9. Free deployment recommendation.
10. Prioritized implementation roadmap.

Do not start implementation until I review and approve your audit report.

**After Codex finishes, paste its report here.** We'll decide exactly what to implement next.

## Prompt:
12/31/2026, 5:47:59 PM

[Attachment: Pasted markdown.md]

## Response:
12/31/2026, 5:47:59 PM · gpt-6-mini

> **Searching files for relevant information**
>
> 
>
> Worked for 5s

I found the file you uploaded. It contains **Codex's CIN Checker audit report**\. I've reviewed the main findings.

(Audit completed) (Implementation pending)

## Overall assessment

The existing project has a good technical foundation, but three critical requirements are missing\:

1. Bulk validation of multiple identifiers.
2. LLPIN validation.
3. Human-readable results for every identifier.

The report recommends extending the existing React + FastAPI architecture rather than rewriting the application. fileciteturn1file0 fileciteturn1file7

## Recommended implementation order

| Priority | Work | Action |
|--------|--------|--------|
| 1 | Backend LLPIN validator | Add |
| 2 | Batch validation API | Add |
| 3 | Detailed result schema | Improve |
| 4 | Bulk input interface | Replace single input workflow |
| 5 | Results table and summary | Add |
| 6 | Mobile responsiveness | Refine |
| 7 | Automated tests | Add and run |
| 8 | Free hosting deployment | Complete |

The audit also identifies an important architecture issue: validation should not fail just because PostgreSQL is unavailable. Core CIN/LLPIN format validation should work independently of the database. fileciteturn1file1

## My recommendation

**Do not start redesigning the entire dashboard.** Preserve the existing visual language and focus the main experience on bulk validation.

### Before implementation

I recommend one controlled Codex implementation phase at a time, beginning with the backend.

Would you like me to prepare the first implementation prompt for\:

**Backend Phase 1\:** LLPIN validation, identifier classification and batch validation API, while preserving the existing CIN validator and database history functionality?

## Prompt:
12/31/2026, 5:52:49 PM

So what can I expect from different from previous output to this output?

## Response:
12/31/2026, 5:53:02 PM · gpt-6-mini

The main difference is that **the previous output checks one CIN at a time, whereas the proposed output will check a complete list of CINs and LLPINs together, with detailed, user-friendly results for every entry.**

Here is what you can expect.

## Previous output vs proposed output

| Feature | Previous output | Proposed output |
|--------|--------|--------|
| Input | One CIN at a time | Multiple CINs and LLPINs, one per line |
| CIN validation | (Working) | Preserved and extended |
| LLPIN validation | (Not available) | Added |
| Identifier detection | CIN-focused | Automatically identifies CIN or LLPIN |
| Validation result | One result | Individual result for every input line |
| Error messages | Basic component errors | Specific, understandable explanations |
| Company type | Mostly technical codes | Human-readable labels |
| Listing status | L/U code | Listed / Unlisted |
| State | State code | Full state name |
| Incorporation year | Extracted year | Clearly displayed year |
| LLP details | Not available | LLP classification, with non-applicable CIN fields shown as "Not encoded" |
| Batch summary | Not available | Total, valid, and invalid counts |
| Database dependency | Validation tied to database persistence | Core batch validation works independently of database persistence |

## What the new interface could look like

Imagine someone pastes this list\:

```text
U72900KA2020PTC123456
L12345MH2018PLC123456
AAA-1234
AAA1234
U01234ZZ2001PTC000123
```

Instead of submitting five separate requests, they click **Validate All** once.

The output could look like this\:

## Identifier validation results

# 5

Total

# 3

Valid

# 2

Invalid

---

**Individual results**

**U72900KA2020PTC123456** (Format valid)

CIN · Unlisted · Karnataka · 2020 · Private company

---

**AAA-1234** (Format valid)

LLPIN · Limited Liability Partnership

---

**AAA1234** (Invalid)

Expected a hyphen between the three letters and four digits.

---

**U01234ZZ2001PTC000123** (Invalid)

Invalid state code: ZZ.

Illustrative interface only; actual results depend on the implemented validation rules.

## What will remain unchanged?

I don't recommend rebuilding everything.

- Your existing React + TypeScript frontend stays.
- Your FastAPI backend stays.
- Your PostgreSQL database and search history stay.
- Your existing CIN validation logic is preserved and extended.
- Your current visual design language stays; we change the workflow, not unnecessarily redesign the application.

## What is the biggest improvement?

The previous version is essentially a **single CIN format checker**\.

The proposed version becomes a **bulk CIN and LLPIN validation tool** designed around the actual company's assessment brief.

One important limitation: even after this implementation, a structurally valid CIN or LLPIN does not prove that the entity is registered, active, or currently exists in MCA records. We should clearly communicate that distinction.

**My recommendation\:** implement the backend batch-validation functionality first, then connect the frontend to it. That gives us a reliable foundation without disturbing the working CIN checker.



---
Powered by [ChatGPT Exporter](https://www.chatgptexporter.com)