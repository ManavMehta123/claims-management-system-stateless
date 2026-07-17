# Claims Management System — Stateless (Story 1)

Backend (Node/Express, in-memory data structures) + Frontend (React/Vite). No database —
matches the Lumiq "Stateless Claims Management System" story exactly. Data lives only in
memory and resets when the backend restarts.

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

## Testing the API directly

Import `postman/Claims-Management-System.postman_collection.json` into Postman. It has requests
for every CRUD endpoint plus the two key business-rule tests (duplicate email → 409, claim over
coverage → 422), and auto-fills IDs into collection variables as you run requests top to bottom.

## Docs

`docs/LLD.docx` has the full low-level design: entity model, layered architecture, validation
rules, test cases, and a viva Q&A section.
