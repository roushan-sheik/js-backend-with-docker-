import prisma from "../../../db/db.config.js";
import catchAsync from "../../../utils/catch.async.js";
import successResponse from "../../../utils/success.response.js";
import AppError from "../../../utils/api.error.js";

// ===== CREATE TESTIMONIALS SECTION =====
export const createTestimonialSection = catchAsync(async (req, res, next) => {
  const data = { ...req.body };
  const resData = await prisma.testimonialSection.create({
    data,
  });

  successResponse({
    res,
    code: 201,
    success: true,
    message: "Testimonials data inserted successfully.",
    data: resData,
  });
});

// ===== UPDATE TESTIMONIALS SECTION =====
export const updateTestimonialSection = catchAsync(async (req, res, next) => {
  const data = { ...req.body };
  const { id } = req.params;

  try {
    const resData = await prisma.testimonialSection.update({
      where: { id },
      data,
    });

    successResponse({
      res,
      code: 200,
      success: true,
      message: "Testimonials Section data updated successfully.",
      data: resData,
    });
  } catch (error) {
    if (error.code === "P2025") {
      return next(new AppError("Testimonials record not found.", 404));
    }
    return next(error);
  }
});

// ===== GET ALL =====
export const getTestimonialSection = catchAsync(async (req, res, next) => {
  const resData = await prisma.testimonialSection.findMany();

  successResponse({
    res,
    code: 200,
    success: true,
    message: "Testimonials Section data fetched successfully.",
    data: resData,
  });
});

// ===== GET ALL DATA =====
export const getTestimonialSectionAllDAta = catchAsync(
  async (req, res, next) => {
    const resData = await prisma.testimonialSection.findMany();
    const testimonialsData = await prisma.testimonials.findMany();

    successResponse({
      res,
      code: 200,
      success: true,
      message: "Testimonials all data fetched successfully.",
      data: {
        section: resData,
        testimonials: testimonialsData,
      },
    });
  }
);
