import assert from "node:assert/strict";
import test, { after, before } from "node:test";

process.env.JWT_SECRET = "test-only-auth-api-routing-secret-with-32-bytes-minimum";
const { default: app } = await import("../src/app.js");

let server;
let baseUrl;

before(async () => {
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

test("rejects invalid registration input with a client error", async () => {
  const response = await fetch(`${baseUrl}/api/auth/register`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ email: "not-an-email" }),
  });

  assert.equal(response.status, 400);
  assert.match((await response.json()).message, /name, email, and password/i);
});

test("protects event mutations and personal bookings", async () => {
  const protectedRoutes = [
    { method: "POST", path: "/api/events" },
    { method: "GET", path: "/api/bookings/me" },
  ];

  for (const route of protectedRoutes) {
    const response = await fetch(`${baseUrl}${route.path}`, {
      method: route.method,
      headers: { authorization: "Bearer invalid.token" },
    });
    assert.equal(response.status, 401);
  }
});

test("requires authentication to restore the current user session", async () => {
  const response = await fetch(`${baseUrl}/api/auth/me`);

  assert.equal(response.status, 401);
});

test("clears the cookie through the logout endpoint", async () => {
  const response = await fetch(`${baseUrl}/api/auth/logout`, { method: "POST" });

  assert.equal(response.status, 200);
  assert.match(response.headers.get("set-cookie"), /token=;/);
  assert.match((await response.json()).message, /logout successful/i);
});
