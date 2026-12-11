import assert from "node:assert/strict";
import test from "node:test";
import { setupApiTest, uniqueValue } from "./helpers/api-test-context.js";

const { api, createUser, getModels } = setupApiTest();

test("registers a user without exposing or storing the raw password", async () => {
  const credentials = {
    name: "Registration Test",
    email: `${uniqueValue("register")}@example.test`,
    password: "TestPassword123!",
  };
  const response = await api("POST", "/api/auth/register", credentials);

  assert.equal(response.status, 201);
  assert.equal(response.body.user.password, undefined);
  assert.equal(response.body.user.passwordHash, undefined);

  const { User } = getModels();
  const savedUser = await User.findById(response.body.user._id).select("+password");
  assert.ok(savedUser.password);
  assert.notEqual(savedUser.password, credentials.password);
});

test("rejects invalid registration data", async () => {
  const response = await api("POST", "/api/auth/register", {
    name: "Invalid User",
    email: "not-an-email",
  });

  assert.equal(response.status, 400);
});

test("rejects duplicate email addresses", async () => {
  const user = await createUser();
  const response = await api("POST", "/api/auth/register", {
    name: user.name,
    email: user.email,
    password: user.password,
  });

  assert.equal(response.status, 409);
  assert.match(response.body.message, /email|already exists/i);
});

test("does not allow public registration to assign the admin role", async () => {
  const email = `${uniqueValue("role")}@example.test`;
  const response = await api("POST", "/api/auth/register", {
    name: "Role Escalation Test",
    email,
    password: "TestPassword123!",
    role: "admin",
  });

  assert.ok(response.status === 201 || response.status === 400);
  if (response.status === 201) {
    assert.notEqual(response.body.user.role, "admin");
    const { User } = getModels();
    const savedUser = await User.findOne({ email });
    assert.notEqual(savedUser.role, "admin");
  }
});

test("logs in valid credentials and sets an HttpOnly token cookie", async () => {
  const user = await createUser();
  const response = await api("POST", "/api/auth/login", {
    email: user.email,
    password: user.password,
  });

  assert.equal(response.status, 200);
  assert.equal(response.body.token, undefined);
  assert.match(response.cookie, /^token=.+$/);
  assert.match(response.setCookie, /HttpOnly/i);
  assert.match(response.setCookie, /SameSite=Lax/i);
});

test("rejects an incorrect password", async () => {
  const user = await createUser();
  const response = await api("POST", "/api/auth/login", {
    email: user.email,
    password: "WrongPassword123!",
  });

  assert.equal(response.status, 401);
});

test("rejects login for an unknown account", async () => {
  const response = await api("POST", "/api/auth/login", {
    email: `${uniqueValue("missing")}@example.test`,
    password: "TestPassword123!",
  });

  assert.equal(response.status, 401);
});

test("requires a valid token to read personal bookings", async () => {
  const missingToken = await api("GET", "/api/bookings/me");
  const invalidToken = await api("GET", "/api/bookings/me", undefined, "invalid.token");
  const user = await createUser();
  const validCookie = await api("GET", "/api/bookings/me", undefined, user.token);

  assert.equal(missingToken.status, 401);
  assert.equal(invalidToken.status, 401);
  assert.equal(validCookie.status, 200);
});
