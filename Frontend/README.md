# Gather frontend

React, JavaScript, Vite, and Tailwind CSS client for the Event Ticket Booking API.

## Local development

From this directory:

```powershell
npm install
Copy-Item .env.example .env
npm run dev
```

The Vite development server proxies `/api` to the backend at `http://localhost:8080`. Change `API_PROXY_TARGET` in `.env` if needed. The frontend sends login cookies with credentialed requests and never reads the HttpOnly JWT.

## Checks

```powershell
npm test
npm run lint
npm run build
```

The current app includes registration/login and API-backed upcoming event discovery. Booking and administration flows are not implemented yet.
