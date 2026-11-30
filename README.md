# CampusFix

A serverless campus maintenance issue-reporting and live UUID tracking application built for the **Techfest Campus to Cloud Hackathon**.

**Target Stack:** AWS Amplify Hosting → Amazon API Gateway (HTTP API) → AWS Lambda → Amazon DynamoDB

---

## Repository Structure

```text
CampusFix/
├── frontend/               # Person B: React + Vite UI (Home, Report, Track, Admin)
├── backend/                # Person A: AWS Lambda handler (lambda_function.py) & API docs
├── IDEA_BRIEF.md           # Person B: Problem, users, workflow & impact hypothesis
├── README.md               # Setup, API contract, QA checklist & AWS build summary
└── .gitignore              # Excludes node_modules, dist, and .env credentials
```

---

## Locked Data Record & API Contract

All frontend and backend components adhere strictly to this DynamoDB schema (partition key: `issueId`):

```json
{
  "issueId": "uuid-v4-string",
  "category": "Electrical | Water | Cleanliness | Classroom | Network | Other",
  "location": "Block A - Room 204",
  "description": "Ceiling fan not working",
  "status": "Received | In Progress | Resolved",
  "createdAt": "2026-11-30T08:15:00Z",
  "updatedAt": "2026-11-30T08:15:00Z"
}
```

| Method & Route | Purpose | Access Rule |
| :--- | :--- | :--- |
| `POST /issues` | Validate `category`, `location`, and `description`; generate UUID v4, set `status: "Received"` and UTC timestamps; return record with `issueId`. | Public, strict input validation |
| `GET /issues/{issueId}` | Look up a single issue by tracking ID; return `404` JSON if not found. | Public for tracking fields only |
| `GET /issues` | List summary fields and counts for the Admin Dashboard. | Read-only demo/pilot queue |
| `PATCH /issues/{issueId}` | *(Optional stretch)* Update `status` and `updatedAt`. | Admin-only via Cognito + API Gateway JWT authorizer |

---

## Frontend Setup (Person B)

The `/frontend` app connects directly to Person A's deployed AWS API Gateway HTTP API (`https://jmvk86h1h6.execute-api.ap-southeast-2.amazonaws.com`). Zero AWS secrets are stored in frontend code.

### 1. Install and Run Locally

```bash
cd frontend
npm install
npm run dev
```

Open the local URL printed by Vite (default `http://localhost:5173`).

### 2. Override API Gateway URL (Optional)

1. Copy `frontend/.env.example` to `frontend/.env` if pointing to a custom stage or gateway URL:
   ```bash
   cp .env.example .env
   ```
2. Set `VITE_API_BASE_URL`:
   ```env
   VITE_API_BASE_URL=https://jmvk86h1h6.execute-api.ap-southeast-2.amazonaws.com
   ```
3. Restart `npm run dev` (or configure `VITE_API_BASE_URL` in AWS Amplify Hosting environment variables).

### 3. Production Build

```bash
cd frontend
npm run build
```

Output is emitted to `frontend/dist/`.

---

## AWS Build Summary & Backend Architecture (Person A)

See [`backend/README.md`](backend/README.md) and [`backend/lambda_function.py`](backend/lambda_function.py) for full backend details:

- **AWS Region:** `ap-southeast-2` (Sydney)
- **Amazon DynamoDB Table:** `CampusFixIssues` (`issueId` String partition key)
- **Runtime & IAM:** Python 3.12 AWS Lambda (`TABLE_NAME` env var) + least-privilege DynamoDB/CloudWatch IAM execution role
- **Amazon API Gateway (HTTP API) URL:** `https://jmvk86h1h6.execute-api.ap-southeast-2.amazonaws.com`
- **AWS Amplify Hosting Public URL:** `TBD (Person A connecting /frontend)`
- **CORS Action Note:** Ensure API Gateway HTTP API CORS allows `http://localhost:5173` (during testing) and the deployed Amplify HTTPS origin with `GET, POST, OPTIONS` and `Content-Type` header.
- **Admin Status Gate (Phase 4 Decision):** Read-only public prototype (`GET /issues` only; no unauthenticated `PATCH` route exposed).

---

## 9-Point End-to-End QA Checklist

| Test Case | Pass Condition | Status |
| :--- | :--- | :--- |
| Submit valid issue | New issue persists and returns a unique UUID v4 tracking ID | [ ] |
| Reject invalid form | Empty category, location, or description displays clear validation error | [ ] |
| Track valid ID | Created issue loads with initial status `Received` and timestamps | [ ] |
| Track invalid ID | Clean `"Issue not found"` state renders without crashing | [ ] |
| Refresh persistence | Submitted issue remains available after full browser refresh | [ ] |
| Dashboard accuracy | Summary counts (`Total`, `Received`, `In Progress`, `Resolved`) match table rows | [ ] |
| Admin status update | Only authorized admin updates status (or dashboard remains read-only) | [ ] |
| Live availability | Opens cleanly in an incognito browser and on a mobile viewport | [ ] |
| CORS & error handling | No blocking CORS errors; network/4xx failures surface cleanly | [ ] |
