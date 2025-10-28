import prisma from "../../../db/db.config.js";
import catchAsync from "../../../utils/catch.async.js";
import successResponse from "../../../utils/success.response.js";
import AppError from "../../../utils/api.error.js";

// ===== CREATE WHY CHOOSE US WITH US =====
export const createWithUs = catchAsync(async (req, res, next) => {
  const data = { ...req.body };
  const resData = await prisma.whyChooseUsWithUs.create({
    data,
  });

  successResponse({
    res,
    code: 201,
    success: true,
    message: "Why Choose Us Created successfully.",
    data: resData,
  });
});

// ===== UPDATE WHY CHOOSE US WITH US =====
export const updateWithUs = catchAsync(async (req, res, next) => {
  const data = { ...req.body };
  const { id } = req.params;

  try {
    const resData = await prisma.whyChooseUsWithUs.update({
      where: { id },
      data,
    });

    successResponse({
      res,
      code: 200,
      success: true,
      message: "Why Choose Us data updated successfully.",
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
export const getWithUs = catchAsync(async (req, res, next) => {
  const resData = await prisma.whyChooseUsWithUs.findMany();

  successResponse({
    res,
    code: 200,
    success: true,
    message: "Why Choose Us data fetched successfully.",
    data: resData,
  });
});

// ===== DELETE WHY CHOOSE US WITH US =====
export const deleteWithUs = catchAsync(async (req, res, next) => {
  const { id } = req.params;

  try {
    const deletedProblem = await prisma.whyChooseUsWithUs.delete({
      where: { id },
    });

    successResponse({
      res,
      code: 200,
      success: true,
      message: "Why Choose Us deleted successfully.",
      data: deletedProblem,
    });
  } catch (error) {
    if (error.code === "P2025") {
      return next(new AppError("Why Choose Us not found.", 404));
    }
    return next(error);
  }
});
