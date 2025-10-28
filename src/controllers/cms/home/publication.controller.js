import catchAsync from "../../../utils/catch.async.js";
import ApiError from "../../../utils/api.error.js";
import successResponse from "../../../utils/success.response.js";
import { uploadToCloudinary } from "../../../utils/upload.cloudinary.js";
import { deleteFromCloudinary } from "../../../utils/delete.cloudinary.js";
import prisma from "../../../db/db.config.js";

// ===== CREATE PUBLICATION =====
export const createPublication = catchAsync(async (req, res, next) => {
  const data = {};

  // ✅ Upload image if provided
  if (req.file) {
    const result = await uploadToCloudinary(
      req.file.buffer,
      req.file.mimetype,
      "publicationImage"
    );
    data.publicationImage = result.secure_url;
  }

  // ✅ Ensure publicationImage is required
  if (!data.publicationImage) {
    return res.status(400).json({
      success: false,
      message: "Publication image is required.",
    });
  }

  // ✅ Correct Prisma model name spelling (was `pbulicationSection` → `publication`)
  const publication = await prisma.publication.create({ data });

  successResponse({
    res,
    code: 201,
    success: true,
    message: "Publication created successfully.",
    data: publication,
  });
});

// ✅ Route

// ===== GET ALL PUBLICATIONS =====
export const getPublications = catchAsync(async (req, res, next) => {
  const publications = await prisma.publication.findMany({
    orderBy: { createdAt: "desc" },
  });

  successResponse({
    res,
    code: 200,
    success: true,
    message: "Publications fetched successfully.",
    data: publications,
  });
});

// ===== UPDATE PUBLICATION =====
export const updatePublication = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const data = { ...req.body };

  const existing = await prisma.publication.findUnique({ where: { id } });
  if (!existing) {
    return next(new ApiError("Publication not found", 404));
  }

  if (req.file) {
    if (existing.publicationImage) {
      try {
        await deleteFromCloudinary(existing.publicationImage);
      } catch (err) {
        console.warn("Failed to delete old publication image:", err.message);
      }
    }

    const result = await uploadToCloudinary(
      req.file.buffer,
      req.file.mimetype,
      "publicationImage"
    );
    data.publicationImage = result.secure_url;
  }

  const updatedPublication = await prisma.publication.update({
    where: { id },
    data,
  });

  successResponse({
    res,
    code: 200,
    success: true,
    message: "Publication updated successfully.",
    data: updatedPublication,
  });
});

// ===== DELETE PUBLICATION =====
export const deletePublication = catchAsync(async (req, res, next) => {
  const { id } = req.params;

  const existing = await prisma.publication.findUnique({ where: { id } });
  if (!existing) {
    return next(new ApiError("Publication not found", 404));
  }

  if (existing.publicationImage) {
    try {
      await deleteFromCloudinary(existing.publicationImage);
    } catch (err) {
      console.warn("Failed to delete publication image:", err.message);
    }
  }

  await prisma.publication.delete({ where: { id } });

  successResponse({
    res,
    code: 200,
    success: true,
    message: "Publication deleted successfully.",
    data: null,
  });
});
