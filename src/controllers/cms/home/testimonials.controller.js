import catchAsync from "../../../utils/catch.async.js";
import ApiError from "../../../utils/api.error.js";
import successResponse from "../../../utils/success.response.js";
import { uploadToCloudinary } from "../../../utils/upload.cloudinary.js";
import { deleteFromCloudinary } from "../../../utils/delete.cloudinary.js";
import { getAllService } from "../../../services/crud.service.js";
import prisma from "../../../db/db.config.js";

// ===== CREATE ALL TESTIMONIALS=====
export const createTestimonials = catchAsync(async (req, res, next) => {
  const data = { ...req.body };

  if (data.rating) {
    data.rating = parseInt(data.rating, 10);
  }
  if (req.file) {
    const result = await uploadToCloudinary(
      req.file.buffer,
      req.file.mimetype,
      "clientAvatar"
    );
    data.clientAvatar = result.secure_url;
  }

  const existing = await prisma.testimonials.findFirst();

  const testimonialData = await prisma.testimonials.create({
    data,
  });

  successResponse({
    res,
    code: 201,
    success: true,
    message: "Testimonials created successfully.",
    data: testimonialData,
  });
});

// ===== GET ALL TESTIMONIALS =====
export const getAlltimonials = catchAsync(async (req, res, next) => {
  const existing = await prisma.testimonials.findMany();
  successResponse({
    res,
    code: 201,
    success: true,
    message: "Testimonials fatches successfully.",
    data: existing,
  });
});

// ===== UPDATE TESTIMONIAL =====
export const updateTestimonials = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const data = { ...req.body };

  if (data.rating) {
    data.rating = parseInt(data.rating, 10);
  }

  const existing = await prisma.testimonials.findUnique({ where: { id } });
  if (!existing) {
    return next(new ApiError("Testimonial not found", 404));
  }

  if (req.file) {
    if (existing.clientAvatar) {
      try {
        await deleteFromCloudinary(existing.clientAvatar);
      } catch (err) {
        console.warn("Failed to delete old client avatar:", err.message);
      }
    }

    const result = await uploadToCloudinary(
      req.file.buffer,
      req.file.mimetype,
      "clientAvatar"
    );
    data.clientAvatar = result.secure_url;
  }

  const updatedTestimonial = await prisma.testimonials.update({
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

// ===== DELETE TESTIMONIAL =====
export const deleteTestimonials = catchAsync(async (req, res, next) => {
  const { id } = req.params;

  const existing = await prisma.testimonials.findUnique({ where: { id } });
  if (!existing) {
    return next(new ApiError("Testimonial not found", 404));
  }

  if (existing.clientAvatar) {
    try {
      await deleteFromCloudinary(existing.clientAvatar);
    } catch (err) {
      console.warn("Failed to delete client avatar:", err.message);
    }
  }
  await prisma.testimonials.delete({ where: { id } });

  successResponse({
    res,
    code: 200,
    success: true,
    message: "Testimonial deleted successfully.",
    data: null,
  });
});
