/* eslint-disable no-undef */
import prisma from "../../../db/db.config.js";
import ApiError from "../../../utils/api.error.js";
import catchAsync from "../../../utils/catch.async.js";
import successResponse from "../../../utils/success.response.js";

// ===== CREATE COUNTER =====
export const createCounter = catchAsync(async (req, res, next) => {
  const data = { ...req.body };
  const countData = await prisma.count.create({
    data: {
      ...data,
    },
  });

  successResponse({
    res,
    code: 201,
    success: true,
    message: "Count Data Inserted successfully.",
    data: countData,
  });
});

// ===== UPDATE COUNTER =====
export const updateCounter = catchAsync(async (req, res, next) => {
  const data = { ...req.body };
  const { id } = req.params; // ULID comes as a string

  try {
    const countData = await prisma.count.update({
      where: { id }, // no Number() needed since it's String
      data,
    });

    successResponse({
      res,
      code: 200,
      success: true,
      message: "Count Data updated successfully.",
      data: countData,
    });
  } catch (error) {
    if (error.code === "P2025") {
      // Prisma error when record not found
      console.log(error)
    }
    return next(error);
  }
});

// ===== GET ALL =====
export const getCountData = catchAsync(async (req, res, next) => {
  const countData = await prisma.count.findMany();

  successResponse({
    res,
    code: 201,
    success: true,
    message: "Count Data Inserted successfully.",
    data: countData,
  });
});

// Delete Count
export const deleteCounter = catchAsync(async (req, res, next) => {
  const { id } = req.params; // id from URL

  try {
    const deletedCount = await prisma.count.delete({
      where: { id },
    });

    successResponse({
      res,
      code: 200,
      success: true,
      message: "Count record deleted successfully.",
      data: deletedCount,
    });
  } catch (error) {
    if (error.code === "P2025") {
      return next(new ApiError("Count record not found.", 404));
    }
    return next(error);
  }
});
