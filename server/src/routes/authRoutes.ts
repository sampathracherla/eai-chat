import { Router } from "express";
import {
  register,
  login,
  refreshToken,
  logout,
  getProfile,
  searchUsers,
} from "../controllers/authController";
import { authenticate } from "../middleware/auth";
import {
  validate,
  registerSchema,
  loginSchema,
} from "../middleware/validation";
import { authLimiter } from "../middleware/rateLimit";

const router = Router();

router.post("/register", authLimiter, validate(registerSchema), register);
router.post("/login", authLimiter, validate(loginSchema), login);
router.post("/refresh-token", refreshToken);
router.post("/logout", authenticate, logout);
router.get("/profile", authenticate, getProfile);
router.get("/users/search", authenticate, searchUsers);

export default router;
