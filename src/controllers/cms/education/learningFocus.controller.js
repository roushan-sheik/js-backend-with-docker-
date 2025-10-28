import catchAsync from "../../../utils/catch.async.js";
import ApiError from "../../../utils/api.error.js";
import successResponse from "../../../utils/success.response.js";
import { uploadToCloudinary } from "../../../utils/upload.cloudinary.js";
import { deleteFromCloudinary } from "../../../utils/delete.cloudinary.js";
import prisma from "../../../config/prisma.js";

// ===== CREATE LEARNING =====
export const createLearning = catchAsync(async (req, res, next) => {
  const data = { ...req.body };
  try {
    if (req.file) {
      try {
        const result = await uploadToCloudinary(
          req.file.buffer,
          req.file.mimetype,
          "learningFocusIcon"
        );

        if (!result || !result.secure_url) {
          console.error("Cloudinary upload returned no secure_url");
          return next(
            new ApiError("Failed to upload image to Cloudinary", 500)
          );
        }

        data.learningFocusIcon = result.secure_url;
        console.log("File uploaded successfully:", result.secure_url);
      } catch (uploadError) {
        console.error("Cloudinary upload error:", uploadError);
        return next(
          new ApiError(`File upload failed: ${uploadError.message}`, 500)
        );
      }
    }
    console.log("Checking for existing learning section...");
    const existing = await prisma.learningFocus.findFirst();

    console.log("Creating new learning section with data:", data);
    const publication = await prisma.learningFocus.create({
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
export const getLearnings = catchAsync(async (req, res, next) => {
  const publications = await prisma.learningFocus.findMany({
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
export const updateLearning = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const data = { ...req.body };

  const existing = await prisma.learningFocus.findUnique({
    where: { id },
  });
  if (!existing) {
    return next(new ApiError("Learning not found", 404));
  }

  if (req.file) {
    if (existing.learningFocusIcon) {
      try {
        await deleteFromCloudinary(existing.learningFocusIcon);
      } catch (err) {
        console.warn("Failed to delete old publication image:", err.message);
      }
    }

    const result = await uploadToCloudinary(
      req.file.buffer,
      req.file.mimetype,
      "learningFocusIcon"
    );
    data.learningFocusIcon = result.secure_url;
  }

  const updatedLearning = await prisma.learningFocus.update({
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
export const deleteLearning = catchAsync(async (req, res, next) => {
  const { id } = req.params;

  const existing = await prisma.learningFocus.findUnique({
    where: { id },
  });
  if (!existing) {
    return next(new ApiError("Learning not found", 404));
  }

  if (existing.learningFocusIcon) {
    try {
      await deleteFromCloudinary(existing.learningFocusIcon);
    } catch (err) {
      console.warn("Failed to delete publication image:", err.message);
    }
  }

  await prisma.learningFocus.delete({ where: { id } });

  successResponse({
    res,
    code: 200,
    success: true,
    message: "Learning deleted successfully.",
    data: null,
  });
});

// ====== GET ALL DATA ==========

export const getAllData = catchAsync(async (req, res, next) => {
  const resData = await prisma.learningFocus.findMany({
    orderBy: { createdAt: "desc" },
  });
  const sectionData = await prisma.learningFocusSection.findMany({
    orderBy: { createdAt: "desc" },
  });

  successResponse({
    res,
    code: 200,
    success: true,
    message: "Learnings all Data fetched successfully.",
    data: {
      Section: sectionData,
      focus: resData,
    },
  });
});
