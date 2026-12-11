import express from "express";

export const createAuthRouter = ({ authController, asyncRoute }) => {
  const router = express.Router();

  router.post("/register", asyncRoute(authController.register));
  router.post("/login", asyncRoute(authController.login));

  return router;
};
