import express from "express";
import {
  getProfile,
  updateProfile,
  updateBasicProfile,
  updateAddress,
  updateJobProfile,
  uploadAvatar,
  deleteAvatar,
  uploadResume,
  getResumeUploads,
  deleteResume,
  getProfileCompletion,
  getPublicProfile,
} from "../../controllers/operations/profile.controller.js";
import { protect, authorize } from "../../middlewares/auth.middleware.js";
import { publicApiLimiter } from "../../middlewares/limiter.middleware.js";
import {
  avatarUpload,
  resumeUpload,
} from "../../middlewares/multer.middleware.js";
import { validate } from "../../middlewares/zod.middleware.js";
import {
  updateProfileSchema,
  updateBasicProfileSchema,
  updateAddressSchema,
  updateJobProfileSchema,
} from "../../validators/operations/profile.validator.js";

const router = express.Router();

// ==========================================
// Protected Routes (Authentication Required)
// ==========================================

// All routes require authentication
router.use(protect);

// ==========================================
// Profile Management Routes
// ==========================================

// Get complete user profile
router.get("/", publicApiLimiter, getProfile);

// Update complete profile (all sections)
router.put("/", publicApiLimiter, validate(updateProfileSchema), updateProfile);

// Update basic profile information
router.put(
  "/basic",
  publicApiLimiter,
  validate(updateBasicProfileSchema),
  updateBasicProfile
);

// Update address information
router.put(
  "/address",
  publicApiLimiter,
  validate(updateAddressSchema),
  updateAddress
);

// Update job profile information
router.put(
  "/job",
  publicApiLimiter,
  validate(updateJobProfileSchema),
  updateJobProfile
);

// Get profile completion percentage
router.get("/completion", publicApiLimiter, getProfileCompletion);

// ==========================================
// Avatar Management Routes
// ==========================================

// Upload/update avatar
router.post(
  "/avatar",
  publicApiLimiter,
  avatarUpload.single("avatar"),
  uploadAvatar
);

// Delete avatar
router.delete("/avatar", publicApiLimiter, deleteAvatar);

// ==========================================
// Resume Management Routes
// ==========================================

// Upload resume
router.post(
  "/resume",
  publicApiLimiter,
  resumeUpload.single("resume"),
  uploadResume
);

// Get all resume uploads
router.get("/resumes", publicApiLimiter, getResumeUploads);

// Delete specific resume
router.delete("/resume/:resumeId", publicApiLimiter, deleteResume);

// ==========================================
// Public Profile Routes (Limited Access)
// ==========================================

// Get public profile (for recruiters/admins)
router.get(
  "/public/:userId",
  publicApiLimiter,
  authorize("RECRUITER", "ADMIN", "SUPER_ADMIN"),
  getPublicProfile
);

export default router;
