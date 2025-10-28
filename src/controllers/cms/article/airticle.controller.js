// controllers/article.controller.js
import catchAsync from "../../../utils/catch.async.js";
import ApiError from "../../../utils/api.error.js";
import successResponse from "../../../utils/success.response.js";
import prisma from "../../../db/db.config.js";
import { uploadToCloudinary } from "../../../utils/upload.cloudinary.js";

// ===== CREATE ARTICLE =====
export const createArticle = catchAsync(async (req, res, next) => {
  const { title, description, buttonText, type, userId } = req.body;
  console.log(req.body);

  if (!title || !description || !buttonText || !userId) {
    return next(
      new ApiError(
        "Title, description, buttonText, and userId are required",
        400
      )
    );
  }

  let airticleImage = null;
  if (req.files?.airtileImage) {
    const file = req.files.airtileImage[0];
    const result = await uploadToCloudinary(
      file.buffer,
      file.mimetype,
      "airticleImage"
    );
    airticleImage = result.secure_url;
  }

  const article = await prisma.article.create({
    data: {
      title,
      description,
      buttonText,
      type: type ?? "ACTIVE",
      airticleImage,
      userId,
    },
    include: { user: true },
  });

  successResponse({
    res,
    code: 201,
    success: true,
    message: "Article created successfully.",
    data: article,
  });
});

// ===== GET ALL ARTICLES =====
export const getAllArticles = catchAsync(async (req, res, next) => {
  const articles = await prisma.article.findMany({
    include: { user: true },
    orderBy: { createdAt: "desc" },
  });

  successResponse({
    res,
    code: 200,
    success: true,
    message: "Articles fetched successfully.",
    data: articles,
  });
});

// ===== GET SINGLE ARTICLE =====
export const getArticleById = catchAsync(async (req, res, next) => {
  const { id } = req.params;

  const article = await prisma.article.findUnique({
    where: { id },
    include: { user: true },
  });

  if (!article) {
    return next(new ApiError("Article not found", 404));
  }

  successResponse({
    res,
    code: 200,
    success: true,
    message: "Article fetched successfully.",
    data: article,
  });
});

// ===== UPDATE ARTICLE =====
export const updateArticle = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const { title, description, buttonText, type } = req.body;

  const existing = await prisma.article.findUnique({ where: { id } });
  if (!existing) {
    return next(new ApiError("Article not found", 404));
  }

  let airticleImage = existing.airtileImage;
  if (req.files?.airtileImage) {
    const file = req.files.airtileImage[0];
    const result = await uploadToCloudinary(
      file.buffer,
      file.mimetype,
      "articles"
    );
    airticleImage = result.secure_url;
  }

  const updated = await prisma.article.update({
    where: { id },
    data: {
      title: title ?? existing.title,
      description: description ?? existing.description,
      buttonText: buttonText ?? existing.buttonText,
      type: type ?? existing.type,
      airticleImage,
    },
    include: { user: true },
  });

  successResponse({
    res,
    code: 200,
    success: true,
    message: "Article updated successfully.",
    data: updated,
  });
});

// ===== DELETE ARTICLE =====
export const deleteArticle = catchAsync(async (req, res, next) => {
  const { id } = req.params;

  const existing = await prisma.article.findUnique({ where: { id } });
  if (!existing) {
    return next(new ApiError("Article not found", 404));
  }

  const deleted = await prisma.article.delete({ where: { id } });

  successResponse({
    res,
    code: 200,
    success: true,
    message: "Article deleted successfully.",
    data: deleted,
  });
});
