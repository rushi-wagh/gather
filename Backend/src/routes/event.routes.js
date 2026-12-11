import express from "express";

const requireAdmin = (req, res, next) => {
  if (req.auth.role !== "admin") {
    return res.status(403).json({ message: "Admin access required" });
  }
  return next();
};

export const createEventRouter = ({
  eventController,
  authenticateToken,
  asyncRoute,
}) => {
  const router = express.Router();

  router.get("/", asyncRoute(eventController.list));
  router.get("/search", asyncRoute(eventController.search));
  router.post("/", authenticateToken, requireAdmin, asyncRoute(eventController.create));
  router.put("/:id", authenticateToken, requireAdmin, asyncRoute(eventController.update));
  router.delete("/:id", authenticateToken, requireAdmin, asyncRoute(eventController.delete));
  router.post(
    "/:id/add-seats",
    authenticateToken,
    requireAdmin,
    asyncRoute(eventController.addSeats),
  );
  router.post("/:id/book", authenticateToken, asyncRoute(eventController.book));

  return router;
};
