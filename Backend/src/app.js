import express from "express";
import { User } from "./models/user.model.js";
import { createAuthMiddleware } from "./middleware/auth.middleware.js";
import { asyncRoute } from "./middleware/async-route.middleware.js";
import { createAuthController } from "./controllers/auth.controller.js";
import { createAuthRouter } from "./routes/auth.routes.js";
import { createAuthService } from "./services/auth.service.js";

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
const authController = createAuthController(authService);
const authenticateToken = createAuthMiddleware(jwtSecret);
const app = express();

app.use(express.json({ limit: "10kb" }));
app.use("/api/auth", createAuthRouter({ authController, asyncRoute }));

app.use("/api/events", authenticateToken);
app.use("/api/bookings", authenticateToken);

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

  const statusCode = Number.isInteger(error.statusCode) ? error.statusCode : 500;
  if (statusCode >= 500) {
    console.error(error);
  }
  return res.status(statusCode).json({
    message: statusCode >= 500 ? "Internal server error" : error.message,
  });
});

export default app;
