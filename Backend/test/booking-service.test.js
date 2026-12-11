import assert from "node:assert/strict";
import test from "node:test";
import {
  BookingServiceError,
  createBookingService,
} from "../src/services/booking.service.js";

const createFixture = () => {
  const event = {
    _id: "event-1",
    startsAt: new Date(Date.now() + 60_000),
    availableSeats: 4,
    ticketPrice: 25,
    deletedAt: null,
  };
  const booking = {
    _id: "booking-1",
    eventId: event._id,
    userId: "user-1",
    tickets: 2,
    totalPrice: 50,
    status: "confirmed",
  };
  const calls = { reserve: 0, restore: 0, create: 0 };
  let bookingStatus = "confirmed";
  const eventRepository = {
    findById: async () => event,
    reserveSeats: async (_id, tickets) => {
      calls.reserve += 1;
      if (event.availableSeats < tickets) {
        return null;
      }
      event.availableSeats -= tickets;
      return event;
    },
    restoreSeats: async (_id, tickets) => {
      calls.restore += 1;
      event.availableSeats += tickets;
      return event;
    },
  };
  const bookingRepository = {
    create: async (input) => {
      calls.create += 1;
      return { ...booking, ...input };
    },
    findById: async () => ({ ...booking, status: bookingStatus }),
    cancelIfConfirmed: async () => {
      if (bookingStatus !== "confirmed") {
        return null;
      }
      bookingStatus = "cancelled";
      return { ...booking, status: bookingStatus };
    },
    restoreConfirmedStatus: async () => {
      bookingStatus = "confirmed";
    },
  };

  return {
    service: createBookingService({ bookingRepository, eventRepository }),
    event,
    calls,
    eventRepository,
  };
};

test("reserves seats and records the price at booking time", async () => {
  const { service, event, calls } = createFixture();

  const booking = await service.create({
    eventId: event._id,
    userId: "user-1",
    tickets: 2,
  });

  assert.equal(booking.totalPrice, 50);
  assert.equal(event.availableSeats, 2);
  assert.deepEqual(calls, { reserve: 1, restore: 0, create: 1 });
});

test("uses the event price returned by the atomic seat reservation", async () => {
  const { service, event, eventRepository } = createFixture();
  eventRepository.reserveSeats = async (_id, tickets) => {
    event.availableSeats -= tickets;
    event.ticketPrice = 35;
    return event;
  };

  const booking = await service.create({
    eventId: event._id,
    userId: "user-1",
    tickets: 2,
  });

  assert.equal(booking.totalPrice, 70);
});

test("rejects invalid quantities before touching event availability", async () => {
  const { service, calls } = createFixture();

  await assert.rejects(
    service.create({ eventId: "event-1", userId: "user-1", tickets: "2" }),
    { name: "BookingServiceError", statusCode: 400 },
  );
  assert.equal(calls.reserve, 0);
  assert.equal(calls.create, 0);
});

test("rejects a reservation lost to a concurrent seat update", async () => {
  const { service, eventRepository, event } = createFixture();
  eventRepository.reserveSeats = async () => null;
  const result = await service.create({
    eventId: event._id,
    userId: "user-1",
    tickets: 1,
  }).then(() => null, (error) => error);

  assert.ok(result instanceof BookingServiceError);
  assert.equal(result.statusCode, 409);
});

test("a cancellation race restores seats only for the winning request", async () => {
  const { service, event, calls } = createFixture();
  event.availableSeats = 2;
  const results = await Promise.allSettled([
    service.cancel({ bookingId: "booking-1", userId: "user-1" }),
    service.cancel({ bookingId: "booking-1", userId: "user-1" }),
  ]);

  assert.deepEqual(results.map(({ status }) => status).sort(), ["fulfilled", "rejected"]);
  assert.equal(event.availableSeats, 4);
  assert.equal(calls.restore, 1);
});
