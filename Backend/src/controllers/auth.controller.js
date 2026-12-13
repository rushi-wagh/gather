import { authService } from "../services/api-services.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";

const authCookieOptions = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: (process.env.COOKIE_SAME_SITE || "lax").toLowerCase(),
  path: "/",
});

export const getCurrentUser = asyncHandler(async (req, res) => {
  if (!req.auth?.sub) {
    throw new ApiError(401, "User is required");
  }
  const result = await authService.getCurrentUser(req.auth.sub);
  return new ApiResponse(200, "Current user fetched successfully", result).send(res);
});

export const createLoginController = (service) => asyncHandler(async (req, res) => {
  const { token, user } = await service.login(req.body);
  res.cookie("token", token, {
    ...authCookieOptions(),
    maxAge: 60 * 60 * 1000,
  });
  return new ApiResponse(200, "Login successful", { user }).send(res);
});

export const register = asyncHandler(async (req, res) => {
  const result = await authService.register(req.body);
  return new ApiResponse(201, "Registration successful", result).send(res);
});

export const logout = asyncHandler(async (_req, res) => {
  res.clearCookie("token", authCookieOptions());
  return new ApiResponse(200, "Logout successful", { message: "Logout successful" }).send(res);
});

export const login = createLoginController(authService);
