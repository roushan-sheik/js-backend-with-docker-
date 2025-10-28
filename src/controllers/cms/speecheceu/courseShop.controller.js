// controllers/hero.controller.js
import catchAsync from "../../../utils/catch.async.js";
import ApiError from "../../../utils/api.error.js";
import successResponse from "../../../utils/success.response.js";
import prisma from "../../../db/db.config.js";

// ===== CREATE SPEECHECUE COURSE SHOP =====
export const createSpeecheceuCorseShopSection = catchAsync(
  async (req, res, next) => {
    const data = { ...req.body };

    const existing = await prisma.courseShop.findFirst();
    if (existing)
      return next(
        new ApiError("Speechceu Course Shop section already exists", 400)
      );

    const resData = await prisma.courseShop.create({ data });

    successResponse({
      res,
      code: 201,
      success: true,
      message: "Course Shop section created successfully.",
      data: resData,
    });
  }
);

// ===== GET SPEECHECUE COURSE SHOP =====
export const getSpeecheceuCorseShopSection = catchAsync(
  async (req, res, next) => {
    const existing = await prisma.courseShop.findFirst();

    if (!existing) {
      return successResponse({
        res,
        code: 200,
        success: true,
        message: "Course Shop  data not available",
        data: null,
      });
    }

    return successResponse({
      res,
      code: 200,
      success: true,
      message: "Course Shop  data fetched successfully",
      data: existing,
    });
  }
);

// ===== UPDATE SPEECHECUE COURSE SHOP =====
export const updateSpeecheceuCorseShopSection = catchAsync(
  async (req, res, next) => {
    const data = { ...req.body };

    const existing = await prisma.courseShop.findFirst();
    if (!existing) {
      return next(new ApiError("Course Shop section not found", 404));
    }

    const resData = await prisma.courseShop.update({
      where: { id: existing.id },
      data,
    });

    successResponse({
      res,
      code: 200,
      success: true,
      message: "Speechceu Course Shop section updated successfully.",
      data: resData,
    });
  }
);

// ===== DELETE SPEECHECUE COURSE SHOP =====
export const deleteSpeecheceuCorseShopSection = catchAsync(
  async (req, res, next) => {
    const existing = await prisma.courseShop.findFirst();

    if (!existing) {
      return next(
        new ApiError("Speechceu course Shop  section not found", 404)
      );
    }

    const resData = await prisma.courseShop.delete({
      where: { id: existing.id },
    });

    successResponse({
      res,
      code: 200,
      success: true,
      message: "Speechceu course Shop section deleted successfully.",
      data: resData,
    });
  }
);
