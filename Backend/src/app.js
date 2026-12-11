import express from "express";
import { User } from "./models/user.model.js";
import { Event } from "./models/event.model.js";
import { Booking } from "./models/booking.model.js";
import { createAuthMiddleware } from "./middleware/auth.middleware.js";
import { asyncRoute } from "./middleware/async-route.middleware.js";
import { createAuthController } from "./controllers/auth.controller.js";
import { createEventController } from "./controllers/event.controller.js";
import { createBookingController } from "./controllers/booking.controller.js";
import { createAuthRouter } from "./routes/auth.routes.js";
import { createEventRouter } from "./routes/event.routes.js";
import { createBookingRouter } from "./routes/booking.routes.js";
import { createAuthService } from "./services/auth.service.js";
import { createEventService } from "./services/event.service.js";
import { createBookingService } from "./services/booking.service.js";
import { createEventRepository } from "./repositories/event.repository.js";
import { createBookingRepository } from "./repositories/booking.repository.js";

const jwtSecret = process.env.JWT_SECRET;
const userRepository = {
  findByEmail: (email) => {
    return User.findOne({ email }).select("+password");
  },
  create: (user) => {
    return User.create(user);
  },
};
const authService = createAuthService({ userRepository, jwtSecret });
const eventRepository = createEventRepository(Event);
const bookingRepository = createBookingRepository(Booking);
const eventService = createEventService(eventRepository);
const bookingService = createBookingService({ bookingRepository, eventRepository });
const authController = createAuthController(authService);
const eventController = createEventController({ eventService, bookingService });
const bookingController = createBookingController(bookingService);
const authenticateToken = createAuthMiddleware(jwtSecret);
const app = express();

app.use(express.json({ limit: "10kb" }));
app.use("/api/auth", createAuthRouter({ authController, asyncRoute }));
app.use("/api/events", createEventRouter({
  eventController,
  authenticateToken,
  asyncRoute,
}));
app.use("/api/bookings", createBookingRouter({
  bookingController,
  authenticateToken,
  asyncRoute,
}));

app.use((req, res) => {
  res.status(404).json({ message: "Not found" });
});

app.use((error, req, res, next) => {
  if (res.headersSent) {
    return next(error);
  }

  if (error instanceof SyntaxError && Object.hasOwn(error, "body")) {
    return res.status(400).json({ message: "Invalid JSON request body" });
  }

  const statusCode = Number.isInteger(error.statusCode)
    ? error.statusCode
    : error.name === "ValidationError" || error.name === "CastError" ? 400 : 500;
  if (statusCode >= 500) {
    console.error(error);
  }
  return res.status(statusCode).json({
    message: statusCode >= 500 ? "Internal server error" : error.message,
  });
});

export default app;
