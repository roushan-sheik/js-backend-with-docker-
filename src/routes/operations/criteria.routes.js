import express from "express";
import { protect, authorize } from "../../middlewares/auth.middleware.js";
import { validate } from "../../middlewares/zod.middleware.js";
import {
  createCriteriaSchema,
  updateCriteriaSchema,
} from "../../validators/operations/criteria.validator.js";
import {
  createCriteria,
  getCriteria,
  updateCriteria,
  deleteCriteria,
  getAllCriteria,
} from "../../controllers/operations/criteria.controller.js";

const router = express.Router();

// USER CRITERIA ROUTES
// ==========================================

router.post("/", protect, validate(createCriteriaSchema), createCriteria);
router.get("/:id", protect, getCriteria);
router.put("/:id", protect, validate(updateCriteriaSchema), updateCriteria);
router.delete("/:id", protect, deleteCriteria);

// ADMIN CRITERIA ROUTES
// ==========================================

// Get all criteria (Admin only)
router.get(
  "/admin/all",
  protect,
  authorize("ADMIN", "SUPER_ADMIN"),
  getAllCriteria
);

export default router;
