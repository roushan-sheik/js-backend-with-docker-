import express from "express";
import {
  createAccount,
  userLogin,
  adminLogin,
  logout,
  forgotPassword,
  verifyOtp,
  resetPassword,
  getCurrentUser,
  changePassword,
  getRecipePreferences,
  updateProfile,
  refreshToken,
  verifyEmail,
  resendVerificationCode,
} from "../../controllers/operations/auth.controller.js";
import { protect } from "../../middlewares/auth.middleware.js";
import {
  loginLimiter,
  publicApiLimiter,
} from "../../middlewares/limiter.middleware.js";
import { validate } from "../../middlewares/zod.middleware.js";
import {
  registerSchema,
  loginSchema,
  changePasswordSchema,
  resetPasswordSchema,
  forgotPasswordSchema,
  verifyOtpSchema,
  updateProfileSchema,
  verifyEmailSchema,
  resendVerificationSchema,
} from "../../validators/operations/auth.validator.js";
import { avatarUpload } from "../../middlewares/multer.middleware.js";

const router = express.Router();

// ==========================================
// Public Routes (No Authentication Required)
// ==========================================

// Registration
router.post(
  "/register",
  publicApiLimiter,
  avatarUpload.single("avatar"),
  validate(registerSchema),
  createAccount
);

// Email Verification
router.post(
  "/verify-email",
  publicApiLimiter,
  validate(verifyEmailSchema),
  verifyEmail
);

// Resend Verification Code
router.post(
  "/resend-verification",
  publicApiLimiter,
  validate(resendVerificationSchema),
  resendVerificationCode
);

// Login routes
router.post("/login", loginLimiter, validate(loginSchema), userLogin);
router.post("/admin/login", loginLimiter, validate(loginSchema), adminLogin);

// Password recovery
router.post(
  "/forgot-password",
  publicApiLimiter,
  validate(forgotPasswordSchema),
  forgotPassword
);
router.post(
  "/verify-otp",
  publicApiLimiter,
  validate(verifyOtpSchema),
  verifyOtp
);
router.post(
  "/reset-password",
  publicApiLimiter,
  validate(resetPasswordSchema),
  resetPassword
);

// ==========================================
// Protected Routes (Authentication Required)
// ==========================================

// Logout
router.post("/logout", protect, logout);

// Refresh token
router.post("/refresh-token", publicApiLimiter, refreshToken);

// Get current user
router.get("/me", protect, getCurrentUser);

// Change password
router.put(
  "/change-password",
  protect,
  validate(changePasswordSchema),
  changePassword
);

// Update profile
router.put("/profile", protect, validate(updateProfileSchema), updateProfile);

// Get recipe preferences
router.get("/recipe-preferences", protect, getRecipePreferences);

export default router;
