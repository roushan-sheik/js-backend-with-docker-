import prisma from "../../../db/db.config.js";
import catchAsync from "../../../utils/catch.async.js";
import successResponse from "../../../utils/success.response.js";
import AppError from "../../../utils/api.error.js";

// ===== CREATE WE ARE BEST PROBLEMS =====
export const createProblem = catchAsync(async (req, res, next) => {
  const data = { ...req.body };
  const resData = await prisma.wearebestProblem.create({
    data,
  });

  successResponse({
    res,
    code: 201,
    success: true,
    message: "We Are Best Section Problem data inserted successfully.",
    data: resData,
  });
});

// ===== UPDATE WE ARE BEST PROBLEMS =====
export const updateProblem = catchAsync(async (req, res, next) => {
  const data = { ...req.body };
  const { id } = req.params;

  try {
    const resData = await prisma.wearebestProblem.update({
      where: { id },
      data,
    });

    successResponse({
      res,
      code: 200,
      success: true,
      message: "We Are Best Problem data updated successfully.",
      data: resData,
    });
  } catch (error) {
    if (error.code === "P2025") {
      return next(new AppError("Problem record not found.", 404));
    }
    return next(error);
  }
});

// ===== GET ALL =====
export const getProblems = catchAsync(async (req, res, next) => {
  const resData = await prisma.wearebestProblem.findMany();

  successResponse({
    res,
    code: 200,
    success: true,
    message: "We Are Best Problem data fetched successfully.",
    data: resData,
  });
});

// ===== DELETE WE ARE BEST PROBLEM =====
export const deleteProblem = catchAsync(async (req, res, next) => {
  const { id } = req.params;

  try {
    const deletedProblem = await prisma.wearebestProblem.delete({
      where: { id },
    });

    successResponse({
      res,
      code: 200,
      success: true,
      message: "We Are Best Problem deleted successfully.",
      data: deletedProblem,
    });
  } catch (error) {
    if (error.code === "P2025") {
      return next(new AppError("We Are Best Problem not found.", 404));
    }
    return next(error);
  }
});
