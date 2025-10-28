import prisma from "../../../db/db.config.js";
import catchAsync from "../../../utils/catch.async.js";
import successResponse from "../../../utils/success.response.js";
import AppError from "../../../utils/api.error.js";

// ===== CREATE WE ARE BEST SECTION =====
export const createSection = catchAsync(async (req, res, next) => {
  const data = { ...req.body };
  const resData = await prisma.wearebestSection.create({
    data,
  });

  successResponse({
    res,
    code: 201,
    success: true,
    message: "We Are Best Section data inserted successfully.",
    data: resData,
  });
});

// ===== UPDATE WE ARE BEST SECTION =====
export const updateSection = catchAsync(async (req, res, next) => {
  const data = { ...req.body };
  const { id } = req.params;

  try {
    const resData = await prisma.wearebestSection.update({
      where: { id }, // id is String (ULID), so no Number() needed
      data,
    });

    successResponse({
      res,
      code: 200,
      success: true,
      message: "We Are Best Section data updated successfully.",
      data: resData,
    });
  } catch (error) {
    if (error.code === "P2025") {
      return next(new AppError("WearebestSection record not found.", 404));
    }
    return next(error);
  }
});

// ===== GET ALL =====
export const getSection = catchAsync(async (req, res, next) => {
  const resData = await prisma.wearebestSection.findMany();
  const problemData = await prisma.wearebestProblem.findMany();
  const solutionData = await prisma.wearebestSolution.findMany();

  successResponse({
    res,
    code: 200,
    success: true,
    message: "We Are Best Section data fetched successfully.",
    data: {
      section: resData,
      problem: {
        title: "Problem",
        data: problemData,
      },
      solution: {
        title: "Solution",
        data: solutionData,
      },
    },
  });
});
