import catchAsync from "../../../utils/catch.async.js";
import ApiError from "../../../utils/api.error.js";
import successResponse from "../../../utils/success.response.js";
import { uploadToCloudinary } from "../../../utils/upload.cloudinary.js";
import { deleteFromCloudinary } from "../../../utils/delete.cloudinary.js";
import prisma from "../../../db/db.config.js";

// ===== CREATE ALL SETTLE =====
export const createSettle = catchAsync(async (req, res, next) => {
  const data = { ...req.body };

  if (req.file) {
    const result = await uploadToCloudinary(
      req.file.buffer,
      req.file.mimetype,
      "settleImage"
    );
    data.settleImage = result.secure_url;
  }

  const existing = await prisma.settle.findFirst();
  if (existing) {
    return next(new ApiError("already Exists", 400));
  }

  const settleData = await prisma.settle.create({
    data,
  });

  successResponse({
    res,
    code: 201,
    success: true,
    message: "Settle  created successfully.",
    data: settleData,
  });
});

// ===== GET ALL SETTLE =====cccccccccccccccccccccccc
export const getAllSettles = catchAsync(async (req, res, next) => {
  const existing = await prisma.settle.findMany();
  successResponse({
    res,
    code: 201,
    success: true,
    message: "Settle fatches successfully.",
    data: existing,
  });
});

// ===== UPDATE SETTLE =====
export const updateSettle = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const data = { ...req.body };

  const existing = await prisma.settle.findUnique({ where: { id } });
  if (!existing) {
    return next(new ApiError("Settle not found", 404));
  }

  if (req.file) {
    if (existing.settleImage) {
      try {
        await deleteFromCloudinary(existing.settleImage);
      } catch (err) {
        console.warn("Failed to delete old client avatar:", err.message);
      }
    }

    const result = await uploadToCloudinary(
      req.file.buffer,
      req.file.mimetype,
      "settleImage"
    );
    data.settleImage = result.secure_url;
  }

  const updatedSettle = await prisma.settle.update({
    where: { id },
    data,
  });

  successResponse({
    res,
    code: 200,
    success: true,
    message: "Settle updated successfully.",
    data: updatedSettle,
  });
});

// ===== DELETE SETTLE =====
export const deleteSettle = catchAsync(async (req, res, next) => {
  const { id } = req.params;

  const existing = await prisma.settle.findUnique({ where: { id } });
  if (!existing) {
    return next(new ApiError("Settle not found", 404));
  }

  if (existing.settleImage) {
    try {
      await deleteFromCloudinary(existing.settleImage);
    } catch (err) {
      console.warn("Failed to delete client avatar:", err.message);
    }
  }
  await prisma.settle.delete({ where: { id } });

  successResponse({
    res,
    code: 200,
    success: true,
    message: "Settle deleted successfully.",
    data: null,
  });
});
