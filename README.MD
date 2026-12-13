# Event Ticket Booking System

This repository is being developed as the Incubyte Event Ticket Booking System TDD assessment. The backend provides authentication, event management/search, ticket booking, and cancellation APIs. The React frontend in `Frontend` is integrated with the authentication and upcoming-event APIs; booking and administration screens are the next implementation steps.

## Frontend

The frontend uses React, JavaScript, Vite, and Tailwind CSS. Start the backend and frontend in separate terminals. From the repository root, start the backend with:

```powershell
Set-Location Backend
npm install
npm run dev
```

In another terminal, start the frontend:

```powershell
Set-Location Frontend
npm install
Copy-Item .env.example .env
npm run dev
```

Vite proxies `/api` requests to `http://localhost:8080` by default; set `API_PROXY_TARGET` in `Frontend/.env` if the backend listens elsewhere. The frontend uses the backend's HttpOnly login cookie and does not read or store the JWT in JavaScript. For production, route `/api` through a same-origin reverse proxy or configure an API origin with credentialed CORS.

The frontend provides registration/login, cookie-session restoration after refresh, live event discovery with name/category/date filters, ticket booking, and a My Bookings page with eligible cancellations. Admin accounts also get event create/edit/delete and seat-management controls. Create a production build with `npm run build` and run frontend tests with `npm test`.

## Backend setup

Requirements: Node.js and a reachable MongoDB instance.

In PowerShell, from the repository root:

```powershell
Set-Location Backend
npm install
Copy-Item .env.example .env
```

Set `MONGODB_URI` in `Backend/.env` to your MongoDB database, `JWT_SECRET` to a randomly generated value of at least 32 bytes, and `PORT` to an available port. One way to generate a secret is:

```powershell
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

Start the API with `npm start` from `Backend`. It listens on the configured `PORT`.

| Route | Access | Purpose |
| --- | --- | --- |
| `POST /api/auth/register` | Public | Register a user |
| `POST /api/auth/login` | Public | Log in and receive an HttpOnly authentication cookie |
| `GET /api/auth/me` | Authenticated user | Restore the current user from the HttpOnly cookie |
| `GET /api/events` | Public | List upcoming, active events |
| `GET /api/events/search` | Public | Search events by text, date, and price |
| `POST /api/events` | Admin | Create an event |
| `PUT /api/events/:id` | Admin | Update an event |
| `DELETE /api/events/:id` | Admin | Soft-delete an event |
| `POST /api/events/:id/add-seats` | Admin | Add available seats |
| `POST /api/events/:id/book` | Authenticated user | Book tickets |
| `GET /api/bookings/me` | Authenticated user | List personal bookings |
| `POST /api/bookings/:id/cancel` | Booking owner | Cancel a booking before the event starts |

The login cookie is named `token`, is `HttpOnly`, and is marked `Secure` in production. Its `SameSite` policy is configurable for deployment. Protected routes also accept `Authorization: Bearer <token>` for non-browser clients.

## Deployment

Deploy `Frontend` as a static Vite site and `Backend` as a Node.js service. The frontend includes SPA rewrites for Vercel (`vercel.json`) and Netlify (`public/_redirects`) so refreshing `/bookings` or `/admin` returns the React app instead of a host 404. For other static hosts, configure a fallback from unknown paths to `/index.html`.

Configure these backend environment variables in the hosting provider (do not commit `.env` files):

| Variable | Required value |
| --- | --- |
| `MONGODB_URI` | Production MongoDB connection string; allowlist the backend host in MongoDB network access. |
| `JWT_SECRET` | A randomly generated secret of at least 32 bytes. |
| `NODE_ENV` | `production`. |
| `PORT` | Use the port supplied by the hosting provider. |
| `CORS_ORIGIN` | Exact frontend origin(s), comma-separated when using multiple origins; do not include paths. |
| `COOKIE_SAME_SITE` | `lax` when frontend and API are same-site; `none` for cross-site deployments (requires HTTPS). |

Set `VITE_API_BASE_URL` in the frontend build environment to `/api` when a same-origin proxy is configured, or to the deployed API's `/api` URL when frontend and backend have separate origins. Ticket prices default to Indian rupees (`INR`); set `VITE_CURRENCY` in the frontend build environment to override it. For cross-origin cookies, the frontend must use HTTPS and send credentialed requests (already enabled in the API client). Prefer a same-origin proxy where possible because some browsers restrict third-party cookies.

## Tests

Run the database-free backend tests from `Backend`:

```powershell
npm test -- test/db.test.js test/app-routes.test.js test/auth-api-routing.test.js test/auth-controller.test.js test/auth-middleware.test.js test/auth-service.test.js test/booking-service.test.js test/booking-repository.test.js test/event-model.test.js test/event-service.test.js test/ticket-quantity.test.js test/user-model.test.js
```

The database-backed API tests require a separate `MONGODB_TEST_URI` whose database name contains `test`; do not run them against a non-test database.

## My AI Usage

I used GitHub Copilot in VS Code (Copilot SDK) during this assessment. I asked it to inspect the existing repository and assessment requirements, identify the current implementation and uncommitted work, draft tests before implementation, and help implement and validate authentication, event management, event search, booking, cancellation, and Express controllers/routes. AI-assisted commits include a Copilot co-author trailer.

AI assistance accelerated test-case drafting and implementation iteration, but it does not replace checking behavior or configuration. The work was validated with focused tests, and the database integration suite must only run against an isolated test database. I will review and understand each change before submission and be prepared to explain the design and AI contributions.

## AI session history

The `prompts/` directory contains the persisted Copilot SDK `events.jsonl` history for both assessment sessions:

- `pasted-text-analysis.jsonl` — initial assessment and repository analysis.
- `event-ticket-booking-tdd-analysis.jsonl` — implementation, testing, and submission work.

These are raw JSONL session-event logs, including recorded conversation and tool activity; they are not summaries. Local filesystem paths and Gmail addresses were redacted for privacy, as permitted by the assessment instructions.