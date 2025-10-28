import catchAsync from "../../../utils/catch.async.js";
import ApiError from "../../../utils/api.error.js";
import successResponse from "../../../utils/success.response.js";
import { uploadToCloudinary } from "../../../utils/upload.cloudinary.js";
import { deleteFromCloudinary } from "../../../utils/delete.cloudinary.js";
import prisma from "../../../config/prisma.js";

// ===== CREATE LEARNING =====
// controllers/cms/education/learningFocusSection.controller.js
export const createLearningSection = catchAsync(async (req, res, next) => {
  const data = { ...req.body };
  try {
    if (req.file) {
      try {
        const result = await uploadToCloudinary(
          req.file.buffer,
          req.file.mimetype,
          "learningFocusImage"
        );

        if (!result || !result.secure_url) {
          console.error("Cloudinary upload returned no secure_url");
          return next(
            new ApiError("Failed to upload image to Cloudinary", 500)
          );
        }

        data.learningFocusImage = result.secure_url;
        console.log("File uploaded successfully:", result.secure_url);
      } catch (uploadError) {
        console.error("Cloudinary upload error:", uploadError);
        return next(
          new ApiError(`File upload failed: ${uploadError.message}`, 500)
        );
      }
    }
    console.log("Checking for existing learning section...");
    const existing = await prisma.learningFocusSection.findFirst();
    if (existing) {
      console.log("Learning section already exists:", existing.id);
      return next(new ApiError("Learning focus section already exists", 400));
    }
    console.log("Creating new learning section with data:", data);
    const publication = await prisma.learningFocusSection.create({
      data,
    });

    console.log("Learning section created successfully:", publication.id);

    successResponse({
      res,
      code: 201,
      success: true,
      message: "Learning focus section created successfully.",
      data: publication,
    });
  } catch (error) {
    console.error("Error in createLearningSection:", error);
    console.error("Error stack:", error.stack);
    return next(new ApiError(error.message || "Something went wrong", 500));
  }
});
// ===== GET ALL LEARNING =====
export const getLearningsSection = catchAsync(async (req, res, next) => {
  const publications = await prisma.learningFocusSection.findMany({
    orderBy: { createdAt: "desc" },
  });

  successResponse({
    res,
    code: 200,
    success: true,
    message: "Learnings fetched successfully.",
    data: publications,
  });
});

// ===== UPDATE LEARNING =====
export const updateLearningSection = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const data = { ...req.body };

  const existing = await prisma.learningFocusSection.findUnique({
    where: { id },
  });
  if (!existing) {
    return next(new ApiError("Learning not found", 404));
  }

  if (req.file) {
    if (existing.learningFocusImage) {
      try {
        await deleteFromCloudinary(existing.learningFocusImage);
      } catch (err) {
        console.warn("Failed to delete old publication image:", err.message);
      }
    }

    const result = await uploadToCloudinary(
      req.file.buffer,
      req.file.mimetype,
      "learningFocusImage"
    );
    data.learningFocusImage = result.secure_url;
  }

  const updatedLearning = await prisma.learningFocusSection.update({
    where: { id },
    data,
  });

  successResponse({
    res,
    code: 200,
    success: true,
    message: "Learning updated successfully.",
    data: updatedLearning,
  });
});

// ===== DELETE LEARNING =====
export const deleteLearningSection = catchAsync(async (req, res, next) => {
  const { id } = req.params;

  const existing = await prisma.learningFocusSection.findUnique({
    where: { id },
  });
  if (!existing) {
    return next(new ApiError("Learning not found", 404));
  }

  if (existing.learningFocusImage) {
    try {
      await deleteFromCloudinary(existing.learningFocusImage);
    } catch (err) {
      console.warn("Failed to delete publication image:", err.message);
    }
  }

  await prisma.learningFocusSection.delete({ where: { id } });

  successResponse({
    res,
    code: 200,
    success: true,
    message: "Learning deleted successfully.",
    data: null,
  });
});

// ===== GET ALL LEARNING FOCUS DATA =====
export const getAllDataLearningsSection = catchAsync(async (req, res, next) => {
  const resData = await prisma.learningFocusSection.findMany({
    orderBy: { createdAt: "desc" },
  });
  const learningData = await prisma.learningFocus.findMany({
    orderBy: { createdAt: "desc" },
  });

  successResponse({
    res,
    code: 200,
    success: true,
    message: "Learnings fetched successfully.",
    data: {
      section: resData,
      data: learningData,
    },
  });
});
