import { bookingService } from "../services/api-services.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";

export const listMyBookings = asyncHandler(async (req, res) => {
  if (!req.auth?.sub) {
    throw new ApiError(401, "User is required");
  }
  const bookings = await bookingService.listForUser(req.auth.sub);
  return new ApiResponse(200, "Bookings fetched successfully", { bookings }).send(res);
});

export const cancelBooking = asyncHandler(async (req, res) => {
  if (!req.auth?.sub) {
    throw new ApiError(401, "User is required");
  }
  const booking = await bookingService.cancel({
    bookingId: req.params.id,
    userId: req.auth.sub,
  });
  return new ApiResponse(200, "Booking cancelled successfully", { booking }).send(res);
});
