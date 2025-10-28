import catchAsync from "../../../utils/catch.async.js";
import ApiError from "../../../utils/api.error.js";
import successResponse from "../../../utils/success.response.js";
import prisma from "../../../db/db.config.js";
import { StatusCodes } from "http-status-codes";

// Create a new continueEducation entry
export const createContinueEducation = catchAsync(async (req, res, next) => {
  const { title, subTitle, featureTitle, features } = req.body;

  if (!title || !subTitle || !featureTitle) {
    return next(
      new ApiError("Title, SubTitle, and FeatureTitle are required", 400)
    );
  }

  // Safely parse features whether it's a string or already an array
  let parsedFeatures = null;
  try {
    if (typeof features === "string") {
      parsedFeatures = JSON.parse(features);
    } else if (Array.isArray(features)) {
      parsedFeatures = features;
    }
  } catch (err) {
    return next(new ApiError("Invalid JSON format for features", 400));
  }

  const newEducation = await prisma.continueEducation.create({
    data: {
      title,
      subTitle,
      featureTitle,
      features: parsedFeatures,
    },
  });

  successResponse({
    res,
    code: StatusCodes.CREATED,
    success: true,
    message: "Continue Education created successfully",
    data: newEducation,
  });
});

// Get all continueEducation entries
export const getAllContinueEducation = catchAsync(async (req, res) => {
  const educations = await prisma.continueEducation.findMany({
    orderBy: { createdAt: "desc" },
  });
  const publications = await prisma.publication.findMany({
    orderBy: { createdAt: "desc" },
  });
  const publicationSections = await prisma.pbulicationSection.findMany({
    orderBy: { createdAt: "desc" },
  });

  successResponse({
    res,
    code: StatusCodes.OK,
    success: true,
    message: "Continue Education fetched successfully",
    data: {
      educations,
      publicationSections,
      publications,
    },
  });
});

// Update ContinueEducation
export const updateContinueEducation = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const { title, subTitle, featureTitle, features } = req.body;

  console.log("Received features:", features);

  const existingEducation = await prisma.continueEducation.findUnique({
    where: { id },
  });
  if (!existingEducation) {
    return next(new ApiError("Continue Education not found", 404));
  }

  if (!title && !subTitle && !featureTitle && !features) {
    return next(
      new ApiError("At least one field must be provided for update", 400)
    );
  }

  // Safe parse for both JSON & FormData
  let parsedFeatures = existingEducation.features;
  if (features) {
    try {
      parsedFeatures =
        typeof features === "string" ? JSON.parse(features) : features;
    } catch (err) {
      return next(new ApiError("Invalid JSON format for features", 400));
    }
  }

  const updatedEducation = await prisma.continueEducation.update({
    where: { id },
    data: {
      title: title ?? existingEducation.title,
      subTitle: subTitle ?? existingEducation.subTitle,
      featureTitle: featureTitle ?? existingEducation.featureTitle,
      features: parsedFeatures,
    },
  });

  successResponse({
    res,
    code: StatusCodes.OK,
    success: true,
    message: "Continue Education updated successfully",
    data: updatedEducation,
  });
});

// Delete continueEducation by ID
export const deleteContinueEducation = catchAsync(async (req, res, next) => {
  const { id } = req.params;

  const education = await prisma.continueEducation.delete({ where: { id } });
  if (!education)
    return next(new ApiError("Continue Education not found", 404));

  successResponse({
    res,
    code: StatusCodes.OK,
    success: true,
    message: "Continue Education deleted successfully",
    data: education,
  });
});
