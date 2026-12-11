import { isValidTicketQuantity } from "../validators/ticket-quantity.js";

export class BookingServiceError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.name = "BookingServiceError";
    this.statusCode = statusCode;
  }
}

const isSameId = (first, second) => String(first) === String(second);

export const createBookingService = ({ bookingRepository, eventRepository }) => ({
  create: async ({ eventId, userId, tickets } = {}) => {
    if (!isValidTicketQuantity(tickets)) {
      throw new BookingServiceError("Tickets must be a positive whole number", 400);
    }

    const event = await eventRepository.findById(eventId);
    if (!event || event.deletedAt) {
      throw new BookingServiceError("Event not found", 404);
    }

    const now = new Date();
    if (event.startsAt <= now || event.availableSeats < tickets) {
      throw new BookingServiceError("This event is no longer available for booking", 409);
    }
    const reservedEvent = await eventRepository.reserveSeats(eventId, tickets, now);
    if (!reservedEvent) {
      throw new BookingServiceError("This event is no longer available for booking", 409);
    }

    const totalPrice = reservedEvent.ticketPrice * tickets;
    if (!Number.isFinite(totalPrice)) {
      await eventRepository.restoreSeats(eventId, tickets);
      throw new BookingServiceError("The booking total is invalid", 400);
    }

    try {
      return await bookingRepository.create({
        eventId,
        userId,
        tickets,
        totalPrice,
      });
    } catch (error) {
      await eventRepository.restoreSeats(eventId, tickets);
      throw error;
    }
  },

  listForUser: async (userId) => bookingRepository.findByUserId(userId),

  cancel: async ({ bookingId, userId } = {}) => {
    const booking = await bookingRepository.findById(bookingId);
    if (!booking) {
      throw new BookingServiceError("Booking not found", 404);
    }
    if (!isSameId(booking.userId, userId)) {
      throw new BookingServiceError("You cannot cancel this booking", 403);
    }
    if (booking.status !== "confirmed") {
      throw new BookingServiceError("This booking cannot be cancelled", 409);
    }

    const event = await eventRepository.findById(booking.eventId);
    if (!event || event.startsAt <= new Date()) {
      throw new BookingServiceError("This booking can no longer be cancelled", 409);
    }

    const cancelled = await bookingRepository.cancelIfConfirmed(bookingId, userId);
    if (!cancelled) {
      throw new BookingServiceError("This booking cannot be cancelled", 409);
    }

    try {
      const restored = await eventRepository.restoreSeats(booking.eventId, booking.tickets);
      if (!restored) {
        throw new Error("Unable to restore event seats for the cancelled booking");
      }
    } catch (error) {
      await bookingRepository.restoreConfirmedStatus(bookingId);
      throw error;
    }

    return cancelled;
  },
});
