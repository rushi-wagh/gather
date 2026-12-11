import express from "express";
import { User } from "./models/user.model.js";
import { createAuthMiddleware } from "./middleware/auth.middleware.js";
import { createAuthService } from "./services/auth.service.js";

const jwtSecret = process.env.JWT_SECRET;
const userRepository = {
  findByEmail: (email) => {
    return User.findOne({ email }).select("+passwordHash");
  },
  create: (user) => {
    return User.create(user);
  },
};
const authService = createAuthService({ userRepository, jwtSecret });
const authenticateToken = createAuthMiddleware(jwtSecret);
const app = express();

app.use(express.json({ limit: "10kb" }));

const asyncRoute = (handler) => {
  return (req, res, next) => {
    Promise.resolve(handler(req, res, next)).catch(next);
  };
};

app.post("/api/auth/register", asyncRoute(async (req, res) => {
  const result = await authService.register(req.body);
  res.status(201).json(result);
}));

app.post("/api/auth/login", asyncRoute(async (req, res) => {
  const result = await authService.login(req.body);
  res.status(200).json(result);
}));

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
