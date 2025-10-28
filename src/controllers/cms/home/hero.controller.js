// controllers/hero.controller.js
import catchAsync from "../../../utils/catch.async.js";
import ApiError from "../../../utils/api.error.js";
import successResponse from "../../../utils/success.response.js";
import { uploadToCloudinary } from "../../../utils/upload.cloudinary.js";
import { deleteFromCloudinary } from "../../../utils/delete.cloudinary.js";
import prisma from "../../../db/db.config.js";
import { Prisma } from "@prisma/client";

// ===== CREATE HERO =====
export const createHeroSection = catchAsync(async (req, res, next) => {
  const data = { ...req.body };

  // Convert rating fields
  if (data.rating) data.rating = new Prisma.Decimal(data.rating);
  if (data.totalRatings !== undefined)
    data.totalRatings = parseInt(data.totalRatings);

  // Parse JSON strings for arrays
  if (typeof data.features === "string") {
    try {
      data.features = JSON.parse(data.features);
    } catch {
      return next(new ApiError("Invalid JSON for features", 400));
    }
  }

  if (typeof data.ctas === "string") {
    try {
      data.ctas = JSON.parse(data.ctas);
    } catch {
      return next(new ApiError("Invalid JSON for ctas", 400));
    }
  }

  // Upload files
  if (req.files) {
    // Background Image
    if (req.files.heroBackground && req.files.heroBackground[0]) {
      const bgFile = req.files.heroBackground[0];
      const result = await uploadToCloudinary(
        bgFile.buffer,
        bgFile.mimetype,
        "heroBackground"
      );
      data.backgroundImage = result.secure_url; // ✅ Match Prisma field
    }

    // Social Logo
    if (req.files.socialLogo && req.files.socialLogo[0]) {
      const logoFile = req.files.socialLogo[0];
      const result = await uploadToCloudinary(
        logoFile.buffer,
        logoFile.mimetype,
        "socialLogo"
      );
      data.socialLogo = result.secure_url;
    }
  }

  const existing = await prisma.hero.findFirst();
  if (existing) return next(new ApiError("Hero section already exists", 400));

  const hero = await prisma.hero.create({ data });

  successResponse({
    res,
    code: 201,
    success: true,
    message: "Hero section created successfully.",
    data: hero,
  });
});

// ===== UPDATE HERO =====
export const updateHeroSection = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const data = { ...req.body };
  console.log(req.files);

  const existing = await prisma.hero.findUnique({ where: { id } });
  if (!existing) return next(new ApiError("Hero section not found", 404));

  if (data.rating !== undefined) data.rating = new Prisma.Decimal(data.rating);

  if (data.totalRatings !== undefined)
    data.totalRatings = parseInt(data.totalRatings);

  // Parse JSON fields
  if (typeof data.features === "string") {
    try {
      data.features = JSON.parse(data.features);
    } catch {
      return next(new ApiError("Invalid JSON for features", 400));
    }
  }

  if (typeof data.ctas === "string") {
    try {
      data.ctas = JSON.parse(data.ctas);
    } catch {
      return next(new ApiError("Invalid JSON for ctas", 400));
    }
  }

  if (req.files) {
    if (req.files.heroBackground && req.files.heroBackground[0]) {
      if (existing.backgroundImage) {
        await deleteFromCloudinary(existing.backgroundImage);
      }
      const result = await uploadToCloudinary(
        req.files.heroBackground[0].buffer,
        req.files.heroBackground[0].mimetype,
        "heroBackground"
      );
      data.backgroundImage = result.secure_url;
    }

    // Social Logo
    if (req.files.socialLogo && req.files.socialLogo[0]) {
      if (existing.socialLogo) {
        await deleteFromCloudinary(existing.socialLogo);
      }
      const result = await uploadToCloudinary(
        req.files.socialLogo[0].buffer,
        req.files.socialLogo[0].mimetype,
        "socialLogo"
      );
      data.socialLogo = result.secure_url;
    }
  }

  const hero = await prisma.hero.update({ where: { id }, data });

  successResponse({
    res,
    code: 200,
    success: true,
    message: "Hero section updated successfully.",
    data: hero,
  });
});

// ===== GET HERO =====
export const getHeroSection = catchAsync(async (req, res, next) => {
  const hero = await prisma.hero.findFirst();
  if (!hero) return next(new ApiError("Hero section not found", 404));

  successResponse({
    res,
    code: 200,
    success: true,
    message: "Hero section fetched successfully.",
    data: hero,
  });
});

// ===== DELETE HERO =====
export const deleteHeroSection = catchAsync(async (req, res, next) => {
  const { id } = req.params;

  const existing = await prisma.hero.findUnique({ where: { id } });
  if (!existing) return next(new ApiError("Hero section not found", 404));

  if (existing.backgroundImage) {
    await deleteFromCloudinary(existing.backgroundImage);
  }

  if (existing.socialLogo) {
    await deleteFromCloudinary(existing.socialLogo);
  }

  await prisma.hero.delete({ where: { id } });

  successResponse({
    res,
    code: 200,
    success: true,
    message: "Hero section deleted successfully.",
  });
});
