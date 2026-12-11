import assert from "node:assert/strict";
import test from "node:test";
import { User } from "../src/models/user.model.js";

test("normalizes email, defaults public users to the user role, and omits password hashes", () => {
  const user = new User({
    name: "Ticket User",
    email: " Person@Example.com ",
    password: "stored-hash",
  });

  const serializedUser = user.toJSON();

  assert.equal(user.email, "person@example.com");
  assert.equal(user.role, "user");
  assert.equal(serializedUser.password, undefined);
  assert.equal(User.schema.path("password").options.select, false);
});
