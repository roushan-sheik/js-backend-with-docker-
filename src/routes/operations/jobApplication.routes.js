import express from "express";
import { protect, authorize } from "../../middlewares/auth.middleware.js";
import { validate } from "../../middlewares/zod.middleware.js";
import {
  applyForJobSchema,
  updateApplicationStatusSchema,
} from "../../validators/jobApplication.validator.js";
import {
  applyForJob,
  getMyApplications,
  getApplication,
  updateApplicationStatus,
  withdrawApplication,
  getJobApplications,
  getAllApplications,
  getApplicationStats,
} from "../../controllers/jobApplication.controller.js";

const router = express.Router();

// USER ROUTES (Job Seekers)
// ==========================================

router.post("/apply", protect, validate(applyForJobSchema), applyForJob);

router.get("/my-applications", protect, getMyApplications);

router.get("/:id", protect, getApplication);

router.delete("/:id/withdraw", protect, withdrawApplication);

// CENTER PARTNER ROUTES
// ==========================================

router.get("/job/:jobId", protect, getJobApplications);
router.patch(
  "/:id/status",
  protect,
  validate(updateApplicationStatusSchema),
  updateApplicationStatus
);

router.get("/stats/overview", protect, getApplicationStats);

// ADMIN ROUTES
// ==========================================

router.get(
  "/admin/all",
  protect,
  authorize("ADMIN", "SUPER_ADMIN"),
  getAllApplications
);

export default router;
