import catchAsync from "../../../utils/catch.async.js";
import prisma from "../../../config/prisma.config.js";
import ApiError from "../../../utils/api.error.js";
import successResponse from "../../../utils/success.response.js";
import { uploadToCloudinary } from "../../../utils/upload.cloudinary.js";
import { deleteFromCloudinary } from "../../../utils/delete.cloudinary.js";
import { getAllService } from "../../../services/crud.service.js";

// ===== CREATE HERO BANNER =====
export const createHomeHero = catchAsync(async (req, res, next) => {
  const data = { ...req.body };

  if (req.files?.backgroundImage?.[0]) {
    const result = await uploadToCloudinary(
      req.files.backgroundImage[0].buffer,
      req.files.backgroundImage[0].mimetype,
      "homehero"
    );
    data.backgroundImage = result.secure_url;
  }

  // Ensure no existing banner
  const existing = await prisma.heroBanner.findFirst();
  if (existing) {
    return next(
      new ApiError("Hero banner already exists. Use update instead.", 400)
    );
  }

  const heroBanner = await prisma.heroBanner.create({
    data: {
      ...data,
    },
  });

  successResponse({
    res,
    code: 201,
    success: true,
    message: "Home hero section created successfully.",
    data: heroBanner,
  });
});

// ===== UPDATE HERO BANNER =====
export const updateHomeHero = catchAsync(async (req, res, next) => {
  const data = { ...req.body };

  const existing = await prisma.heroBanner.findFirst();
  if (!existing) {
    return next(
      new ApiError("No existing hero banner found. Create one first.", 404)
    );
  }

  // Handle background image update
  if (req.files?.backgroundImage?.[0]) {
    if (existing.backgroundImage) {
      try {
        await deleteFromCloudinary(existing.backgroundImage, next);
      } catch (err) {
        console.warn("Failed to delete background image:", err.message);
      }
    }

    const result = await uploadToCloudinary(
      req.files.backgroundImage[0].buffer,
      req.files.backgroundImage[0].mimetype,
      "homehero"
    );
    data.backgroundImage = result.secure_url;
  }

  const heroBanner = await prisma.heroBanner.update({
    where: { id: existing.id },
    data,
  });

  successResponse({
    res,
    code: 200,
    success: true,
    message: "Home hero section updated successfully.",
    data: heroBanner,
  });
});

// ===== GET ALL =====
export const getHomeHero = catchAsync(async (req, res, next) => {
  return getAllService(prisma.heroBanner, "Home Hero")(req, res, next);
});
