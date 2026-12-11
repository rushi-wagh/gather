import express from "express";
import { cancelBooking, listMyBookings } from "../controllers/booking.controller.js";
import { isLoggedIn } from "../middleware/auth.middleware.js";

const router = express.Router();
router.use(isLoggedIn);

router.get("/me", listMyBookings);
router.post("/:id/cancel", cancelBooking);

export default router;
