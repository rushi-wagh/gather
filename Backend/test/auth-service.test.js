import assert from "node:assert/strict";
import test from "node:test";
import { createAuthService } from "../src/services/auth.service.js";

function createUserRepository() {
  const users = [];

  return {
    async findByEmail(email) {
      return users.find((user) => user.email === email) ?? null;
    },
    async create(user) {
      const savedUser = {
        _id: String(users.length + 1),
        role: "user",
        ...user,
      };
      users.push(savedUser);
      return savedUser;
    },
  };
}

function createService(userRepository = createUserRepository()) {
  return {
    service: createAuthService({
      userRepository,
      jwtSecret: "test-secret-for-auth-service",
    }),
    userRepository,
  };
}

test("registers users with a normalized email and a hashed password", async () => {
  const { service, userRepository } = createService();
  const result = await service.register({
    name: "  Ticket User ",
    email: "  Person@Example.com ",
    password: "TestPassword123!",
    role: "admin",
  });
  const savedUser = await userRepository.findByEmail("person@example.com");

  assert.equal(result.user.name, "Ticket User");
  assert.equal(result.user.email, "person@example.com");
  assert.equal(result.user.role, "user");
  assert.equal(result.user.passwordHash, undefined);
  assert.notEqual(savedUser.passwordHash, "TestPassword123!");
});

test("rejects registration with missing or malformed credentials", async () => {
  const { service } = createService();

  for (const input of [
    { name: "", email: "person@example.com", password: "TestPassword123!" },
    { name: "Ticket User", email: "not-an-email", password: "TestPassword123!" },
    { name: "Ticket User", email: "person@example.com", password: "" },
  ]) {
    await assert.rejects(service.register(input), { statusCode: 400 });
  }
});

test("rejects registration when the normalized email already exists", async () => {
  const { service } = createService();
  await service.register({
    name: "First User",
    email: "person@example.com",
    password: "TestPassword123!",
  });

  await assert.rejects(service.register({
    name: "Second User",
    email: " PERSON@example.com ",
    password: "DifferentPassword123!",
  }), { statusCode: 409 });
});

test("logs in valid credentials and returns a JWT without password data", async () => {
  const { service } = createService();
  await service.register({
    name: "Ticket User",
    email: "person@example.com",
    password: "TestPassword123!",
  });

  const result = await service.login({
    email: " PERSON@example.com ",
    password: "TestPassword123!",
  });

  assert.match(result.token, /^[^.]+\.[^.]+\.[^.]+$/);
  assert.equal(result.user.email, "person@example.com");
  assert.equal(result.user.passwordHash, undefined);
});

test("rejects unknown accounts and incorrect passwords with the same status", async () => {
  const { service } = createService();
  await service.register({
    name: "Ticket User",
    email: "person@example.com",
    password: "TestPassword123!",
  });

  await assert.rejects(service.login({
    email: "missing@example.com",
    password: "TestPassword123!",
  }), { statusCode: 401 });
  await assert.rejects(service.login({
    email: "person@example.com",
    password: "WrongPassword123!",
  }), { statusCode: 401 });
});
