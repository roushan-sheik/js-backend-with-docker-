import catchAsync from "../../../utils/catch.async.js";
import ApiError from "../../../utils/api.error.js";
import successResponse from "../../../utils/success.response.js";
import { uploadToCloudinary } from "../../../utils/upload.cloudinary.js";
import { deleteFromCloudinary } from "../../../utils/delete.cloudinary.js";
import prisma from "../../../db/db.config.js";

// |=====> CREATE ALL PEEK <=====|
export const createPeek = catchAsync(async (req, res, next) => {
  const data = { ...req.body };

  if (data.rating) {
    data.rating = parseInt(data.rating, 10);
  }
  if (req.file) {
    const result = await uploadToCloudinary(
      req.file.buffer,
      req.file.mimetype,
      "peekIcon"
    );
    data.peekIcon = result.secure_url;
  }

  const testimonialData = await prisma.peek.create({
    data,
  });

  successResponse({
    res,
    code: 201,
    success: true,
    message: "Peek created successfully.",
    data: testimonialData,
  });
});

// ===== GET ALL PEEK =====
export const getAllPeek = catchAsync(async (req, res, next) => {
  const existing = await prisma.peek.findMany();
  successResponse({
    res,
    code: 201,
    success: true,
    message: "Peek fatches successfully.",
    data: existing,
  });
});

// ===== UPDATE PEEK =====
export const updatePeek = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const data = { ...req.body };

  if (data.rating) {
    data.rating = parseInt(data.rating, 10);
  }

  const existing = await prisma.peek.findUnique({ where: { id } });
  if (!existing) {
    return next(new ApiError("Peek not found", 404));
  }

  if (req.file) {
    if (existing.peekIcon) {
      try {
        await deleteFromCloudinary(existing.peekIcon);
      } catch (err) {
        console.warn("Failed to delete old Peek:", err.message);
      }
    }

    const result = await uploadToCloudinary(
      req.file.buffer,
      req.file.mimetype,
      "peekIcon"
    );
    data.peekIcon = result.secure_url;
  }

  const updatedTestimonial = await prisma.peek.update({
    where: { id },
    data,
  });

  successResponse({
    res,
    code: 200,
    success: true,
    message: "Testimonial updated successfully.",
    data: updatedTestimonial,
  });
});

// ===== DELETE PEEK =====
export const deletePeek = catchAsync(async (req, res, next) => {
  const { id } = req.params;

  const existing = await prisma.peek.findUnique({ where: { id } });
  if (!existing) {
    return next(new ApiError("Peek not found", 404));
  }

  if (existing.peekIcon) {
    try {
      await deleteFromCloudinary(existing.peekIcon);
    } catch (err) {
      console.warn("Failed to delete Peek", err.message);
    }
  }
  await prisma.peek.delete({ where: { id } });

  successResponse({
    res,
    code: 200,
    success: true,
    message: "Peek deleted successfully.",
    data: null,
  });
});
