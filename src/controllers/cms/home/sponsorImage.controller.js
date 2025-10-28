import catchAsync from "../../../utils/catch.async.js";
import ApiError from "../../../utils/api.error.js";
import successResponse from "../../../utils/success.response.js";
import { uploadToCloudinary } from "../../../utils/upload.cloudinary.js";
import { deleteFromCloudinary } from "../../../utils/delete.cloudinary.js";

import prisma from "../../../db/db.config.js";

// ===== CREATE  IMAGES=====
export const createSponsorSection = catchAsync(async (req, res, next) => {
  const data = { ...req.body };

  if (!req.files || req.files.length === 0) {
    return next(new ApiError("No files uploaded", 400));
  }

  // Upload all files to Cloudinary
  const results = await Promise.all(
    req.files.map((file) =>
      uploadToCloudinary(file.buffer, file.mimetype, "sponsorImages")
    )
  );

  data.sponsorImages = results.map((r) => r.secure_url);

  const existing = await prisma.sponsorSection.findFirst();
  if (existing)
    return next(new ApiError("Sponsor section already exists", 400));

  const resData = await prisma.sponsorSection.create({ data });

  successResponse({
    res,
    code: 201,
    success: true,
    message: "Sponsor Images created successfully.",
    data: resData,
  });
});
// ===== GET ALL IMAGES =====
export const getAllSponsorSection = catchAsync(async (req, res, next) => {
  const existing = await prisma.sponsorSection.findMany();
  successResponse({
    res,
    code: 201,
    success: true,
    message: "Testimonials fatches successfully.",
    data: existing,
  });
});

// ===== UPDATE IMAGES =====
export const updateSponsorSection = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const data = { ...req.body };

  // Find existing record
  const existing = await prisma.sponsorSection.findUnique({
    where: { id: parseInt(id) },
  });
  if (!existing) {
    return next(new ApiError("Sponsor Images not found", 404));
  }

  // If files are uploaded
  if (req.files && req.files.length > 0) {
    // Delete old images from Cloudinary
    if (existing.sponsorImages && existing.sponsorImages.length > 0) {
      try {
        await Promise.all(
          existing.sponsorImages.map((url) => deleteFromCloudinary(url))
        );
      } catch (err) {
        console.warn("Failed to delete old sponsor images:", err.message);
      }
    }

    // Upload new images to Cloudinary
    const results = await Promise.all(
      req.files.map((file) =>
        uploadToCloudinary(file.buffer, file.mimetype, "sponsorImages")
      )
    );

    // Update sponsorImages array
    data.sponsorImages = results.map((r) => r.secure_url);
  }

  // Update record
  const updatedSponsorSection = await prisma.sponsorSection.update({
    where: { id: parseInt(id) },
    data,
  });

  successResponse({
    res,
    code: 200,
    success: true,
    message: "Sponsor section updated successfully.",
    data: updatedSponsorSection,
  });
});

// ===== DELETE IMAGES =====
export const deleteSponsorSection = catchAsync(async (req, res, next) => {
  const { id } = req.params;

  const existing = await prisma.sponsorSection.findUnique({
    where: { id: parseInt(id) },
  });

  if (!existing) {
    return next(new ApiError("Images not found", 404));
  }

  if (existing.sponsorImages && existing.sponsorImages.length > 0) {
    try {
      for (const img of existing.sponsorImages) {
        await deleteFromCloudinary(img);
      }
    } catch (err) {
      console.warn("Failed to delete sponsor images:", err.message);
    }
  }

  await prisma.sponsorSection.delete({ where: { id: parseInt(id) } });

  successResponse({
    res,
    code: 200,
    success: true,
    message: "Sponsor section deleted successfully.",
    data: null,
  });
});
