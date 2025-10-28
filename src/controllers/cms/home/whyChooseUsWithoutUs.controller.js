import prisma from "../../../db/db.config.js";
import catchAsync from "../../../utils/catch.async.js";
import successResponse from "../../../utils/success.response.js";
import AppError from "../../../utils/api.error.js";

// ===== CREATE WHY CHOOSE US WITH OUT US =====
export const createWithoutUs = catchAsync(async (req, res, next) => {
  const data = { ...req.body };
  const resData = await prisma.whyChooseUsWithoutUs.create({
    data,
  });

  successResponse({
    res,
    code: 201,
    success: true,
    message: "Why Choose Us Without Created successfully.",
    data: resData,
  });
});

// ===== UPDATE WHY CHOOSE US WITH OUT US =====
export const updateWithoutUs = catchAsync(async (req, res, next) => {
  const data = { ...req.body };
  const { id } = req.params;

  try {
    const resData = await prisma.whyChooseUsWithoutUs.update({
      where: { id },
      data,
    });

    successResponse({
      res,
      code: 200,
      success: true,
      message: "Why Choose Us without data updated successfully.",
      data: resData,
    });
  } catch (error) {
    if (error.code === "P2025") {
      return next(
        new AppError("Why Choose Us  without us record not found.", 404)
      );
    }
    return next(error);
  }
});

// ===== GET ALL =====
export const getWithoutUs = catchAsync(async (req, res, next) => {
  const resData = await prisma.whyChooseUsWithoutUs.findMany();

  successResponse({
    res,
    code: 200,
    success: true,
    message: "Why Choose Us without us data fetched successfully.",
    data: resData,
  });
});

// ===== DELETE WHY CHOOSE US WITH OUT US =====
export const deleteWithoutUs = catchAsync(async (req, res, next) => {
  const { id } = req.params;

  try {
    const deletedProblem = await prisma.whyChooseUsWithoutUs.delete({
      where: { id },
    });

    successResponse({
      res,
      code: 200,
      success: true,
      message: "Why Choose Us  without deleted successfully.",
      data: deletedProblem,
    });
  } catch (error) {
    if (error.code === "P2025") {
      return next(new AppError("Why Choose Us without us not found.", 404));
    }
    return next(error);
  }
});
