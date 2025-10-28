// controllers/hero.controller.js
import catchAsync from "../../../utils/catch.async.js";
import ApiError from "../../../utils/api.error.js";
import successResponse from "../../../utils/success.response.js";
import prisma from "../../../db/db.config.js";

// ===== CREATE SPEECHECUE PRESS =====
export const createSpeecheceuPressSection = catchAsync(
  async (req, res, next) => {
    const data = { ...req.body };

    const resData = await prisma.press.create({
      data,
    });

    successResponse({
      res,
      code: 201,
      success: true,
      message: "Speechceu hero section created successfully.",
      data: resData,
    });
  }
);

// ===== GET SPEECHECUE PRESS =====
export const getSpeecheceuPressSection = catchAsync(async (req, res, next) => {
  const existing = await prisma.press.findMany({
    orderBy: { createdAt: "desc" },
  });

  if (!existing || existing.length === 0) {
    return successResponse({
      res,
      code: 200,
      success: true,
      message: "Speechceu hero data not available",
      data: [],
    });
  }

  return successResponse({
    res,
    code: 200,
    success: true,
    message: "Speechceu hero data fetched successfully",
    data: {
      title: "Press",
      data: existing,
    },
  });
});

// ===== UPDATE SPEECHECUE PRESS =====
export const updateSpeecheceuPressSection = catchAsync(
  async (req, res, next) => {
    const data = { ...req.body };
    const { id } = req.params;

    if (!id) return next(new ApiError("Hero section ID is required", 400));

    const existing = await prisma.press.findUnique({
      where: { id },
    });

    if (!existing) {
      return next(new ApiError("Speechceu hero section not found", 404));
    }

    const resData = await prisma.press.update({
      where: { id },
      data,
    });

    successResponse({
      res,
      code: 200,
      success: true,
      message: "Speechceu press section updated successfully.",
      data: resData,
    });
  }
);

// ===== DELETE SPEECHECUE PRESS =====
export const deleteSpeecheceuPressSection = catchAsync(
  async (req, res, next) => {
    const { id } = req.params;

    if (!id) return next(new ApiError("Hero section ID is required", 400));

    const existing = await prisma.press.findUnique({
      where: { id },
    });

    if (!existing) {
      return next(new ApiError("Speechceu hero section not found", 404));
    }

    const resData = await prisma.press.delete({
      where: { id },
    });

    successResponse({
      res,
      code: 200,
      success: true,
      message: "Speechceu press section deleted successfully.",
      data: resData,
    });
  }
);
