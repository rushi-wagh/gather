import { User } from "../models/user.model.js";
import { Event } from "../models/event.model.js";
import { Booking } from "../models/booking.model.js";
import { createAuthService } from "./auth.service.js";
import { createEventService } from "./event.service.js";
import { createBookingService } from "./booking.service.js";
import { createEventRepository } from "../repositories/event.repository.js";
import { createBookingRepository } from "../repositories/booking.repository.js";

const userRepository = {
  findByEmail: (email) => User.findOne({ email }).select("+password"),
  findById: (id) => User.findById(id),
  create: (user) => User.create(user),
};

export const authService = createAuthService({
  userRepository,
  jwtSecret: process.env.JWT_SECRET,
});

export const eventRepository = createEventRepository(Event);
export const bookingRepository = createBookingRepository(Booking);
export const eventService = createEventService(eventRepository);
export const bookingService = createBookingService({ bookingRepository, eventRepository });
