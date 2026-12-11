import { eventService, bookingService } from "../services/api-services.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";

export const listEvents = asyncHandler(async (_req, res) => {
  const events = await eventService.listUpcoming();
  return new ApiResponse(200, "Events fetched successfully", { events }).send(res);
});

export const searchEvents = asyncHandler(async (req, res) => {
  const events = await eventService.search(req.query);
  return new ApiResponse(200, "Events fetched successfully", { events }).send(res);
});

export const createEvent = asyncHandler(async (req, res) => {
  const event = await eventService.create(req.body);
  return new ApiResponse(201, "Event created successfully", { event }).send(res);
});

export const updateEvent = asyncHandler(async (req, res) => {
  const event = await eventService.update(req.params.id, req.body);
  return new ApiResponse(200, "Event updated successfully", { event }).send(res);
});

export const deleteEvent = asyncHandler(async (req, res) => {
  await eventService.delete(req.params.id);
  return new ApiResponse(200, "Event deleted", { message: "Event deleted" }).send(res);
});

export const addEventSeats = asyncHandler(async (req, res) => {
  const event = await eventService.addSeats(req.params.id, req.body?.seats);
  return new ApiResponse(200, "Seats added successfully", { event }).send(res);
});

export const bookEvent = asyncHandler(async (req, res) => {
  if (!req.auth?.sub) {
    throw new ApiError(401, "User is required");
  }
  const booking = await bookingService.create({
    eventId: req.params.id,
    userId: req.auth.sub,
    tickets: req.body?.tickets,
  });
  return new ApiResponse(201, "Booking created successfully", { booking }).send(res);
});
