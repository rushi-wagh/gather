import express from "express";
import { getCurrentUser, register, login, logout } from "../controllers/auth.controller.js";
import { isLoggedIn } from "../middleware/auth.middleware.js";

const router = express.Router();

router.post("/register", register);
router.post("/login", login);
router.post("/logout", logout);
router.get("/me", isLoggedIn, getCurrentUser);

export default router;
