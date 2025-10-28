// controllers/hero.controller.js
import catchAsync from "../../../utils/catch.async.js";
import ApiError from "../../../utils/api.error.js";
import successResponse from "../../../utils/success.response.js";
import prisma from "../../../db/db.config.js";

// ===== CREATE SPEECHECUE MAGNOLIA =====
export const createSpeecheceuMagnoliaSection = catchAsync(
  async (req, res, next) => {
    const data = { ...req.body };

    // Check if a Magnolia record already exists
    const existing = await prisma.magnolia.findFirst();
    if (existing)
      return next(
        new ApiError("Speechceu magnolia section already exists", 400)
      );

    const resData = await prisma.magnolia.create({ data });

    successResponse({
      res,
      code: 201,
      success: true,
      message: "Magnolia section created successfully.",
      data: resData,
    });
  }
);

// ===== GET SPEECHECUE MAGNOLIA =====
export const getSpeecheceuMagnoliaSection = catchAsync(
  async (req, res, next) => {
    const existing = await prisma.magnolia.findFirst();

    if (!existing) {
      return successResponse({
        res,
        code: 200,
        success: true,
        message: "Speechceu magnolia data not available",
        data: null,
      });
    }

    return successResponse({
      res,
      code: 200,
      success: true,
      message: "Speechceu magnolia data fetched successfully",
      data: existing,
    });
  }
);

// ===== UPDATE SPEECHECUE MAGNOLIA =====
export const updateSpeecheceuMagnoliaSection = catchAsync(
  async (req, res, next) => {
    const data = { ...req.body };

    const existing = await prisma.magnolia.findFirst();
    if (!existing) {
      return next(new ApiError("Speechceu magnolia section not found", 404));
    }

    const resData = await prisma.magnolia.update({
      where: { id: existing.id },
      data,
    });

    successResponse({
      res,
      code: 200,
      success: true,
      message: "Speechceu magnolia section updated successfully.",
      data: resData,
    });
  }
);

// ===== DELETE SPEECHECUE MAGNOLIA =====
export const deleteSpeecheceuMagnoliaSection = catchAsync(
  async (req, res, next) => {
    const existing = await prisma.magnolia.findFirst();

    if (!existing) {
      return next(new ApiError("Speechceu magnolia section not found", 404));
    }

    const resData = await prisma.magnolia.delete({
      where: { id: existing.id },
    });

    successResponse({
      res,
      code: 200,
      success: true,
      message: "Speechceu magnolia section deleted successfully.",
      data: resData,
    });
  }
);
