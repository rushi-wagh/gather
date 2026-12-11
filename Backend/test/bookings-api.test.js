import assert from "node:assert/strict";
import test from "node:test";
import { setupApiTest } from "./helpers/api-test-context.js";

const { api, createAdmin, createEvent, createUser, getModels } = setupApiTest();

test("books tickets, decrements availability, and records the booking", async () => {
  const admin = await createAdmin();
  const user = await createUser();
  const event = await createEvent(admin.token, { availableSeats: 6, ticketPrice: 20 });
  const response = await api("POST", `/api/events/${event._id}/book`, {
    tickets: 2,
  }, user.token);

  assert.equal(response.status, 201);
  assert.equal(response.body.booking.tickets, 2);
  assert.equal(response.body.booking.totalPrice, 40);
  assert.equal(response.body.booking.status, "confirmed");

  const { Booking, Event } = getModels();
  const savedBooking = await Booking.findById(response.body.booking._id);
  const savedEvent = await Event.findById(event._id);
  assert.equal(savedBooking.userId.toString(), user.user._id);
  assert.equal(savedBooking.eventId.toString(), event._id);
  assert.ok(savedBooking.bookedAt instanceof Date);
  assert.equal(savedEvent.availableSeats, 4);
});

test("rejects invalid ticket quantities without changing seats or creating a booking", async () => {
  const admin = await createAdmin();
  const user = await createUser();
  const event = await createEvent(admin.token, { availableSeats: 5 });
  const { Booking, Event } = getModels();

  for (const tickets of [0, -1, 1.5, "2", null, {}]) {
    const response = await api("POST", `/api/events/${event._id}/book`, {
      tickets,
    }, user.token);
    assert.equal(response.status, 400, `Expected ${String(tickets)} to be rejected`);
  }

  const savedEvent = await Event.findById(event._id);
  const bookingCount = await Booking.countDocuments({ eventId: event._id });
  assert.equal(savedEvent.availableSeats, 5);
  assert.equal(bookingCount, 0);
});

test("rejects bookings that exceed availability without overselling", async () => {
  const admin = await createAdmin();
  const user = await createUser();
  const event = await createEvent(admin.token, { availableSeats: 2 });
  const response = await api("POST", `/api/events/${event._id}/book`, {
    tickets: 3,
  }, user.token);

  assert.equal(response.status, 409);
  const { Booking, Event } = getModels();
  assert.equal((await Event.findById(event._id)).availableSeats, 2);
  assert.equal(await Booking.countDocuments({ eventId: event._id }), 0);
});

test("requires authentication and rejects bookings for unknown events", async () => {
  const user = await createUser();
  const unauthenticated = await api("POST", "/api/events/000000000000000000000000/book", {
    tickets: 1,
  });
  const missingEvent = await api("POST", "/api/events/000000000000000000000000/book", {
    tickets: 1,
  }, user.token);

  assert.equal(unauthenticated.status, 401);
  assert.equal(missingEvent.status, 404);
});

test("rejects bookings for events that have already started", async () => {
  const admin = await createAdmin();
  const user = await createUser();
  const event = await createEvent(admin.token, {
    startsAt: new Date(Date.now() - 60_000).toISOString(),
  });
  const response = await api("POST", `/api/events/${event._id}/book`, {
    tickets: 1,
  }, user.token);

  assert.equal(response.status, 409);
});

test("rejects bookings for soft-deleted events", async () => {
  const admin = await createAdmin();
  const user = await createUser();
  const event = await createEvent(admin.token);
  const deletion = await api("DELETE", `/api/events/${event._id}`, undefined, admin.token);
  const response = await api("POST", `/api/events/${event._id}/book`, {
    tickets: 1,
  }, user.token);

  assert.equal(deletion.status, 200);
  assert.equal(response.status, 409);
});

test("soft-deleting an event preserves its existing booking history", async () => {
  const admin = await createAdmin();
  const user = await createUser();
  const event = await createEvent(admin.token);
  const booking = await api("POST", `/api/events/${event._id}/book`, {
    tickets: 1,
  }, user.token);

  const deletion = await api("DELETE", `/api/events/${event._id}`, undefined, admin.token);
  const history = await api("GET", "/api/bookings/me", undefined, user.token);
  const { Booking, Event } = getModels();
  const savedEvent = await Event.findById(event._id);
  const savedBooking = await Booking.findById(booking.body.booking._id);

  assert.equal(deletion.status, 200);
  assert.ok(savedEvent.deletedAt instanceof Date);
  assert.ok(savedBooking);
  assert.ok(history.body.bookings.some((item) => item._id === booking.body.booking._id));
});

test("preserves the booking total when the event price changes later", async () => {
  const admin = await createAdmin();
  const user = await createUser();
  const event = await createEvent(admin.token, { ticketPrice: 15 });
  const bookingResponse = await api("POST", `/api/events/${event._id}/book`, {
    tickets: 3,
  }, user.token);
  const update = await api("PUT", `/api/events/${event._id}`, {
    ticketPrice: 50,
  }, admin.token);

  assert.equal(bookingResponse.status, 201);
  assert.equal(update.status, 200);
  const { Booking } = getModels();
  const savedBooking = await Booking.findById(bookingResponse.body.booking._id);
  assert.equal(savedBooking.totalPrice, 45);
});

test("returns only the authenticated user's bookings, including cancelled history", async () => {
  const admin = await createAdmin();
  const firstUser = await createUser();
  const secondUser = await createUser();
  const firstEvent = await createEvent(admin.token);
  const secondEvent = await createEvent(admin.token);
  const firstBooking = await api("POST", `/api/events/${firstEvent._id}/book`, {
    tickets: 1,
  }, firstUser.token);
  const secondBooking = await api("POST", `/api/events/${secondEvent._id}/book`, {
    tickets: 1,
  }, secondUser.token);
  const cancellation = await api(
    "POST",
    `/api/bookings/${firstBooking.body.booking._id}/cancel`,
    undefined,
    firstUser.token,
  );
  const history = await api("GET", "/api/bookings/me", undefined, firstUser.token);

  assert.equal(secondBooking.status, 201);
  assert.equal(cancellation.status, 200);
  assert.equal(history.status, 200);
  assert.ok(history.body.bookings.some((booking) => (
    booking._id === firstBooking.body.booking._id
    && booking.status === "cancelled"
    && booking.eventId.name === firstEvent.name
  )));
  assert.ok(!history.body.bookings.some((booking) => (
    booking.userId === secondUser.user._id
  )));
});

test("allows the owner to cancel before the event starts and restores seats", async () => {
  const admin = await createAdmin();
  const user = await createUser();
  const event = await createEvent(admin.token, { availableSeats: 4 });
  const booking = await api("POST", `/api/events/${event._id}/book`, {
    tickets: 2,
  }, user.token);
  const cancellation = await api(
    "POST",
    `/api/bookings/${booking.body.booking._id}/cancel`,
    undefined,
    user.token,
  );

  assert.equal(cancellation.status, 200);
  assert.equal(cancellation.body.booking.status, "cancelled");
  const { Event } = getModels();
  assert.equal((await Event.findById(event._id)).availableSeats, 4);
});

test("prevents a different user from cancelling someone else's booking", async () => {
  const admin = await createAdmin();
  const owner = await createUser();
  const otherUser = await createUser();
  const event = await createEvent(admin.token);
  const booking = await api("POST", `/api/events/${event._id}/book`, {
    tickets: 1,
  }, owner.token);
  const response = await api(
    "POST",
    `/api/bookings/${booking.body.booking._id}/cancel`,
    undefined,
    otherUser.token,
  );

  assert.equal(response.status, 403);
});

test("rejects cancellation after the event starts without restoring seats", async () => {
  const admin = await createAdmin();
  const user = await createUser();
  const event = await createEvent(admin.token, {
    startsAt: new Date(Date.now() + 60_000).toISOString(),
    availableSeats: 3,
  });
  const booking = await api("POST", `/api/events/${event._id}/book`, {
    tickets: 1,
  }, user.token);

  const { Event } = getModels();
  await Event.updateOne({ _id: event._id }, {
    $set: { startsAt: new Date(Date.now() - 1_000) },
  });

  const response = await api(
    "POST",
    `/api/bookings/${booking.body.booking._id}/cancel`,
    undefined,
    user.token,
  );

  assert.equal(response.status, 409);
  assert.equal((await Event.findById(event._id)).availableSeats, 2);
});

test("does not restore seats twice when a booking is cancelled twice", async () => {
  const admin = await createAdmin();
  const user = await createUser();
  const event = await createEvent(admin.token, { availableSeats: 3 });
  const booking = await api("POST", `/api/events/${event._id}/book`, {
    tickets: 1,
  }, user.token);
  const path = `/api/bookings/${booking.body.booking._id}/cancel`;

  const first = await api("POST", path, undefined, user.token);
  const second = await api("POST", path, undefined, user.token);

  assert.equal(first.status, 200);
  assert.equal(second.status, 409);
  const { Event } = getModels();
  assert.equal((await Event.findById(event._id)).availableSeats, 3);
});

test("allows an eligible booking to be cancelled after its event is soft-deleted", async () => {
  const admin = await createAdmin();
  const user = await createUser();
  const event = await createEvent(admin.token, { availableSeats: 3 });
  const booking = await api("POST", `/api/events/${event._id}/book`, {
    tickets: 1,
  }, user.token);
  const deletion = await api("DELETE", `/api/events/${event._id}`, undefined, admin.token);
  const cancellation = await api(
    "POST",
    `/api/bookings/${booking.body.booking._id}/cancel`,
    undefined,
    user.token,
  );

  assert.equal(deletion.status, 200);
  assert.equal(cancellation.status, 200);
  const { Event } = getModels();
  assert.equal((await Event.findById(event._id)).availableSeats, 3);
});

test("rejects cancellation for an unknown booking", async () => {
  const user = await createUser();
  const response = await api(
    "POST",
    "/api/bookings/000000000000000000000000/cancel",
    undefined,
    user.token,
  );

  assert.equal(response.status, 404);
});

test("allows only one of two concurrent bookings that together exceed availability", async () => {
  const admin = await createAdmin();
  const firstUser = await createUser();
  const secondUser = await createUser();
  const event = await createEvent(admin.token, { availableSeats: 5 });

  const responses = await Promise.all([
    api("POST", `/api/events/${event._id}/book`, { tickets: 4 }, firstUser.token),
    api("POST", `/api/events/${event._id}/book`, { tickets: 4 }, secondUser.token),
  ]);

  assert.deepEqual(responses.map((response) => response.status).sort(), [201, 409]);
  const { Booking, Event } = getModels();
  assert.equal((await Event.findById(event._id)).availableSeats, 1);
  assert.equal(await Booking.countDocuments({ eventId: event._id, status: "confirmed" }), 1);
});

test("does not oversell when many booking requests race", async () => {
  const admin = await createAdmin();
  const users = await Promise.all(Array.from({ length: 6 }, () => createUser()));
  const event = await createEvent(admin.token, { availableSeats: 4 });

  const responses = await Promise.all(users.map((user) => (
    api("POST", `/api/events/${event._id}/book`, { tickets: 1 }, user.token)
  )));

  const { Booking, Event } = getModels();
  const savedEvent = await Event.findById(event._id);
  const confirmedCount = await Booking.countDocuments({
    eventId: event._id,
    status: "confirmed",
  });
  assert.ok(savedEvent.availableSeats >= 0);
  assert.equal(savedEvent.availableSeats, 4 - confirmedCount);
  assert.equal(confirmedCount, 4);
  assert.equal(responses.filter((response) => response.status === 201).length, 4);
});

test("restores seats only once when cancellation requests race", async () => {
  const admin = await createAdmin();
  const user = await createUser();
  const event = await createEvent(admin.token, { availableSeats: 3 });
  const booking = await api("POST", `/api/events/${event._id}/book`, {
    tickets: 2,
  }, user.token);
  const path = `/api/bookings/${booking.body.booking._id}/cancel`;

  const responses = await Promise.all([
    api("POST", path, undefined, user.token),
    api("POST", path, undefined, user.token),
  ]);

  assert.deepEqual(responses.map((response) => response.status).sort(), [200, 409]);
  const { Event } = getModels();
  assert.equal((await Event.findById(event._id)).availableSeats, 3);
});
