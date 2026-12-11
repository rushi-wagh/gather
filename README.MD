# Event Ticket Booking System

This repository is being developed as the Incubyte Event Ticket Booking System TDD assessment. The current implementation is the Node.js/Express backend authentication foundation; event and booking APIs and the React frontend remain future work.

## Backend setup

Requirements: Node.js and a reachable MongoDB instance.

In PowerShell, from the repository root:

```powershell
Set-Location Backend
npm install
Copy-Item .env.example .env
```

Set `MONGODB_URI` in `Backend/.env` to your MongoDB database and `JWT_SECRET` to a randomly generated value of at least 32 bytes. One way to generate a secret is:

```powershell
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

Start the API with `npm start` from `Backend`. It listens on port `3000` unless `PORT` is set. Authentication routes are `POST /api/auth/register` and `POST /api/auth/login`; event and booking URL namespaces require a valid Bearer token while their feature routes are developed.

## Tests

Run the isolated authentication tests from `Backend`:

```powershell
npm test -- test/auth-service.test.js test/auth-middleware.test.js test/auth-api-routing.test.js test/user-model.test.js
```

Current authentication test report: 11 passed. The database-backed API tests require a separate `MONGODB_TEST_URI` whose database name contains `test`; the existing configured database does not meet that test safety check, so it was not used.

## My AI Usage

I used GitHub Copilot in VS Code (Copilot SDK) during this assessment. I asked it to inspect the existing repository and assessment requirements, identify the current implementation and uncommitted work, draft authentication tests before the service implementation, and help implement and validate registration, login, password hashing, JWT verification, and the initial Express wiring. AI-assisted commits include a Copilot co-author trailer.

AI assistance accelerated test-case drafting and implementation iteration, but it does not replace checking behavior or configuration. The work was validated with focused red/green tests, and the database integration suite was deliberately not run against a database that failed its test-database safety guard. I will review and understand each change before submission and be prepared to explain the design and AI contributions.

The assessment also requires an unedited transcript of every AI session under `prompts/`. A full transcript export is not included in this repository yet; add the original Copilot session export before submission rather than using a summary.