import express from "express";
import { protect, authorize } from "../../middlewares/auth.middleware.js";
import { publicApiLimiter } from "../../middlewares/limiter.middleware.js";
import {
  getAllUsers,
  getAllActiveUsers,
  getUserById,
  getAdminCounts, 
  updateUserStatus,
} from "../../controllers/operations/user.controller.js";

const router = express.Router();

// Admin Only
router.use(protect);
router.use(authorize("ADMIN", "SUPER_ADMIN"));

// Routes
router.get("/count", publicApiLimiter, getAdminCounts); 
router.get("/", publicApiLimiter, getAllUsers);
router.get("/active", publicApiLimiter, getAllActiveUsers);
router.get("/:userId", publicApiLimiter, getUserById);
router.put("/:userId", publicApiLimiter, updateUserStatus);

export default router;
