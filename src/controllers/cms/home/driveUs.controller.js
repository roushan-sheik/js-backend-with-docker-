import catchAsync from "../../../utils/catch.async.js";
import ApiError from "../../../utils/api.error.js";
import successResponse from "../../../utils/success.response.js";
import { uploadToCloudinary } from "../../../utils/upload.cloudinary.js";
import { deleteFromCloudinary } from "../../../utils/delete.cloudinary.js";
import { getAllService } from "../../../services/crud.service.js";
import prisma from "../../../db/db.config.js";

// ===== CREATE  DRIVE US=====
export const createDriveUs = catchAsync(async (req, res, next) => {
  const data = { ...req.body };

  if (data.rating) {
    data.rating = parseInt(data.rating, 10);
  }

  if (req.file && req.file.buffer) {
    try {
      const result = await uploadToCloudinary(
        req.file.buffer,
        req.file.mimetype,
        "driveUs"
      );
      data.bgImg = result.secure_url;
    } catch (err) {
      return next(new ApiError("Invalid image file", 400));
    }
  }

  const existing = await prisma.driveUs.findFirst();
  if (existing) {
    return next(new ApiError("Drive Us entry already exists", 400));
  }

  const driveData = await prisma.driveUs.create({ data });

  successResponse({
    res,
    code: 201,
    success: true,
    message: "Drive Us created successfully.",
    data: driveData,
  });
});

// ===== GET ALL DRIVE US =====
export const getAllDriveUs = catchAsync(async (req, res, next) => {
  const existing = await prisma.driveUs.findMany();
  successResponse({
    res,
    code: 201,
    success: true,
    message: "Drive Us fatches successfully.",
    data: existing,
  });
});

// ===== UPDATE TESTIMONIAL =====

export const updateDriveUs = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const data = { ...req.body };

  if (data.rating) {
    data.rating = parseInt(data.rating, 10);
  }

  // Find existing entry
  const existing = await prisma.driveUs.findUnique({ where: { id } });
  if (!existing) {
    return next(new ApiError("Drive Us entry not found", 404));
  }

  // Handle new image upload
  if (req.file && req.file.buffer) {
    try {
      // Delete old image if exists
      if (existing.bgImg) {
        try {
          await deleteFromCloudinary(existing.bgImg);
        } catch (err) {
          console.error(
            "❌ Failed to delete old background image:",
            err.message
          );
          // Don’t crash, just log
        }
      }

      // Upload new image
      const result = await uploadToCloudinary(
        req.file.buffer,
        req.file.mimetype,
        "driveUs"
      );
      data.bgImg = result.secure_url;
    } catch (err) {
      return next(new ApiError("Invalid image file", 400));
    }
  }

  // Update record
  const driveData = await prisma.driveUs.update({
    where: { id },
    data,
  });

  successResponse({
    res,
    code: 200,
    success: true,
    message: "Drive Us updated successfully.",
    data: driveData,
  });
});

// ===== DELETE TESTIMONIAL =====
export const deleteDriveUs = catchAsync(async (req, res, next) => {
  const { id } = req.params;

  const existing = await prisma.driveUs.findUnique({ where: { id } });
  if (!existing) {
    return next(new ApiError("Drive Us not found", 404));
  }

  if (existing.clientAvatar) {
    try {
      await deleteFromCloudinary(existing.clientAvatar);
    } catch (err) {
      console.warn("Failed to delete Drive Us:", err.message);
    }
  }
  await prisma.driveUs.delete({ where: { id } });

  successResponse({
    res,
    code: 200,
    success: true,
    message: "Drive Us deleted successfully.",
    data: null,
  });
});
