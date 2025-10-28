import catchAsync from "../../../utils/catch.async.js";
import ApiError from "../../../utils/api.error.js";
import successResponse from "../../../utils/success.response.js";
import { uploadToCloudinary } from "../../../utils/upload.cloudinary.js";
import { deleteFromCloudinary } from "../../../utils/delete.cloudinary.js";
import prisma from "../../../config/prisma.js";
import { StatusCodes } from "http-status-codes";

// ===== CREATE STORY =====
export const createStory = catchAsync(async (req, res, next) => {
  const data = { ...req.body };
  try {
    if (req.file) {
      try {
        const result = await uploadToCloudinary(
          req.file.buffer,
          req.file.mimetype,
          "storyImage"
        );

        if (!result || !result.secure_url) {
          console.error("Cloudinary upload returned no secure_url");
          return next(
            new ApiError("Failed to upload image to Cloudinary", 500)
          );
        }

        data.storyImage = result.secure_url;
        console.log("File uploaded successfully:", result.secure_url);
      } catch (uploadError) {
        console.error("Cloudinary upload error:", uploadError);
        return next(
          new ApiError(`File upload failed: ${uploadError.message}`, 500)
        );
      }
    }
    const resData = await prisma.story.create({
      data,
    });

    successResponse({
      res,
      code: StatusCodes.CREATED,
      success: true,
      message: "Story created successfully.",
      data: resData,
    });
  } catch (error) {
    console.error("Error in createLearningSection:", error);
    console.error("Error stack:", error.stack);
    return next(new ApiError(error.message || "Something went wrong", 500));
  }
});
// ===== GET ALL STORYS =====
export const getStorys = catchAsync(async (req, res, next) => {
  const resData = await prisma.story.findMany({
    orderBy: { createdAt: "desc" },
  });

  successResponse({
    res,
    code: StatusCodes.OK,
    success: true,
    message: "Story fetched successfully.",
    data: resData,
  });
});

// ===== UPDATE STORY =====
export const updateStory = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const data = { ...req.body };

  const existing = await prisma.story.findUnique({
    where: { id },
  });
  if (!existing) {
    return next(new ApiError("story not found", 404));
  }

  if (req.file) {
    if (existing.storyImage) {
      try {
        await deleteFromCloudinary(existing.storyImage);
      } catch (err) {
        console.warn("Failed to delete old story image:", err.message);
      }
    }

    const result = await uploadToCloudinary(
      req.file.buffer,
      req.file.mimetype,
      "storyImage"
    );
    data.storyImage = result.secure_url;
  }

  const resData = await prisma.story.update({
    where: { id },
    data,
  });

  successResponse({
    res,
    code: StatusCodes.OK,
    success: true,
    message: "story updated successfully.",
    data: resData,
  });
});

// ===== DELETE STORY =====
export const deleteStory = catchAsync(async (req, res, next) => {
  const { id } = req.params;

  const existing = await prisma.story.findUnique({
    where: { id },
  });
  if (!existing) {
    return next(new ApiError("story not found", 404));
  }

  if (existing.storyImage) {
    try {
      await deleteFromCloudinary(existing.storyImage);
    } catch (err) {
      console.warn("Failed to delete story image:", err.message);
    }
  }

  await prisma.story.delete({ where: { id } });

  successResponse({
    res,
    code: StatusCodes.OK,
    success: true,
    message: "story deleted successfully.",
    data: null,
  });
});

// ===== GET ALL STORYS DATA =====
// export const getAllStorysData = catchAsync(async (req, res, next) => {
//   const resData = await prisma.story.findMany({
//     orderBy: { createdAt: "desc" },
//   });
//   const resDataSection = await prisma.story.findMany({
//     orderBy: { createdAt: "desc" },
//   });

//   successResponse({
//     res,
//     code: StatusCodes.OK,
//     success: true,
//     message: "Story fetched successfully.",
//     data: {
//       story: resData,
//       section: resDataSection,
//     },
//   });
// });
