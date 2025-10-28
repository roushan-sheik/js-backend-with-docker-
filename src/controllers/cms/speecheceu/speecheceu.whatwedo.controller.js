// controllers/hero.controller.js
import catchAsync from "../../../utils/catch.async.js";
import ApiError from "../../../utils/api.error.js";
import successResponse from "../../../utils/success.response.js";
import { uploadToCloudinary } from "../../../utils/upload.cloudinary.js";
import { deleteFromCloudinary } from "../../../utils/delete.cloudinary.js";
import prisma from "../../../db/db.config.js";
import { Prisma } from "@prisma/client";

// ===== CREATE SPEECHECUE HERO =====
export const createSpeecheceuWhatWeDoSection = catchAsync(
  async (req, res, next) => {
    const data = { ...req.body };

    const hero = await prisma.whatWeDoSection.create({
      data,
    });
    successResponse({
      res,
      code: 201,
      success: true,
      message: "Speechceu What we do section created successfully.",
      data: hero,
    });
  }
);

// ======== GER SPEECHECUE HERO ======
export const getSpeecheceuWhatWeDoSection = catchAsync(
  async (req, res, next) => {
    const existing = await prisma.whatWeDoSection.findFirst({});

    if (!existing) {
      return next(new ApiError("Speechceu data is not available", 404));
    }

    return successResponse({
      res,
      code: 200,
      success: true,
      message: "Speechceu hero section fetched successfully.",
      data: existing,
    });
  }
);

// ===== UPDATE SPEECHECUE HERO =====
export const updateSpeecheceuWhatWeDoSection = catchAsync(
  async (req, res, next) => {
    const data = { ...req.body };
    const existing = await prisma.whatWeDoSection.findFirst();

    if (!existing) {
      return next(new ApiError("Speechceu hero section not found", 404));
    }

    const updatedHero = await prisma.whatWeDoSection.update({
      where: { id: existing.id },
      data,
    });

    successResponse({
      res,
      code: 200,
      success: true,
      message: "Speechceu hero section updated successfully.",
      data: updatedHero,
    });
  }
);
