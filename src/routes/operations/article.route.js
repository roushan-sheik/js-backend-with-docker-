import express from "express";
import {
  createArticle,
  getAllArticles,
  getArticleById,
  getArticlesByCategory,
  updateArticle,
  deleteArticle,
  likeArticle,
  getMyArticles,
  getPopularArticles,
  getFeaturedArticles,
  toggleFeatured,
  getArticleStats,
} from "../../controllers/operations/article.controller.js";
import { protect, isAdmin } from "../../middlewares/auth.middleware.js";
import {
  publicApiLimiter,
  adminLimiter,
} from "../../middlewares/limiter.middleware.js";
import { avatarUpload } from "../../middlewares/multer.middleware.js";
import { validate } from "../../middlewares/zod.middleware.js";
import {
  createArticleSchema,
  updateArticleSchema,
} from "../../validators/operations/article.validator.js";

const router = express.Router();

// ==========================================
// PUBLIC ROUTES (No Authentication Required)
// ==========================================

router.get("/", publicApiLimiter, getAllArticles);

router.get("/popular", publicApiLimiter, getPopularArticles);

router.get("/featured", publicApiLimiter, getFeaturedArticles);

router.get("/:id", publicApiLimiter, getArticleById);

router.get("/category/:category", publicApiLimiter, getArticlesByCategory);

// ==========================================
// PROTECTED ROUTES (Authentication Required)
// ==========================================
router.post(
  "/",
  protect,
  publicApiLimiter,
  avatarUpload.single("thumbnail"),
  validate(createArticleSchema),
  createArticle
);

router.get("/my/articles", protect, publicApiLimiter, getMyArticles);

router.post("/:id/like", protect, publicApiLimiter, likeArticle);

router.put(
  "/:id",
  protect,
  publicApiLimiter,
  avatarUpload.single("thumbnail"),
  validate(updateArticleSchema),
  updateArticle
);

router.delete("/:id", protect, publicApiLimiter, deleteArticle);

// ==========================================
// ADMIN ROUTES
// ==========================================

router.patch("/:id/featured", protect, isAdmin, adminLimiter, toggleFeatured);

router.get("/admin/stats", protect, isAdmin, adminLimiter, getArticleStats);

export default router;
