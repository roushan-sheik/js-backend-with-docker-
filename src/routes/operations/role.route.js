import express from "express";
import {
  createRole,
  getAllRoles,
  getRoleById,
  updateRole,
  deleteRole,
  assignRoleToUser,
  removeRoleFromUser,
  getUserRoles,
  seedDefaultRoles,
} from "../../controllers/operations/role.controller.js";
import {
  protect,
  isSuperAdmin,
  isAdmin,
} from "../../middlewares/auth.middleware.js";
import { validate } from "../../middlewares/zod.middleware.js";
import {
  createRoleSchema,
  updateRoleSchema,
  assignRoleSchema,
  removeRoleSchema,
} from "../../validators/operations/role.validator.js";
import { adminLimiter } from "../../middlewares/limiter.middleware.js";

const router = express.Router();

// ==========================================
// Super Admin Only Routes
// ==========================================
router.post("/seed", seedDefaultRoles);
router.post(
  "/",
  protect,
  isSuperAdmin,
  adminLimiter,
  validate(createRoleSchema),
  createRole
);
router.put(
  "/:id",
  protect,
  isSuperAdmin,
  adminLimiter,
  validate(updateRoleSchema),
  updateRole
);

// Delete role
router.delete("/:id", protect, isSuperAdmin, adminLimiter, deleteRole);

// ==========================================
// Admin & Super Admin Routes
// ==========================================

router.get("/", protect, isAdmin, adminLimiter, getAllRoles);
router.get("/:id", protect, isAdmin, adminLimiter, getRoleById);
router.post(
  "/assign",
  protect,
  isAdmin,
  adminLimiter,
  validate(assignRoleSchema),
  assignRoleToUser
);
router.post(
  "/remove",
  protect,
  isAdmin,
  adminLimiter,
  validate(removeRoleSchema),
  removeRoleFromUser
);
router.get("/user/:userId", protect, isAdmin, adminLimiter, getUserRoles);

export default router;
