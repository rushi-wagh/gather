import express from "express";

export const createBookingRouter = ({
  bookingController,
  authenticateToken,
  asyncRoute,
}) => {
  const router = express.Router();
  router.use(authenticateToken);

  router.get("/me", asyncRoute(bookingController.listMine));
  router.post("/:id/cancel", asyncRoute(bookingController.cancel));

  return router;
};
