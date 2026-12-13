import assert from "node:assert/strict";
import test, { after, before } from "node:test";
import jwt from "jsonwebtoken";

let server;
let baseUrl;
const jwtSecret = "test-only-app-routes-secret-with-32-bytes";

before(async () => {
  process.env.JWT_SECRET = jwtSecret;
  process.env.CORS_ORIGIN = "https://frontend.example.test";
  const { default: app } = await import("../src/app.js");
  server = app.listen(0);
  await new Promise((resolve, reject) => {
    server.once("listening", resolve);
    server.once("error", reject);
  });
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  if (server) {
    await new Promise((resolve, reject) => {
      server.close((error) => error ? reject(error) : resolve());
    });
  }
});

test("allows credentialed CORS only from configured frontend origins", async () => {
  const allowedResponse = await fetch(`${baseUrl}/cors-test`, {
    headers: { origin: "https://frontend.example.test" },
  });
  const blockedResponse = await fetch(`${baseUrl}/cors-test`, {
    method: "OPTIONS",
    headers: {
      origin: "https://other.example.test",
      "access-control-request-method": "GET",
    },
  });

  assert.equal(allowedResponse.headers.get("access-control-allow-origin"), "https://frontend.example.test");
  assert.equal(allowedResponse.headers.get("access-control-allow-credentials"), "true");
  assert.equal(blockedResponse.status, 403);
});

test("event search is public and rejects invalid filters", async () => {
  const response = await fetch(
    `${baseUrl}/api/events/search?minPrice=50&maxPrice=10`,
  );
  const body = await response.json();

  assert.equal(response.status, 400);
  assert.match(body.message, /minimum price/i);
});

test("event administration and personal bookings require authentication", async () => {
  const [eventResponse, bookingResponse] = await Promise.all([
    fetch(`${baseUrl}/api/events`, { method: "POST" }),
    fetch(`${baseUrl}/api/bookings/me`),
  ]);

  assert.equal(eventResponse.status, 401);
  assert.equal(bookingResponse.status, 401);
});

test("event administration rejects non-admin users", async () => {
  const token = jwt.sign({ sub: "user-1", role: "user" }, jwtSecret);
  const response = await fetch(`${baseUrl}/api/events`, {
    method: "POST",
    headers: {
      authorization: `Bearer ${token}`,
      "content-type": "application/json",
    },
    body: JSON.stringify({ eventCode: "FORBIDDEN" }),
  });

  assert.equal(response.status, 403);
});
