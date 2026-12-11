import express from "express";
import {
  addEventSeats,
  bookEvent,
  createEvent,
  deleteEvent,
  listEvents,
  searchEvents,
  updateEvent,
} from "../controllers/event.controller.js";
import { isAllowed, isLoggedIn } from "../middleware/auth.middleware.js";

const router = express.Router();

router.get("/", listEvents);
router.get("/search", searchEvents);
router.post("/", isLoggedIn, isAllowed("ADMIN"), createEvent);
router.put("/:id", isLoggedIn, isAllowed("ADMIN"), updateEvent);
router.delete("/:id", isLoggedIn, isAllowed("ADMIN"), deleteEvent);
router.post("/:id/add-seats", isLoggedIn, isAllowed("ADMIN"), addEventSeats);
router.post("/:id/book", isLoggedIn, bookEvent);

export default router;
