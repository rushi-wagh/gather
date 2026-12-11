import assert from "node:assert/strict";
import test from "node:test";

process.env.JWT_SECRET = "test-only-auth-controller-secret-with-32-bytes";
const { createLoginController, logout } = await import("../src/controllers/auth.controller.js");

test("sets the login JWT in an HttpOnly cookie without returning it in JSON", async () => {
  const cookieCalls = [];
  const response = {
    body: undefined,
    statusCode: undefined,
    cookie: (name, value, options) => {
      cookieCalls.push({ name, value, options });
      return response;
    },
    status: (statusCode) => {
      response.statusCode = statusCode;
      return response;
    },
    json: (body) => {
      response.body = body;
      return response;
    },
  };
  const controller = createLoginController({
    login: async () => ({
      token: "signed.jwt.token",
      user: { _id: "user-1", email: "person@example.test" },
    }),
  });

  await controller({ body: {} }, response, (error) => {
    throw error;
  });

  assert.equal(response.statusCode, 200);
  assert.deepEqual(response.body, {
    user: { _id: "user-1", email: "person@example.test" },
  });
  assert.deepEqual(cookieCalls, [{
    name: "token",
    value: "signed.jwt.token",
    options: {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 1000,
      path: "/",
    },
  }]);
});

test("clears the HttpOnly login cookie when logging out", async () => {
  const clearCookieCalls = [];
  const response = {
    body: undefined,
    statusCode: undefined,
    clearCookie: (name, options) => {
      clearCookieCalls.push({ name, options });
      return response;
    },
    status: (statusCode) => {
      response.statusCode = statusCode;
      return response;
    },
    json: (body) => {
      response.body = body;
      return response;
    },
  };

  await logout({}, response, (error) => {
    throw error;
  });

  assert.equal(response.statusCode, 200);
  assert.deepEqual(response.body, { message: "Logout successful" });
  assert.deepEqual(clearCookieCalls, [{
    name: "token",
    options: {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
    },
  }]);
});
