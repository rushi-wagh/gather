import assert from "node:assert/strict";
import test from "node:test";
import { createEventRepository } from "../src/repositories/event.repository.js";

test("searches a keyword across event names, venues, and categories", async () => {
  const now = new Date("2026-12-11T00:00:00.000Z");
  let receivedCriteria;
  const events = [{ _id: "event-1" }];
  const repository = createEventRepository({
    find: (criteria) => {
      receivedCriteria = criteria;
      return {
        sort: async () => events,
      };
    },
  });

  const result = await repository.search({ query: "Oak.*" }, now);

  assert.equal(result, events);
  assert.deepEqual(receivedCriteria, {
    startsAt: { $gt: now },
    deletedAt: null,
    $or: [
      { name: /Oak\.\*/i },
      { venue: /Oak\.\*/i },
      { category: /Oak\.\*/i },
    ],
  });
});
