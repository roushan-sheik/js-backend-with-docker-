import prisma from "../../../db/db.config.js";
import catchAsync from "../../../utils/catch.async.js";
import successResponse from "../../../utils/success.response.js";
import AppError from "../../../utils/api.error.js";

// ===== CREATE WE ARE BEST SOLUTIONS =====
export const createSolution = catchAsync(async (req, res, next) => {
  const data = { ...req.body };
  const resData = await prisma.wearebestSolution.create({
    data,
  });

  successResponse({
    res,
    code: 201,
    success: true,
    message: "Solution Created successfully.",
    data: resData,
  });
});

// ===== UPDATE WE ARE BEST SOLUTION =====
export const updateSolution = catchAsync(async (req, res, next) => {
  const data = { ...req.body };
  const { id } = req.params;

  try {
    const resData = await prisma.wearebestSolution.update({
      where: { id },
      data,
    });

    successResponse({
      res,
      code: 200,
      success: true,
      message: "Solution updated successfully.",
      data: resData,
    });
  } catch (error) {
    if (error.code === "P2025") {
      return next(new AppError("Solution record not found.", 404));
    }
    return next(error);
  }
});

// ===== GET ALL =====
export const getSolution = catchAsync(async (req, res, next) => {
  const resData = await prisma.wearebestSolution.findMany();

  successResponse({
    res,
    code: 200,
    success: true,
    message: "Solution data fetched successfully.",
    data: resData,
  });
});

// ===== DELETE WE ARE BEST SOLUTION =====
export const deleteSolution = catchAsync(async (req, res, next) => {
  const { id } = req.params;

  try {
    const deletedProblem = await prisma.wearebestSolution.delete({
      where: { id },
    });

    successResponse({
      res,
      code: 200,
      success: true,
      message: "Solution deleted successfully.",
      data: deletedProblem,
    });
  } catch (error) {
    if (error.code === "P2025") {
      return next(new AppError("Solution not found.", 404));
    }
    return next(error);
  }
});
