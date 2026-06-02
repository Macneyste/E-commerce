import { Router } from "express";
import {
  forgotPassword,
  login,
  logout,
  me,
  refresh,
  register,
  resetPassword,
  updateProfile
} from "../controllers/authController.js";
import { protect } from "../middleware/auth.js";
import { loginLimiter } from "../middleware/rateLimit.js";
import { loginSchema, registerSchema, updateProfileSchema, validate } from "../middleware/validation.js";

const router = Router();

router.post("/register", validate(registerSchema), register);
router.post("/login", loginLimiter, validate(loginSchema), login);
router.get("/me", protect, me);
router.patch("/profile", protect, validate(updateProfileSchema), updateProfile);
router.post("/logout", logout);
router.post("/refresh", refresh);
router.post("/forgot-password", forgotPassword);
router.post("/reset-password", resetPassword);

export default router;
