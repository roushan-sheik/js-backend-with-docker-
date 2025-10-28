import prisma from "../../../db/db.config.js";
import catchAsync from "../../../utils/catch.async.js";
import successResponse from "../../../utils/success.response.js";

// ===== CREATE METADATA =====
export const createMetaData = catchAsync(async (req, res, next) => {
  const data = { ...req.body };
  const resData = await prisma.metaData.create({
    data: {
      ...data,
    },
  });

  successResponse({
    res,
    code: 201,
    success: true,
    message: "Meta Data Created successfully.",
    data: resData,
  });
});

// ===== UPDATE METADATA =====
export const updateMetaData = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const data = { ...req.body };

  try {
    const existingMeta = await prisma.metaData.findUnique({
      where: { id },
    });

    if (!existingMeta) {
      return next(new AppError("Meta Data not found.", 404));
    }

    const updatedMeta = await prisma.metaData.update({
      where: { id },
      data,
    });

    successResponse({
      res,
      code: 200,
      success: true,
      message: "Meta Data updated successfully.",
      data: updatedMeta,
    });
  } catch (error) {
    next(error);
  }
});

// ===== GET METADATA =====
export const getMetaData = catchAsync(async (req, res, next) => {
  try {
    const resData = await prisma.metaData.findMany();

    successResponse({
      res,
      code: 200,
      success: true,
      message: "Meta Data Fetches successfully.",
      data: resData,
    });
  } catch (error) {
    next(error);
  }
});

// ===== DELETE METADATA =====
export const deleteMetaData = catchAsync(async (req, res, next) => {
  const { id } = req.params;

  try {
    const existingMeta = await prisma.metaData.findUnique({
      where: { id },
    });

    if (!existingMeta) {
      return next(new AppError("Meta Data not found.", 404));
    }

    const updatedMeta = await prisma.metaData.delete({
      where: { id },
    });

    successResponse({
      res,
      code: 200,
      success: true,
      message: "Meta Data Deleted successfully.",
      data: updatedMeta,
    });
  } catch (error) {
    next(error);
  }
});
