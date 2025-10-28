import prisma from "../../../db/db.config.js";
import catchAsync from "../../../utils/catch.async.js";
import successResponse from "../../../utils/success.response.js";
import AppError from "../../../utils/api.error.js";

// ===== CREATE WHY CHOOSE US SECTION =====
export const createWhyChooseUsSection = catchAsync(async (req, res, next) => {
  const data = { ...req.body };
  const resData = await prisma.whyChooseUsSection.create({
    data,
  });

  successResponse({
    res,
    code: 201,
    success: true,
    message: "Why Choose Us Section data inserted successfully.",
    data: resData,
  });
});

// ===== UPDATE WHY CHOOSE US SECTION =====
export const updateWhyChooseUsSection = catchAsync(async (req, res, next) => {
  const data = { ...req.body };
  const { id } = req.params;

  try {
    const resData = await prisma.whyChooseUsSection.update({
      where: { id },
      data,
    });

    successResponse({
      res,
      code: 200,
      success: true,
      message: "Why Choose Us Section data updated successfully.",
      data: resData,
    });
  } catch (error) {
    if (error.code === "P2025") {
      return next(new AppError("Why Choose Us record not found.", 404));
    }
    return next(error);
  }
});

// ===== GET ALL =====
export const getWhyChooseUsSection = catchAsync(async (req, res, next) => {
  const resData = await prisma.whyChooseUsSection.findMany();

  successResponse({
    res,
    code: 200,
    success: true,
    message: "Why Choose Us Section data fetched successfully.",
    data: resData,
  });
});

// Get All Why Choose Us Section Data
export const getWhyChooseUsSectionData = catchAsync(async (req, res, next) => {
  const resData = await prisma.whyChooseUsSection.findMany();
  const withoutUsData = await prisma.whyChooseUsWithoutUs.findMany();
  const withUsData = await prisma.whyChooseUsWithUs.findMany();

  successResponse({
    res,
    code: 200,
    success: true,
    message: "Why Choose Us Section data fetched successfully.",
    data: {
      whyChooseUsSection: resData,
      withUs: {
        title: "With Us",
        data: withUsData,
      },
      withoutUs: {
        title: "Without Us",
        data: withoutUsData,
      },
    },
  });
});
