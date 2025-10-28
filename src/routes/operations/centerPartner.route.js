import express from "express";
import { protect, authorize } from "../../middlewares/auth.middleware.js";
import { validate } from "../../middlewares/zod.middleware.js";
import {
  createCenterPartnerSchema,
  updateCenterPartnerSchema,
} from "../../validators/operations/centerPartner.validator.js";
import upload from "../../middlewares/multer.middleware.js";
import {
  createCenterPartner,
  getMyCenterPartner,
  getCenterPartnerById,
  updateCenterPartner,
  deleteCenterPartner,
  getAllCenterPartners,
  getCenterPartnerStats,
} from "../../controllers/operations/centerPartner.controller.js";

const router = express.Router();

// Get center partner by ID (public profile)
router.get("/public/:id", getCenterPartnerById);

router.post(
  "/",
  protect,
  upload.fields([
    { name: "image", maxCount: 1 },
    { name: "video", maxCount: 1 },
  ]),
  validate(createCenterPartnerSchema),
  createCenterPartner
);
router.get("/me", protect, getMyCenterPartner);

router.put(
  "/",
  protect,
  upload.fields([
    { name: "image", maxCount: 1 },
    { name: "video", maxCount: 1 },
  ]),
  validate(updateCenterPartnerSchema),
  updateCenterPartner
);

router.delete("/", protect, deleteCenterPartner);

router.get("/stats/overview", protect, getCenterPartnerStats);

// ADMIN ROUTES

router.get(
  "/admin/all",
  protect,
  authorize("ADMIN", "SUPER_ADMIN"),
  getAllCenterPartners
);

export default router;
