import prisma from "../../../db/db.config.js";
import catchAsync from "../../../utils/catch.async.js";
import successResponse from "../../../utils/success.response.js";
import AppError from "../../../utils/api.error.js";

// ===== CREATE PEEK SECTION =====
export const createPeekSection = catchAsync(async (req, res, next) => {
  const data = { ...req.body };
  const resData = await prisma.peekSection.create({
    data,
  });

  successResponse({
    res,
    code: 201,
    success: true,
    message: "Peek Section data inserted successfully.",
    data: resData,
  });
});

// ===== UPDATE PEEK SECTION =====
export const updatePeekSection = catchAsync(async (req, res, next) => {
  const data = { ...req.body };
  const { id } = req.params;

  try {
    const resData = await prisma.peekSection.update({
      where: { id },
      data,
    });

    successResponse({
      res,
      code: 200,
      success: true,
      message: "Peek Section data updated successfully.",
      data: resData,
    });
  } catch (error) {
    if (error.code === "P2025") {
      return next(new AppError("Peek Section record not found.", 404));
    }
    return next(error);
  }
});

// ===== GET ALL =====
export const getTestimonialSection = catchAsync(async (req, res, next) => {
  const resData = await prisma.peekSection.findMany();

  successResponse({
    res,
    code: 200,
    success: true,
    message: "Peek Section data fetched successfully.",
    data: resData,
  });
});

// ===== GET ALL =====
export const getallPeekData = catchAsync(async (req, res, next) => {
  const peekSectionData = await prisma.peekSection.findMany();
  const peekData = await prisma.peek.findMany();

  successResponse({
    res,
    code: 200,
    success: true,
    message: "Peek  data fetched successfully.",
    data: { peekSection: peekSectionData, peek: peekData },
  });
});
