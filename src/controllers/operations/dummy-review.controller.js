import catchAsync from "../../utils/catch.async.js";
import prisma from "../../config/prisma.js";
import successResponse from "../../utils/success.response.js";
import ApiError from "../../utils/api.error.js";
import { StatusCodes } from "http-status-codes";
import { uploadToCloudinary } from "../../utils/upload.cloudinary.js";
import { deleteFromCloudinary } from "../../services/delete_cloudinary.service.js";

// ==========================================
// CREATE DUMMY REVIEW (ADMIN ONLY)
// ==========================================
export const createDummyReview = catchAsync(async (req, res) => {
  let { message, rating, userName, userAvatar, designation } = req.body;

  // Handle avatar upload if file is provided
  if (req.file) {
    const uploadResult = await uploadToCloudinary(
      req.file.buffer,
      req.file.mimetype,
      "dummy-reviews"
    );
    userAvatar = uploadResult.secure_url;
  }

  const dummyReview = await prisma.dummyReview.create({
    data: {
      message,
      rating: parseInt(rating),
      userName,
      userAvatar: userAvatar || null,
      designation: designation || null,
    },
  });

  successResponse({
    res,
    code: StatusCodes.CREATED,
    success: true,
    message: "Dummy review created successfully",
    data: dummyReview,
  });
});

// ==========================================
// GET ALL DUMMY REVIEWS (ADMIN ONLY)
// ==========================================
export const getAllDummyReviews = catchAsync(async (req, res) => {
  const {
    page = 1,
    limit = 10,
    search,
    isActive,
    courseId,
    sortBy = "createdAt",
    order = "desc",
  } = req.query;

  const skip = (parseInt(page) - 1) * parseInt(limit);
  const take = parseInt(limit);

  const where = {
    isDeleted: false,
  };

  // Filter by active status
  if (isActive !== undefined) {
    where.isActive = isActive === "true";
  }

  // Filter by course assignment
  if (courseId === "unassigned") {
    where.courseId = null;
  } else if (courseId && courseId !== "all") {
    where.courseId = courseId;
  }

  // Search filter
  if (search) {
    where.OR = [
      { message: { contains: search, mode: "insensitive" } },
      { userName: { contains: search, mode: "insensitive" } },
      { designation: { contains: search, mode: "insensitive" } },
    ];
  }

  const total = await prisma.dummyReview.count({ where });

  const dummyReviews = await prisma.dummyReview.findMany({
    where,
    skip,
    take,
    orderBy: { [sortBy]: order },
    include: {
      course: {
        select: {
          id: true,
          title: true,
          image: true, // Changed from thumbnail to image
          slug: true,
        },
      },
    },
  });

  successResponse({
    res,
    code: StatusCodes.OK,
    success: true,
    message: "Dummy reviews retrieved successfully",
    data: {
      dummyReviews,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(total / parseInt(limit)),
      },
    },
  });
});

// ==========================================
// GET DUMMY REVIEW BY ID (ADMIN ONLY)
// ==========================================
export const getDummyReviewById = catchAsync(async (req, res) => {
  const { id } = req.params;

  const dummyReview = await prisma.dummyReview.findUnique({
    where: {
      id,
      isDeleted: false,
    },
    include: {
      course: {
        select: {
          id: true,
          title: true,
          image: true, // Changed from thumbnail to image
          slug: true,
        },
      },
    },
  });

  if (!dummyReview) {
    throw new ApiError("Dummy review not found", StatusCodes.NOT_FOUND);
  }

  successResponse({
    res,
    code: StatusCodes.OK,
    success: true,
    message: "Dummy review retrieved successfully",
    data: dummyReview,
  });
});

// ==========================================
// UPDATE DUMMY REVIEW (ADMIN ONLY)
// ==========================================
export const updateDummyReview = catchAsync(async (req, res) => {
  const { id } = req.params;
  let { message, rating, userName, userAvatar, designation, isActive } =
    req.body;

  const existingReview = await prisma.dummyReview.findUnique({
    where: { id, isDeleted: false },
  });

  if (!existingReview) {
    throw new ApiError("Dummy review not found", StatusCodes.NOT_FOUND);
  }

  // Handle avatar upload if file is provided
  if (req.file) {
    const uploadResult = await uploadToCloudinary(
      req.file.buffer,
      req.file.mimetype,
      "dummy-reviews"
    );
    userAvatar = uploadResult.secure_url;

    // Delete old avatar if exists and is from cloudinary
    if (
      existingReview.userAvatar &&
      existingReview.userAvatar.includes("cloudinary")
    ) {
      try {
        await deleteFromCloudinary(existingReview.userAvatar);
      } catch (err) {
        console.error("Failed to delete old avatar:", err.message);
      }
    }
  }

  const updateData = {};
  if (message !== undefined) updateData.message = message;
  if (rating !== undefined) updateData.rating = parseInt(rating);
  if (userName !== undefined) updateData.userName = userName;
  if (userAvatar !== undefined) updateData.userAvatar = userAvatar;
  if (designation !== undefined) updateData.designation = designation;
  if (isActive !== undefined) updateData.isActive = isActive;

  const updatedReview = await prisma.dummyReview.update({
    where: { id },
    data: updateData,
    include: {
      course: {
        select: {
          id: true,
          title: true,
          image: true, // Changed from thumbnail to image
          slug: true,
        },
      },
    },
  });

  successResponse({
    res,
    code: StatusCodes.OK,
    success: true,
    message: "Dummy review updated successfully",
    data: updatedReview,
  });
});

// ==========================================
// DELETE DUMMY REVIEW (ADMIN ONLY)
// ==========================================
export const deleteDummyReview = catchAsync(async (req, res, next) => {
  const { id } = req.params;

  const dummyReview = await prisma.dummyReview.findUnique({
    where: { id, isDeleted: false },
  });

  if (!dummyReview) {
    throw new ApiError("Dummy review not found", StatusCodes.NOT_FOUND);
  }

  // Delete avatar from cloudinary if exists
  if (dummyReview.userAvatar && dummyReview.userAvatar.includes("cloudinary")) {
    try {
      await deleteFromCloudinary(dummyReview.userAvatar, next);
    } catch (err) {
      console.error("Cloudinary delete failed:", err.message);
    }
  }

  // Hard delete
  await prisma.dummyReview.delete({
    where: { id },
  });

  successResponse({
    res,
    code: StatusCodes.OK,
    success: true,
    message: "Dummy review deleted successfully",
    data: null,
  });
});

// ==========================================
// ASSIGN DUMMY REVIEW TO COURSE (ADMIN ONLY)
// ==========================================
export const assignReviewToCourse = catchAsync(async (req, res) => {
  const { id } = req.params;
  const { courseId } = req.body;

  const dummyReview = await prisma.dummyReview.findUnique({
    where: { id, isDeleted: false },
  });

  if (!dummyReview) {
    throw new ApiError("Dummy review not found", StatusCodes.NOT_FOUND);
  }

  // Verify course exists
  const course = await prisma.course.findUnique({
    where: { id: courseId },
  });

  if (!course) {
    throw new ApiError("Course not found", StatusCodes.NOT_FOUND);
  }

  const updatedReview = await prisma.dummyReview.update({
    where: { id },
    data: { courseId },
    include: {
      course: {
        select: {
          id: true,
          title: true,
          image: true, // Changed from thumbnail to image
          slug: true,
        },
      },
    },
  });

  successResponse({
    res,
    code: StatusCodes.OK,
    success: true,
    message: "Dummy review assigned to course successfully",
    data: updatedReview,
  });
});

// ==========================================
// UNASSIGN DUMMY REVIEW FROM COURSE (ADMIN ONLY)
// ==========================================
export const unassignReviewFromCourse = catchAsync(async (req, res) => {
  const { id } = req.params;

  const dummyReview = await prisma.dummyReview.findUnique({
    where: { id, isDeleted: false },
  });

  if (!dummyReview) {
    throw new ApiError("Dummy review not found", StatusCodes.NOT_FOUND);
  }

  const updatedReview = await prisma.dummyReview.update({
    where: { id },
    data: { courseId: null },
  });

  successResponse({
    res,
    code: StatusCodes.OK,
    success: true,
    message: "Dummy review unassigned from course successfully",
    data: updatedReview,
  });
});

// ==========================================
// GET DUMMY REVIEWS BY COURSE (PUBLIC)
// ==========================================
export const getDummyReviewsByCourse = catchAsync(async (req, res) => {
  const { courseId } = req.params;
  const { limit = 10 } = req.query;

  // Verify course exists
  const course = await prisma.course.findUnique({
    where: { id: courseId },
  });

  if (!course) {
    throw new ApiError("Course not found", StatusCodes.NOT_FOUND);
  }

  const dummyReviews = await prisma.dummyReview.findMany({
    where: {
      courseId,
      isActive: true,
      isDeleted: false,
    },
    take: parseInt(limit),
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      message: true,
      rating: true,
      userName: true,
      userAvatar: true,
      designation: true,
      createdAt: true,
    },
  });

  successResponse({
    res,
    code: StatusCodes.OK,
    success: true,
    message: "Dummy reviews retrieved successfully",
    data: dummyReviews,
  });
});

// ==========================================
// TOGGLE ACTIVE STATUS (ADMIN ONLY)
// ==========================================
export const toggleActiveStatus = catchAsync(async (req, res) => {
  const { id } = req.params;

  const dummyReview = await prisma.dummyReview.findUnique({
    where: { id, isDeleted: false },
  });

  if (!dummyReview) {
    throw new ApiError("Dummy review not found", StatusCodes.NOT_FOUND);
  }

  const updatedReview = await prisma.dummyReview.update({
    where: { id },
    data: { isActive: !dummyReview.isActive },
  });

  successResponse({
    res,
    code: StatusCodes.OK,
    success: true,
    message: `Dummy review ${updatedReview.isActive ? "activated" : "deactivated"} successfully`,
    data: updatedReview,
  });
});

// ==========================================
// GET DUMMY REVIEW STATISTICS (ADMIN)
// ==========================================
export const getDummyReviewStats = catchAsync(async (req, res) => {
  const totalReviews = await prisma.dummyReview.count({
    where: { isDeleted: false },
  });

  const activeReviews = await prisma.dummyReview.count({
    where: { isActive: true, isDeleted: false },
  });

  const assignedReviews = await prisma.dummyReview.count({
    where: { courseId: { not: null }, isDeleted: false },
  });

  const unassignedReviews = await prisma.dummyReview.count({
    where: { courseId: null, isDeleted: false },
  });

  const averageRating = await prisma.dummyReview.aggregate({
    _avg: { rating: true },
    where: { isDeleted: false },
  });

  const ratingDistribution = await prisma.dummyReview.groupBy({
    by: ["rating"],
    _count: { id: true },
    where: { isDeleted: false },
    orderBy: { rating: "desc" },
  });

  successResponse({
    res,
    code: StatusCodes.OK,
    success: true,
    message: "Dummy review statistics retrieved successfully",
    data: {
      totalReviews,
      activeReviews,
      assignedReviews,
      unassignedReviews,
      averageRating: averageRating._avg.rating || 0,
      ratingDistribution,
    },
  });
});
