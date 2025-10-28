import catchAsync from "../../../utils/catch.async.js";
import ApiError from "../../../utils/api.error.js";
import successResponse from "../../../utils/success.response.js";
import { uploadToCloudinary } from "../../../utils/upload.cloudinary.js";
import { deleteFromCloudinary } from "../../../utils/delete.cloudinary.js";
import prisma from "../../../db/db.config.js";

// ===== CREATE WHAT WE DO =====
export const createWhatWeDo = catchAsync(async (req, res, next) => {
  const data = { ...req.body };

  if (req.files?.whatWeDoImage?.[0]) {
    const imageFile = req.files.whatWeDoImage[0];
    const result = await uploadToCloudinary(
      imageFile.buffer,
      imageFile.mimetype,
      "whatWeDo/whatWeDoImage"
    );
    data.whatWeDoImage = result.secure_url;
  }

  const created = await prisma.whatWeDo.create({
    data: {
      title: data.title,
      description: data.description,
      whatWeDoImage: data.whatWeDoImage,
      buttonText: data.buttonText,
    },
  });

  successResponse({
    res,
    code: 201,
    success: true,
    message: "What We Do section created successfully.",
    data: created,
  });
});

// ===== GET WHAT WE DO =====
export const getWhatWeDo = catchAsync(async (req, res, next) => {
  const existing = await prisma.whatWeDo.findMany();

  if (!existing) {
    return next(
      new ApiError({
        code: 200,
        success: true,
        message: "What We Do section Has no Videos",
        data: [],
      })
    );
  }

  successResponse({
    res,
    code: 200,
    success: true,
    message: "What We Do section fetched successfully.",
    data: existing,
  });
});

// ===== UPDATE WHAT WE DO =====
export const updateWhatWeDo = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const data = { ...req.body };

  const existing = await prisma.whatWeDo.findUnique({
    where: { id: id },
  });

  if (!existing) {
    return next(new ApiError("What We Do section not found", 404));
  }

  if (req.files?.whatWeDoImage?.[0]) {
    const imageFile = req.files.whatWeDoImage[0];
    const result = await uploadToCloudinary(
      imageFile.buffer,
      imageFile.mimetype,
      "whatWeDo/whatWeDoImages"
    );
    data.whatWeDoImage = result.secure_url;

    if (existing.whatWeDoImage) {
      await deleteFromCloudinary(existing.whatWeDoImage);
    }
  }

  // ✅ Update record in Prisma
  const updated = await prisma.whatWeDo.update({
    where: { id: existing.id },
    data: {
      title: data.title ?? existing.title,
      description: data.description ?? existing.description,
      whatWeDoImage: data.whatWeDoImage ?? existing.whatWeDoImage,
      buttonText: data.buttonText ?? existing.buttonText,
    },
  });

  // ✅ Send success response
  successResponse({
    res,
    code: 200,
    success: true,
    message: "What We Do section updated successfully.",
    data: updated,
  });
});

// ===== DELETE WHAT WE DO =====
export const deleteWhatWeDo = catchAsync(async (req, res, next) => {
  const { id } = req.params;

  if (!id) {
    return next(new ApiError("What We Do ID is required", 400));
  }

  const existing = await prisma.whatWeDo.findUnique({
    where: { id },
  });

  if (!existing) {
    return next(new ApiError("What We Do section not found", 404));
  }

  // Optionally delete files from Cloudinary
  try {
    if (existing.whatWeDoImage) {
      await deleteFromCloudinary(existing.whatWeDoImage);
    }
    if (existing.whatWeDovideos) {
      await deleteFromCloudinary(existing.whatWeDovideos);
    }
  } catch (err) {
    console.error("Cloudinary delete failed:", err.message);
  }

  const deleted = await prisma.whatWeDo.delete({
    where: { id },
  });

  successResponse({
    res,
    code: 200,
    success: true,
    message: "What We Do section deleted successfully.",
    data: deleted,
  });
});

// ===== GET ALL DATA: WHAT WE DO =====
export const getAllDataWhatWeDo = catchAsync(async (req, res, next) => {
  const section = await prisma.whatWeDoSection.findFirst();

  const sectionData = await prisma.whatWeDo.findMany({
    orderBy: { id: "desc" }, // ✅ changed createdAt → id
  });

  if (!section && videos.length === 0) {
    return successResponse({
      res,
      code: 200,
      success: true,
      message: "No What We Do section data found.",
      data: {
        section: null,
        videos: [],
      },
    });
  }

  successResponse({
    res,
    code: 200,
    success: true,
    message: "What We Do section fetched successfully.",
    data: {
      section,
      sectionData,
    },
  });
});
