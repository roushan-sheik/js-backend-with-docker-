// controllers/hero.controller.js
import catchAsync from "../../../utils/catch.async.js";
import ApiError from "../../../utils/api.error.js";
import successResponse from "../../../utils/success.response.js";
import prisma from "../../../db/db.config.js";

// ===== CREATE SPEECHECUE ABOUT =====
export const createSpeecheceuAboutSection = catchAsync(
  async (req, res, next) => {
    const data = { ...req.body };

    const existing = await prisma.about.findFirst();
    if (existing)
      return next(new ApiError("Speechceu About section already exists", 400));

    const resData = await prisma.about.create({ data });

    successResponse({
      res,
      code: 201,
      success: true,
      message: "About section created successfully.",
      data: resData,
    });
  }
);

// ===== GET SPEECHECUE ABOUT =====
export const getSpeecheceuAboutSection = catchAsync(async (req, res, next) => {
  const existing = await prisma.about.findFirst();

  if (!existing) {
    return successResponse({
      res,
      code: 200,
      success: true,
      message: "About magnolia data not available",
      data: null,
    });
  }

  return successResponse({
    res,
    code: 200,
    success: true,
    message: "About magnolia data fetched successfully",
    data: existing,
  });
});

// ===== UPDATE SPEECHECUE ABOUT =====
export const updateSpeecheceuAboutSection = catchAsync(
  async (req, res, next) => {
    const data = { ...req.body };

    const existing = await prisma.about.findFirst();
    if (!existing) {
      return next(new ApiError("About magnolia section not found", 404));
    }

    const resData = await prisma.about.update({
      where: { id: existing.id },
      data,
    });

    successResponse({
      res,
      code: 200,
      success: true,
      message: "Speechceu About section updated successfully.",
      data: resData,
    });
  }
);

// ===== DELETE SPEECHECUE ABOUT =====
export const deleteSpeecheceuAboutSection = catchAsync(
  async (req, res, next) => {
    const existing = await prisma.about.findFirst();

    if (!existing) {
      return next(new ApiError("Speechceu About section not found", 404));
    }

    const resData = await prisma.about.delete({
      where: { id: existing.id },
    });

    successResponse({
      res,
      code: 200,
      success: true,
      message: "Speechceu about section deleted successfully.",
      data: resData,
    });
  }
);
