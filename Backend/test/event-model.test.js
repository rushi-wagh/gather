import assert from "node:assert/strict";
import test from "node:test";
import { eventSchema } from "../src/models/event.model.js";

test("declares a unique database index for event codes", () => {
  const hasUniqueEventCodeIndex = eventSchema.indexes().some(([fields, options]) => (
    fields.eventCode === 1 && options.unique === true
  ));

  assert.equal(hasUniqueEventCodeIndex, true);
});
