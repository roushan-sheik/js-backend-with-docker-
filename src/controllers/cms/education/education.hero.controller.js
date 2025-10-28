// controllers/hero.controller.js
import catchAsync from "../../../utils/catch.async.js";
import ApiError from "../../../utils/api.error.js";
import successResponse from "../../../utils/success.response.js";
import { uploadToCloudinary } from "../../../utils/upload.cloudinary.js";
import { deleteFromCloudinary } from "../../../utils/delete.cloudinary.js";
import prisma from "../../../db/db.config.js";
import { Prisma } from "@prisma/client";

// ===== CREATE EDUCATION HERO =====

export const createEducationHeroSection = catchAsync(async (req, res, next) => {
  const data = { ...req.body };

  if (data.rating) data.rating = new Prisma.Decimal(data.rating);

  if (typeof data.features === "string") {
    try {
      data.features = JSON.parse(data.features); 
    } catch {
      return next(new ApiError("Invalid JSON for features", 400));
    }
  }

  // Upload files
  if (req.files.educationBackgroundImage) {
    const bgFile = req.files.educationBackgroundImage[0];
    const result = await uploadToCloudinary(
      bgFile.buffer,
      bgFile.mimetype,
      "educationHeroBackground"
    );
    data.educationBackgroundImage = result.secure_url;
  }

  if (req.files.educationSocialLogo) {
    const logoFile = req.files.educationSocialLogo[0];
    const result = await uploadToCloudinary(
      logoFile.buffer,
      logoFile.mimetype,
      "educationSocialLogo"
    );
    data.educationSocialLogo = result.secure_url;
  }

  // Check existing EducationHero section
  const existing = await prisma.educationHero.findFirst();
  if (existing)
    return next(new ApiError("Education hero section already exists", 400));

  // Create EducationHero
  const hero = await prisma.educationHero.create({ data });

  successResponse({
    res,
    code: 201,
    success: true,
    message: "Education hero section created successfully.",
    data: hero,
  });
});

// ===== GET HERO =====
export const getHeroSection = catchAsync(async (req, res, next) => {
  const hero = await prisma.educationHero.findFirst();

  if (!hero) {
    return next(new ApiError("Hero section not found", 404));
  }

  successResponse({
    res,
    code: 200,
    success: true,
    message: "Hero section fetched successfully.",
    data: hero,
  });
});

// ===== UPDATE EDUCATION HERO =====
export const updateEducationHeroSection = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const data = { ...req.body };

  // Find existing EducationHero section
  const existing = await prisma.educationHero.findUnique({ where: { id } });
  if (!existing) {
    return next(new ApiError("Education hero section not found", 404));
  }

  // Convert rating
  if (data.rating) data.rating = new Prisma.Decimal(data.rating);

  // Parse JSON fields
  if (typeof data.features === "string") {
    try {
      data.features = JSON.parse(data.features);
    } catch {
      return next(new ApiError("Invalid JSON for features", 400));
    }
  }

  // Handle file uploads
  if (req.files) {
    // educationBackgroundImage
    if (
      req.files.educationBackgroundImage &&
      req.files.educationBackgroundImage[0]
    ) {
      if (existing.educationBackgroundImage) {
        await deleteFromCloudinary(existing.educationBackgroundImage);
      }
      const result = await uploadToCloudinary(
        req.files.educationBackgroundImage[0].buffer,
        req.files.educationBackgroundImage[0].mimetype,
        "educationHeroBackground"
      );
      data.educationBackgroundImage = result.secure_url;
    }

    // educationSocialLogo
    if (req.files.educationSocialLogo && req.files.educationSocialLogo[0]) {
      if (existing.educationSocialLogo) {
        await deleteFromCloudinary(existing.educationSocialLogo);
      }
      const result = await uploadToCloudinary(
        req.files.educationSocialLogo[0].buffer,
        req.files.educationSocialLogo[0].mimetype,
        "educationSocialLogo"
      );
      data.educationSocialLogo = result.secure_url;
    }
  }

  // Update EducationHero section
  const hero = await prisma.educationHero.update({
    where: { id },
    data,
  });

  successResponse({
    res,
    code: 200,
    success: true,
    message: "Education hero section updated successfully.",
    data: hero,
  });
});

// ===== DELETE HERO =====
export const deleteHeroSection = catchAsync(async (req, res, next) => {
  const { id } = req.params;

  const existing = await prisma.educationHero.findUnique({ where: { id } });
  if (!existing) {
    return next(new ApiError("Hero section not found", 404));
  }

  if (existing.backgroundImage) {
    await deleteFromCloudinary(existing.backgroundImage);
  }

  await prisma.educationHero.delete({ where: { id } });

  successResponse({
    res,
    code: 200,
    success: true,
    message: "Hero section deleted successfully.",
  });
});
