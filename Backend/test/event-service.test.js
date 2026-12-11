import assert from "node:assert/strict";
import test from "node:test";
import { createEvent } from "../src/services/event.service.js";

test("rejects an event code that is already in use", async () => {
  const event = { eventCode: "KDD-001", name: "Test concert" };
  let createCalled = false;
  const eventRepository = {
    existsByEventCode: async (eventCode) => eventCode === event.eventCode,
    create: async () => {
      createCalled = true;
    },
  };

  await assert.rejects(
    createEvent(event, eventRepository),
    {
      name: "EventCodeConflictError",
      message: 'Event code "KDD-001" already exists',
    },
  );
  assert.equal(createCalled, false);
});

test("creates an event when its code is available", async () => {
  const event = { eventCode: "KDD-002", name: "Another concert" };
  const savedEvent = { ...event, id: "event-1" };
  const eventRepository = {
    existsByEventCode: async () => false,
    create: async (eventToCreate) => ({ ...eventToCreate, id: "event-1" }),
  };

  assert.deepEqual(await createEvent(event, eventRepository), savedEvent);
});
