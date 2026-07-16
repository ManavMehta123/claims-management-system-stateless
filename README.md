# Claims Management System — Stateless & Stateful (Story 1 + Story 2)

Backend (Node/Express) + Frontend (React/Vite). The backend can run two ways, switched by
one environment variable (`USE_DB`):

- **Stateless (`USE_DB=false`, default):** in-memory data structures. Data resets when the
  backend restarts. Matches the original Story 1 requirement exactly.
- **Stateful (`USE_DB=true`):** MongoDB-backed persistence via Mongoose. Data survives
  restarts. Matches Story 2, "Upgrade Claims Management System to Stateful application".

Both modes expose the **identical** API contract (same routes, request/response shapes,
validation, and business-rule error codes) — see `docs/DATABASE_CHOICE.md` for how that's
achieved via the repository pattern.

## Entities

| Entity | Key fields |
|---|---|
| **Policyholder** | name, email (unique), phone, address, dateOfBirth |
| **Policy** | policyNumber (unique), policyholderId, type, coverageAmount, premiumAmount, startDate, endDate, status |
| **Claim** | claimNumber (unique), policyId, amountClaimed, dateOfClaim, description, status |

## Business rules enforced

1. A policyholder's email must be unique.
2. A policy's `endDate` must be after its `startDate`.
3. A claim can only be filed against a policy with `status = Active`.
4. The sum of all non-rejected claims against a policy cannot exceed that policy's
   `coverageAmount` (a `422` response includes the remaining coverage when violated).
5. A policyholder can't be deleted while they still have policies; a policy can't be
   deleted while it still has claims.

## Run it

### Option A — Stateless (in-memory)

**Terminal 1 — backend:**
```bash
cd backend
npm install
cp .env.example .env
npm start
```
You should see `Claims Management API listening on port 5000 [STATELESS/in-memory]`. Leave it running.

**Terminal 2 — frontend:**
```bash
cd frontend
npm install
npm run dev
```
Open the URL Vite prints (usually `http://localhost:5173`).

Both need to be running at the same time — the frontend calls the backend over `/api`.

### Option B — Stateful (MongoDB)

1. Get a MongoDB connection string — either run one locally (`mongod` on
   `mongodb://127.0.0.1:27017`) or create a free cluster on
   [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) and copy its connection string.
2. In `backend/.env`, set:
   ```bash
   USE_DB=true
   MONGO_URI=mongodb://127.0.0.1:27017/claims_management
   ```
3. (Optional) seed some sample data and sync indexes:
   ```bash
   cd backend
   node scripts/seed.js
   ```
4. Start the backend as usual (`npm start`). You should see
   `Claims Management API listening on port 5000 [STATEFUL/MongoDB]` and a
   `MongoDB connected -> claims_management` log line.
5. Restart the backend and confirm `GET /api/policyholders` still returns previously
   created records — that's the proof persistence is working.

The frontend needs **no changes** to work against either mode.

## Testing the API directly

Import `postman/Claims-Management-System.postman_collection.json` into Postman. It has requests
for every CRUD endpoint plus the two key business-rule tests (duplicate email → 409, claim over
coverage → 422), and auto-fills IDs into collection variables as you run requests top to bottom.

## Docs

- `docs/LLD.docx` — full low-level design: entity model, layered architecture, validation
  rules, test cases, and a viva Q&A section.
- `docs/DATABASE_CHOICE.md` — why MongoDB, schema design, and how the repository pattern
  keeps both modes API-compatible.
- `docs/PR_DESCRIPTION.md` — the PR description for the stateless → stateful upgrade.
- `docs/DEPLOYMENT.md` — steps to deploy the stateful build to the cloud (Render + Atlas).
