import catchAsync from "../../utils/catch.async.js";
import prisma from "../../config/prisma.js";
import successResponse from "../../utils/success.response.js";
import ApiError from "../../utils/api.error.js";
import { StatusCodes } from "http-status-codes";

// Create Criteria
export const createCriteria = catchAsync(async (req, res) => {
  const {
    stateLicenses,
    cccsRequired,
    otherRequiredQualifications,
    acceptSuperVision,
    annualSalary,
    jobType,
    pto,
    setting,
    location,
    slpInsiderPick,
    employmentType,
    benefits,
    focusArea,
    trainingProgram,
  } = req.body;

  const criteria = await prisma.criteria.create({
    data: {
      stateLicenses,
      cccsRequired,
      otherRequiredQualifications,
      acceptSuperVision,
      annualSalary,
      jobType,
      pto,
      setting,
      location,
      slpInsiderPick,
      employmentType,
      benefits,
      focusArea,
      trainingProgram,
    },
  });

  successResponse({
    res,
    code: StatusCodes.CREATED,
    success: true,
    message: "Criteria created successfully",
    data: criteria,
  });
});

// Get Criteria by ID
export const getCriteria = catchAsync(async (req, res) => {
  const { id } = req.params;

  const criteria = await prisma.criteria.findUnique({
    where: { id },
    include: {
      jobs: {
        select: {
          id: true,
          companyName: true,
          workLocation: true,
          setting: true,
          jobDescription: true,
          isActive: true,
        },
      },
    },
  });

  if (!criteria) {
    throw new ApiError("Criteria not found", StatusCodes.NOT_FOUND);
  }

  successResponse({
    res,
    code: StatusCodes.OK,
    success: true,
    message: "Criteria retrieved successfully",
    data: criteria,
  });
});

// Update Criteria
export const updateCriteria = catchAsync(async (req, res) => {
  const { id } = req.params;
  const updateData = req.body;

  const existingCriteria = await prisma.criteria.findUnique({
    where: { id },
  });

  if (!existingCriteria) {
    throw new ApiError("Criteria not found", StatusCodes.NOT_FOUND);
  }

  const updatedCriteria = await prisma.criteria.update({
    where: { id },
    data: updateData,
    include: {
      jobs: {
        select: {
          id: true,
          companyName: true,
          workLocation: true,
        },
      },
    },
  });

  successResponse({
    res,
    code: StatusCodes.OK,
    success: true,
    message: "Criteria updated successfully",
    data: updatedCriteria,
  });
});

// Delete Criteria
export const deleteCriteria = catchAsync(async (req, res) => {
  const { id } = req.params;

  const existingCriteria = await prisma.criteria.findUnique({
    where: { id },
  });

  if (!existingCriteria) {
    throw new ApiError("Criteria not found", StatusCodes.NOT_FOUND);
  }

  // Check if there are jobs associated with this criteria
  const associatedJobs = await prisma.job.count({
    where: { criteriaId: id },
  });

  if (associatedJobs > 0) {
    throw new ApiError(
      "Cannot delete criteria. There are jobs associated with it. Please delete the jobs first.",
      StatusCodes.CONFLICT
    );
  }

  await prisma.criteria.delete({
    where: { id },
  });

  successResponse({
    res,
    code: StatusCodes.OK,
    success: true,
    message: "Criteria deleted successfully",
    data: null,
  });
});

// Get All Criteria (Admin only)
export const getAllCriteria = catchAsync(async (req, res) => {
  const { page = 1, limit = 10, search } = req.query;

  const skip = (parseInt(page) - 1) * parseInt(limit);

  let whereClause = {};

  if (search) {
    whereClause = {
      OR: [
        { stateLicenses: { contains: search, mode: "insensitive" } },
        { focusArea: { contains: search, mode: "insensitive" } },
        { location: { contains: search, mode: "insensitive" } },
        { setting: { contains: search, mode: "insensitive" } },
      ],
    };
  }

  const [criteria, totalCount] = await Promise.all([
    prisma.criteria.findMany({
      where: whereClause,
      include: {
        jobs: {
          select: {
            id: true,
            companyName: true,
            workLocation: true,
            isActive: true,
          },
        },
      },
      skip,
      take: parseInt(limit),
      orderBy: {
        createdAt: "desc",
      },
    }),
    prisma.criteria.count({ where: whereClause }),
  ]);

  successResponse({
    res,
    code: StatusCodes.OK,
    success: true,
    message: "All criteria retrieved successfully",
    data: {
      criteria,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(totalCount / parseInt(limit)),
        totalCount,
        hasNext: skip + criteria.length < totalCount,
        hasPrev: parseInt(page) > 1,
      },
    },
  });
});
