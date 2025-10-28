import express from "express";
import {
  createDummyReview,
  getAllDummyReviews,
  getDummyReviewById,
  updateDummyReview,
  deleteDummyReview,
  assignReviewToCourse,
  unassignReviewFromCourse,
  getDummyReviewsByCourse,
  toggleActiveStatus,
  getDummyReviewStats,
} from "../../controllers/operations/dummy-review.controller.js";
import { protect, isAdmin } from "../../middlewares/auth.middleware.js";
import {
  publicApiLimiter,
  adminLimiter,
} from "../../middlewares/limiter.middleware.js";
import { avatarUpload } from "../../middlewares/multer.middleware.js";
import { validate } from "../../middlewares/zod.middleware.js";
import {
  createDummyReviewSchema,
  updateDummyReviewSchema,
  assignReviewSchema,
} from "../../validators/operations/dummy-review.validator.js";

const router = express.Router();

// ==========================================
// PUBLIC ROUTES
// ==========================================

// Get dummy reviews by course
router.get("/course/:courseId", publicApiLimiter, getDummyReviewsByCourse);

// ==========================================
// ADMIN ROUTES
// ==========================================

// Create dummy review
router.post(
  "/",
  protect,
  isAdmin,
  adminLimiter,
  avatarUpload.single("userAvatar"),
  validate(createDummyReviewSchema),
  createDummyReview
);

// Get all dummy reviews
router.get("/", protect, isAdmin, adminLimiter, getAllDummyReviews);

// Get statistics
router.get("/admin/stats", protect, isAdmin, adminLimiter, getDummyReviewStats);

// Get dummy review by ID
router.get("/:id", protect, isAdmin, adminLimiter, getDummyReviewById);

// Update dummy review
router.put(
  "/:id",
  protect,
  isAdmin,
  adminLimiter,
  avatarUpload.single("userAvatar"),
  validate(updateDummyReviewSchema),
  updateDummyReview
);

// Delete dummy review
router.delete("/:id", protect, isAdmin, adminLimiter, deleteDummyReview);

// Assign review to course
router.patch(
  "/:id/assign",
  protect,
  isAdmin,
  adminLimiter,
  validate(assignReviewSchema),
  assignReviewToCourse
);

// Unassign review from course
router.patch(
  "/:id/unassign",
  protect,
  isAdmin,
  adminLimiter,
  unassignReviewFromCourse
);

// Toggle active status
router.patch(
  "/:id/toggle-active",
  protect,
  isAdmin,
  adminLimiter,
  toggleActiveStatus
);

export default router;
