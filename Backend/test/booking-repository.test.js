import assert from "node:assert/strict";
import test from "node:test";
import { createBookingRepository } from "../src/repositories/booking.repository.js";

test("booking history populates only the event details needed by the user interface", async () => {
  const expectedBookings = [{ _id: "booking-1" }];
  const calls = [];
  const query = {
    sort: (sort) => {
      calls.push(["sort", sort]);
      return query;
    },
    populate: (path, fields) => {
      calls.push(["populate", path, fields]);
      return Promise.resolve(expectedBookings);
    },
  };
  const repository = createBookingRepository({
    find: (criteria) => {
      calls.push(["find", criteria]);
      return query;
    },
  });

  const bookings = await repository.findByUserId("user-1");

  assert.equal(bookings, expectedBookings);
  assert.deepEqual(calls, [
    ["find", { userId: "user-1" }],
    ["sort", { bookedAt: -1 }],
    ["populate", "eventId", "name venue category startsAt ticketPrice"],
  ]);
});
