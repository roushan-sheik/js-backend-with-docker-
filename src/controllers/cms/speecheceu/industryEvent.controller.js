// controllers/hero.controller.js
import catchAsync from "../../../utils/catch.async.js";
import ApiError from "../../../utils/api.error.js";
import successResponse from "../../../utils/success.response.js";
import prisma from "../../../db/db.config.js";
import { uploadToCloudinary } from "../../../utils/upload.cloudinary.js";

// ===== CREATE SPEECHECUE INDUSTRY EVENT =====
export const createSpeecheceuIndustryEventSection = catchAsync(
  async (req, res, next) => {
    const { title, description, features, buttonText } = req.body;

    if (!title || !description || !buttonText) {
      return next(
        new ApiError("Title, description, and button text are required", 400)
      );
    }

    const existing = await prisma.industryEvent.findFirst();
    if (existing)
      return next(
        new ApiError("Speechceu Industry Event section already exists", 400)
      );

    // Handle image upload
    let industryEventImage;
    if (req.files?.industryEventImage?.length) {
      const imageFile = req.files.industryEventImage[0];
      const result = await uploadToCloudinary(
        imageFile.buffer,
        imageFile.mimetype,
        "industryEventImage"
      );
      industryEventImage = result.secure_url;
    }

    // Parse features JSON if passed as string
    let parsedFeatures = [];
    if (features) {
      if (typeof features === "string") {
        try {
          parsedFeatures = JSON.parse(features);
        } catch {
          return next(new ApiError("Invalid JSON for features", 400));
        }
      } else {
        parsedFeatures = features;
      }
    }

    const resData = await prisma.industryEvent.create({
      data: {
        title,
        description,
        buttonText,
        features: parsedFeatures,
        industryEventImage,
      },
    });

    successResponse({
      res,
      code: 201,
      success: true,
      message: "Speechceu Industry Event section created successfully.",
      data: resData,
    });
  }
);

// ===== GET SPEECHECUE INDUSTRY EVENT =====
export const getSpeecheceuIndustryEventSection = catchAsync(
  async (req, res, next) => {
    const existing = await prisma.industryEvent.findFirst();

    if (!existing) {
      return successResponse({
        res,
        code: 200,
        success: true,
        message: "Speechceu Industry Event data not available",
        data: null,
      });
    }

    successResponse({
      res,
      code: 200,
      success: true,
      message: "Speechceu Industry Event data fetched successfully",
      data: existing,
    });
  }
);

// ===== UPDATE SPEECHECUE INDUSTRY EVENT =====
export const updateSpeecheceuIndustryEventSection = catchAsync(
  async (req, res, next) => {
    const { title, description, features, buttonText } = req.body;

    const existing = await prisma.industryEvent.findFirst();
    if (!existing) {
      return next(
        new ApiError("Speechceu Industry Event section not found", 404)
      );
    }

    // Handle image upload
    let industryEventImage = existing.industryEventImage;
    if (req.files?.industryEventImage?.length) {
      const imageFile = req.files.industryEventImage[0];
      const result = await uploadToCloudinary(
        imageFile.buffer,
        imageFile.mimetype,
        "industryEventImage"
      );
      industryEventImage = result.secure_url;
    }

    // Parse features JSON if passed as string
    let parsedFeatures = existing.features;
    if (features) {
      if (typeof features === "string") {
        try {
          parsedFeatures = JSON.parse(features);
        } catch {
          return next(new ApiError("Invalid JSON for features", 400));
        }
      } else {
        parsedFeatures = features;
      }
    }

    const updated = await prisma.industryEvent.update({
      where: { id: existing.id },
      data: {
        title: title ?? existing.title,
        description: description ?? existing.description,
        buttonText: buttonText ?? existing.buttonText,
        features: parsedFeatures,
        industryEventImage,
      },
    });

    successResponse({
      res,
      code: 200,
      success: true,
      message: "Speechceu Industry Event section updated successfully.",
      data: updated,
    });
  }
);

// ===== DELETE SPEECHECUE INDUSTRY EVENT =====
export const deleteSpeecheceuIndustryEventSection = catchAsync(
  async (req, res, next) => {
    const existing = await prisma.industryEvent.findFirst();
    if (!existing) {
      return next(
        new ApiError("Speechceu Industry Event section not found", 404)
      );
    }

    const resData = await prisma.industryEvent.delete({
      where: { id: existing.id },
    });

    successResponse({
      res,
      code: 200,
      success: true,
      message: "Speechceu Industry Event section deleted successfully.",
      data: resData,
    });
  }
);
