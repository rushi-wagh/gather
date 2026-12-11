import assert from "node:assert/strict";
import test from "node:test";
import { isValidTicketQuantity } from "../src/validators/ticket-quantity.js";

test("accepts positive safe integers", () => {
  assert.equal(isValidTicketQuantity(1), true);
  assert.equal(isValidTicketQuantity(8), true);
});

test("rejects values that are not positive safe integers", () => {
  for (const value of [0, -1, 1.5, "2", null, NaN, Infinity, Number.MAX_SAFE_INTEGER + 1]) {
    assert.equal(isValidTicketQuantity(value), false, `Expected ${String(value)} to be rejected`);
  }
});
