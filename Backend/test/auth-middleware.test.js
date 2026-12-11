import assert from "node:assert/strict";
import test from "node:test";
import jwt from "jsonwebtoken";
import { createAuthMiddleware } from "../src/middleware/auth.middleware.js";

const jwtSecret = "test-only-auth-middleware-secret-with-32-bytes-minimum";

function runMiddleware(authorization) {
  const req = {
    get(name) {
      return name.toLowerCase() === "authorization" ? authorization : undefined;
    },
  };
  const res = {
    statusCode: 200,
    body: undefined,
    status(statusCode) {
      this.statusCode = statusCode;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    },
  };
  let nextCalled = false;

  createAuthMiddleware(jwtSecret)(req, res, () => {
    nextCalled = true;
  });

  return { req, res, nextCalled };
}

test("rejects missing and malformed bearer tokens", () => {
  const missing = runMiddleware(undefined);
  const malformed = runMiddleware("Bearer not-a-jwt");

  assert.equal(missing.res.statusCode, 401);
  assert.equal(malformed.res.statusCode, 401);
  assert.equal(missing.nextCalled, false);
  assert.equal(malformed.nextCalled, false);
});

test("accepts a valid token and exposes its claims to protected handlers", () => {
  const token = jwt.sign({ sub: "user-123", role: "user" }, jwtSecret, {
    algorithm: "HS256",
    expiresIn: "1h",
  });
  const { req, res, nextCalled } = runMiddleware(`Bearer ${token}`);

  assert.equal(res.statusCode, 200);
  assert.equal(nextCalled, true);
  assert.equal(req.auth.sub, "user-123");
  assert.equal(req.auth.role, "user");
});
