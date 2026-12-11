import assert from "node:assert/strict";
import test from "node:test";
import { createAuthService } from "../src/services/auth.service.js";

const createUserRepository = () => {
  const users = [];

  return {
    findByEmail: async (email) => users.find((user) => user.email === email) ?? null,
    findById: async (id) => users.find((user) => user._id === String(id)) ?? null,
    create: async (user) => {
      const savedUser = {
        _id: String(users.length + 1),
        role: "user",
        ...user,
      };
      users.push(savedUser);
      return savedUser;
    },
  };
};

const createService = (userRepository = createUserRepository()) => ({
  service: createAuthService({
    userRepository,
    jwtSecret: "test-only-auth-service-secret-with-32-bytes-minimum",
  }),
  userRepository,
});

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
  assert.equal(result.user.password, undefined);
  assert.equal(result.user.passwordHash, undefined);
  assert.match(savedUser.password, /^\$2[aby]\$\d\d\$/);
  assert.equal(savedUser.passwordHash, undefined);
});

test("rejects registration with missing or malformed credentials", async () => {
  const { service } = createService();

  for (const input of [
    { name: "", email: "person@example.com", password: "TestPassword123!" },
    { name: "Ticket User", email: "not-an-email", password: "TestPassword123!" },
    { name: "Ticket User", email: `${"a".repeat(243)}@example.com`, password: "TestPassword123!" },
    { name: "Ticket User", email: "person@example.com", password: "" },
    { name: "Ticket User", email: "person@example.com", password: "a".repeat(73) },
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

test("maps a concurrent unique-email conflict to a client conflict", async () => {
  const userRepository = createUserRepository();
  userRepository.create = async () => {
    const error = new Error("Duplicate email");
    error.code = 11000;
    error.keyPattern = { email: 1 };
    throw error;
  };
  const { service } = createService(userRepository);

  await assert.rejects(service.register({
    name: "Ticket User",
    email: "person@example.com",
    password: "TestPassword123!",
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
  assert.equal(result.user.password, undefined);
  assert.equal(result.user.passwordHash, undefined);
});

test("restores a public user from the authenticated account id", async () => {
  const { service } = createService();
  await service.register({
    name: "Ticket User",
    email: "person@example.com",
    password: "TestPassword123!",
  });

  const result = await service.getCurrentUser("1");

  assert.deepEqual(result.user, {
    _id: "1",
    name: "Ticket User",
    email: "person@example.com",
    role: "user",
    createdAt: undefined,
  });
  assert.equal(result.user.password, undefined);
});

test("rejects session restoration for a missing account", async () => {
  const { service } = createService();

  await assert.rejects(service.getCurrentUser("missing"), { statusCode: 401 });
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
  await assert.rejects(service.login({
    email: "person@example.com",
    password: "a".repeat(73),
  }), { statusCode: 400 });
});
