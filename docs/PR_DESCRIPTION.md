# PR: Add MongoDB persistence layer (Stateless → Stateful)

## Summary
Upgrades the Claims Management System from in-memory data structures to MongoDB-backed
persistence, per the "Upgrade Claims Management System to Stateful application" story.

## Changes
- Added Mongoose schemas for `Policyholder`, `Policy`, and `Claim` (`src/models/mongoSchemas.js`).
- Added a MongoDB repository implementation mirroring the in-memory repository's method
  signatures exactly (`src/repositories/mongo/*`), so controllers required no changes.
- Added a `USE_DB` environment flag that switches `src/repositories/index.js` between the
  in-memory and MongoDB implementations at startup.
- Added `src/config/db.js` for the Mongo connection.
- `.toJSON()` transforms on each schema normalize `_id` → `id` so API responses are
  byte-for-byte identical in shape between the two modes.
- Duplicate-key errors (`code 11000`) and Mongoose `CastError`/`ValidationError` are now handled
  in the central error handler.

## Why this approach
Rather than rewriting the controllers, a repository-pattern swap keeps Story 1's API contract
stable — the same routes, the same request/response shapes, the same business-rule error codes —
while changing only where the data lives. This also means the existing Postman collection and
frontend needed zero changes to work against the database-backed API.

## Testing
- [ ] `USE_DB=false npm start` — confirm all endpoints still work in-memory (regression check).
- [ ] `USE_DB=true npm start` against a local/Atlas MongoDB — confirm CRUD + business rules
      (duplicate email, claim-exceeds-coverage, active-policy check) all behave identically.
- [ ] Restart the server with `USE_DB=true` and confirm previously created records are still
      returned by `GET /api/policyholders` (proves persistence).
- [ ] Postman collection run against both modes.

## Deployment notes
Set `USE_DB=true` and `MONGO_URI` as environment variables on the target host/cloud service.
No other configuration changes are required.
