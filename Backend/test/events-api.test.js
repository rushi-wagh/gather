import assert from "node:assert/strict";
import test from "node:test";
import { setupApiTest, uniqueValue } from "./helpers/api-test-context.js";

const { api, createAdmin, createEvent, createUser, getModels } = setupApiTest();

test("allows an admin to create an event", async () => {
  const admin = await createAdmin();
  const event = await createEvent(admin.token);

  assert.ok(event._id);
  assert.equal(event.availableSeats, 10);
});

test("rejects event creation by a normal user", async () => {
  const user = await createUser();
  const response = await api("POST", "/api/events", {
    eventCode: uniqueValue("event"),
    name: "Forbidden Event",
    venue: "Test Venue",
    category: "concert",
    startsAt: new Date(Date.now() + 86_400_000).toISOString(),
    ticketPrice: 25,
    availableSeats: 10,
  }, user.token);

  assert.equal(response.status, 403);
});

test("rejects events with missing or invalid required fields", async () => {
  const admin = await createAdmin();
  const missingFields = await api("POST", "/api/events", {
    eventCode: uniqueValue("event"),
    name: "Incomplete Event",
  }, admin.token);
  const invalidSeats = await api("POST", "/api/events", {
    eventCode: uniqueValue("event"),
    name: "Invalid Seats Event",
    venue: "Test Venue",
    category: "concert",
    startsAt: new Date(Date.now() + 86_400_000).toISOString(),
    ticketPrice: 25,
    availableSeats: -1,
  }, admin.token);
  const invalidPrice = await api("POST", "/api/events", {
    eventCode: uniqueValue("event"),
    name: "Invalid Price Event",
    venue: "Test Venue",
    category: "concert",
    startsAt: new Date(Date.now() + 86_400_000).toISOString(),
    ticketPrice: -1,
    availableSeats: 2,
  }, admin.token);

  assert.equal(missingFields.status, 400);
  assert.equal(invalidSeats.status, 400);
  assert.equal(invalidPrice.status, 400);
});

test("rejects duplicate event codes during creation", async () => {
  const admin = await createAdmin();
  const existing = await createEvent(admin.token);
  const response = await api("POST", "/api/events", {
    eventCode: existing.eventCode,
    name: "Duplicate Code Event",
    venue: "Another Venue",
    category: "concert",
    startsAt: new Date(Date.now() + 172_800_000).toISOString(),
    ticketPrice: 30,
    availableSeats: 5,
  }, admin.token);

  assert.equal(response.status, 409);
  assert.match(response.body.message, /event code|already exists/i);
});

test("the database unique index rejects duplicate event codes", async () => {
  const admin = await createAdmin();
  const event = await createEvent(admin.token);
  const { Event } = getModels();

  await assert.rejects(
    Event.create({
      eventCode: event.eventCode,
      name: "Duplicate Persistence Test",
      venue: "Test Venue",
      category: "concert",
      startsAt: new Date(Date.now() + 172_800_000),
      ticketPrice: 25,
      availableSeats: 2,
    }),
    (error) => error.code === 11000,
  );
});

test("allows an event to retain its own code during update", async () => {
  const admin = await createAdmin();
  const event = await createEvent(admin.token);
  const response = await api("PUT", `/api/events/${event._id}`, {
    eventCode: event.eventCode,
    name: "Updated Event Name",
  }, admin.token);

  assert.equal(response.status, 200);
  assert.equal(response.body.event.eventCode, event.eventCode);
  assert.equal(response.body.event.name, "Updated Event Name");
});

test("rejects changing an event code to one already used by another event", async () => {
  const admin = await createAdmin();
  const first = await createEvent(admin.token);
  const second = await createEvent(admin.token);
  const response = await api("PUT", `/api/events/${first._id}`, {
    eventCode: second.eventCode,
  }, admin.token);

  assert.equal(response.status, 409);
  const { Event } = getModels();
  const unchanged = await Event.findById(first._id);
  assert.equal(unchanged.eventCode, first.eventCode);
});

test("rejects event updates and deletions by a normal user", async () => {
  const admin = await createAdmin();
  const user = await createUser();
  const event = await createEvent(admin.token);

  const update = await api("PUT", `/api/events/${event._id}`, {
    name: "Unauthorized Update",
  }, user.token);
  const deletion = await api("DELETE", `/api/events/${event._id}`, undefined, user.token);

  assert.equal(update.status, 403);
  assert.equal(deletion.status, 403);
});

test("lists only upcoming events and excludes soft-deleted events", async () => {
  const admin = await createAdmin();
  const upcoming = await createEvent(admin.token);
  const past = await createEvent(admin.token, {
    startsAt: new Date(Date.now() - 86_400_000).toISOString(),
  });
  const deleted = await createEvent(admin.token);

  const deletion = await api("DELETE", `/api/events/${deleted._id}`, undefined, admin.token);
  assert.equal(deletion.status, 200);

  const response = await api("GET", "/api/events");
  assert.equal(response.status, 200);
  const eventIds = response.body.events.map((event) => event._id);
  assert.ok(eventIds.includes(upcoming._id));
  assert.ok(!eventIds.includes(past._id));
  assert.ok(!eventIds.includes(deleted._id));
});

test("searches events by name, venue, and category", async () => {
  const admin = await createAdmin();
  const nameFragment = uniqueValue("name");
  const venueFragment = uniqueValue("venue");
  const matching = await createEvent(admin.token, {
    name: `Live ${nameFragment} concert`,
    venue: `Hall ${venueFragment}`,
    category: "concert",
  });
  await createEvent(admin.token, {
    name: "Unrelated Conference",
    venue: "Other Hall",
    category: "conference",
  });

  const byName = await api("GET", `/api/events/search?name=${encodeURIComponent(nameFragment)}`);
  const byVenue = await api("GET", `/api/events/search?venue=${encodeURIComponent(venueFragment)}`);
  const byCategory = await api("GET", "/api/events/search?category=concert");

  assert.ok(byName.body.events.some((event) => event._id === matching._id));
  assert.ok(byVenue.body.events.some((event) => event._id === matching._id));
  assert.ok(byCategory.body.events.some((event) => event._id === matching._id));
});

test("filters events by inclusive date and price ranges", async () => {
  const admin = await createAdmin();
  const startsAt = new Date(Date.now() + 86_400_000);
  const matching = await createEvent(admin.token, {
    startsAt: startsAt.toISOString(),
    ticketPrice: 25,
  });
  const date = startsAt.toISOString().slice(0, 10);
  const byDate = await api(
    "GET",
    `/api/events/search?startDate=${date}&endDate=${date}`,
  );
  const byPrice = await api(
    "GET",
    "/api/events/search?minPrice=25&maxPrice=25",
  );
  const combined = await api(
    "GET",
    `/api/events/search?startDate=${date}&endDate=${date}&minPrice=25&maxPrice=25`,
  );

  assert.equal(byDate.status, 200);
  assert.equal(byPrice.status, 200);
  assert.equal(combined.status, 200);
  assert.ok(byDate.body.events.some((event) => event._id === matching._id));
  assert.ok(byPrice.body.events.some((event) => event._id === matching._id));
  assert.ok(combined.body.events.some((event) => event._id === matching._id));
});

test("rejects invalid search ranges", async () => {
  const response = await api("GET", "/api/events/search?minPrice=50&maxPrice=10");
  assert.equal(response.status, 400);
});

test("allows admins to add a positive whole number of seats", async () => {
  const admin = await createAdmin();
  const event = await createEvent(admin.token, { availableSeats: 3 });
  const response = await api("POST", `/api/events/${event._id}/add-seats`, {
    seats: 4,
  }, admin.token);

  assert.equal(response.status, 200);
  assert.equal(response.body.event.availableSeats, 7);
});

test("rejects invalid seat additions without changing availability", async () => {
  const admin = await createAdmin();
  const event = await createEvent(admin.token, { availableSeats: 3 });
  const { Event } = getModels();

  for (const seats of [0, -1, 1.5, "2", null]) {
    const response = await api("POST", `/api/events/${event._id}/add-seats`, {
      seats,
    }, admin.token);
    assert.equal(response.status, 400, `Expected ${String(seats)} to be rejected`);
  }

  const unchanged = await Event.findById(event._id);
  assert.equal(unchanged.availableSeats, 3);
});

test("rejects seat additions by a normal user and for an unknown event", async () => {
  const admin = await createAdmin();
  const user = await createUser();
  const event = await createEvent(admin.token);

  const forbidden = await api("POST", `/api/events/${event._id}/add-seats`, {
    seats: 1,
  }, user.token);
  const missing = await api("POST", "/api/events/000000000000000000000000/add-seats", {
    seats: 1,
  }, admin.token);

  assert.equal(forbidden.status, 403);
  assert.equal(missing.status, 404);
});
