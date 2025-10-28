// routes/article.routes.js
import express from "express";
import upload from "../../../middlewares/multer.middleware.js";
import {
  createArticle,
  deleteArticle,
  getAllArticles,
  getArticleById,
  updateArticle,
} from "../../../controllers/cms/article/airticle.controller.js";

const articleRouter = express.Router();
articleRouter.post("/create", upload.single("airticleImage"), createArticle);

articleRouter.put("/update/:id", upload.single("airticleImage"), updateArticle);

articleRouter.get("/all", getAllArticles);

articleRouter.get("/:id", getArticleById);

articleRouter.delete("/delete/:id", deleteArticle);

export default articleRouter;
