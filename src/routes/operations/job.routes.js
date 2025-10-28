import express from "express";
import { protect, authorize } from "../../middlewares/auth.middleware.js";
import { validate } from "../../middlewares/zod.middleware.js";
import {
  createJobSchema,
  updateJobSchema,
} from "../../validators/operations/job.validator.js";
import {
  createJob,
  getJob,
  updateJob,
  deleteJob,
  getAllJobs,
} from "../../controllers/operations/job.controller.js";

const router = express.Router();

// ==========================================
// USER JOB ROUTES
// ==========================================

router.post("/", protect, validate(createJobSchema), createJob);
router.get("/my-jobs/list", protect, getJob);
router.put("/:id", protect, validate(updateJobSchema), updateJob);
router.delete("/:id", protect, deleteJob);

// ==========================================
// ADMIN JOB ROUTES
// ==========================================

// Get all jobs (Admin only)
router.get(
  "/admin/all",
  protect,
  authorize("ADMIN", "SUPER_ADMIN"),
  getAllJobs
);

export default router;
