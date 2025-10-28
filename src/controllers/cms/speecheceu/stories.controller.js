// controllers/stories.controller.js
import catchAsync from "../../../utils/catch.async.js";
import ApiError from "../../../utils/api.error.js";
import successResponse from "../../../utils/success.response.js";
import { uploadToCloudinary } from "../../../utils/upload.cloudinary.js";
import prisma from "../../../db/db.config.js";

// ===== CREATE STORY =====
export const createStory = catchAsync(async (req, res, next) => {
  const { title, description } = req.body;

  if (!title || !description) {
    return next(new ApiError("Title and description are required", 400));
  }

  let storyImages = [];

  if (req.files?.storyImages) {
    for (const file of req.files.storyImages) {
      const result = await uploadToCloudinary(
        file.buffer,
        file.mimetype,
        "stories"
      );
      storyImages.push(result.secure_url);
    }
  }

  const existing = await prisma.stories.findFirst();
  if (existing)
    return next(new ApiError("Speechceu stories section already exists", 400));
  const story = await prisma.stories.create({
    data: {
      title,
      description,
      storyImages,
    },
  });

  successResponse({
    res,
    code: 201,
    success: true,
    message: "Story created successfully.",
    data: story,
  });
});

// ===== GET ALL STORIES =====
export const getAllStories = catchAsync(async (req, res, next) => {
  const stories = await prisma.stories.findFirst();

  successResponse({
    res,
    code: 200,
    success: true,
    message: "Stories fetched successfully.",
    data: stories,
  });
});
// ===== UPDATE STORY =====
export const updateStory = catchAsync(async (req, res, next) => {
  const { title, description } = req.body;

  const existing = await prisma.stories.findFirst();

  if (!existing) {
    return next(new ApiError("Story not found", 404));
  }

  let storyImages = existing.storyImages;

  if (req.files?.storyImages) {
    storyImages = [];
    for (const file of req.files.storyImages) {
      const result = await uploadToCloudinary(
        file.buffer,
        file.mimetype,
        "stories"
      );
      storyImages.push(result.secure_url);
    }
  }

  const updatedStory = await prisma.stories.update({
    where: { id: existing.id },
    data: {
      title: title ?? existing.title,
      description: description ?? existing.description,
      storyImages,
    },
  });

  successResponse({
    res,
    code: 200,
    success: true,
    message: "Story updated successfully.",
    data: updatedStory,
  });
});
