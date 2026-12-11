import assert from "node:assert/strict";
import test from "node:test";
import {
  createEvent,
  createEventService,
} from "../src/services/event.service.js";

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

test("validates complete event details before writing", async () => {
  let createCalled = false;
  const eventService = createEventService({
    existsByEventCode: async () => false,
    create: async () => {
      createCalled = true;
    },
  });

  await assert.rejects(eventService.create({
    eventCode: "KDD-003",
    name: "Incomplete event",
  }), { statusCode: 400 });
  assert.equal(createCalled, false);
});

test("rejects inverted event search ranges", async () => {
  const eventService = createEventService({
    search: async () => [],
  });

  await assert.rejects(
    eventService.search({ minPrice: "50", maxPrice: "10" }),
    { statusCode: 400 },
  );
});

test("trims and forwards the event search keyword", async () => {
  let receivedFilters;
  const eventService = createEventService({
    search: async (filters) => {
      receivedFilters = filters;
      return [];
    },
  });

  await eventService.search({ query: "  Main Hall  " });

  assert.equal(receivedFilters.query, "Main Hall");
});
