import catchAsync from "../../../utils/catch.async.js";
import ApiError from "../../../utils/api.error.js";
import successResponse from "../../../utils/success.response.js";
import prisma from "../../../db/db.config.js";
import { StatusCodes } from "http-status-codes";

// Submit a new postContinueEducation
export const createPostContinueEducation = catchAsync(
  async (req, res, next) => {
    const {
      firstName,
      lastName,
      email,
      phone,
      location,
      companyName,
      companySize,
      learners,
      jobTitle,
      organization,
    } = req.body;

    if (!firstName || !lastName || !email || !companyName || !jobTitle) {
      return next(new ApiError("Required fields missing", 400));
    }

    const newPost = await prisma.postContinueEducation.create({
      data: {
        firstName,
        lastName,
        email,
        phone: phone ? Number(phone) : null,
        location,
        companyName,
        companySize,
        learners,
        jobTitle,
        organization,
      },
    });

    successResponse({
      res,
      code: StatusCodes.CREATED,
      success: true,
      message: "Post Continue Education submitted successfully",
      data: newPost,
    });
  }
);

// Get all postContinueEducation submissions
export const getAllPostContinueEducation = catchAsync(async (req, res) => {
  const submissions = await prisma.postContinueEducation.findMany({
    orderBy: { createdAt: "desc" },
  });

  successResponse({
    res,
    code: StatusCodes.OK,
    success: true,
    message: "Post Continue Education submissions fetched successfully",
    data: submissions,
  });
});

// Delete

export const deletePostContinueEducation = catchAsync(
  async (req, res, next) => {
    const { id } = req.params;

    const education = await prisma.postContinueEducation.delete({
      where: { id },
    });
    if (!education)
      return next(new ApiError("Posr Continue Education not found", 404));

    successResponse({
      res,
      code: StatusCodes.OK,
      success: true,
      message: "Post Continue Education deleted successfully",
      data: education,
    });
  }
);
