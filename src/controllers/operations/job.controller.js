import catchAsync from "../../utils/catch.async.js";
import prisma from "../../config/prisma.js";
import successResponse from "../../utils/success.response.js";
import ApiError from "../../utils/api.error.js";
import { StatusCodes } from "http-status-codes";

// Create Job (Center Partner only)
export const createJob = catchAsync(async (req, res) => {
  const {
    jobDescription,
    setting,
    caseloadCap,
    dedicatedSpace,
    coreFunctions,
    payRange,
    clientSchedulesAffectPay,
    benefits,
    productivityRequirements,
    schedule,
    additionalWorkHours,
    fullPayForAllHours,
    payCalculation,
    stipends,
    reimbursements,
    pto,
    holidays,
    parentalLeavePolicy,
    nonCompeteClause,
    nonSolicitationClause,
    companyName,
    workLocation,
    companyWebsite,
    termsAgreed,
    criteriaId,
  } = req.body;

  const userId = req.user.id;

  // Check if user is a center partner
  const centerPartner = await prisma.centerPartner.findUnique({
    where: { userId },
  });

  if (!centerPartner) {
    throw new ApiError(
      "Only center partners can create jobs",
      StatusCodes.FORBIDDEN
    );
  }

  // Verify criteria exists
  const criteria = await prisma.criteria.findUnique({
    where: { id: criteriaId },
  });

  if (!criteria) {
    throw new ApiError("Criteria not found", StatusCodes.NOT_FOUND);
  }

  const job = await prisma.job.create({
    data: {
      jobDescription,
      setting,
      caseloadCap,
      dedicatedSpace,
      coreFunctions,
      payRange,
      clientSchedulesAffectPay,
      benefits,
      productivityRequirements,
      schedule,
      additionalWorkHours,
      fullPayForAllHours,
      payCalculation,
      stipends,
      reimbursements,
      pto,
      holidays,
      parentalLeavePolicy,
      nonCompeteClause,
      nonSolicitationClause,
      companyName,
      workLocation,
      companyWebsite,
      termsAgreed,
      createdBy: userId,
      centerId: centerPartner.id,
      criteriaId,
    },
    include: {
      criteria: true,
      centerPartner: {
        select: {
          companyOrganizationName: true,
          companyEmail: true,
          companyPhoneNumber: true,
        },
      },
      creator: {
        select: {
          email: true,
          profile: {
            select: {
              givenName: true,
              surname: true,
            },
          },
        },
      },
    },
  });

  successResponse({
    res,
    code: StatusCodes.CREATED,
    success: true,
    message: "Job created successfully",
    data: job,
  });
});

// Get Job by ID
export const getJob = catchAsync(async (req, res) => {
  const { id } = req.params;

  const job = await prisma.job.findFirst({
    where: {
      id,
      isDeleted: false,
    },
    include: {
      criteria: true,
      centerPartner: {
        select: {
          companyOrganizationName: true,
          companyEmail: true,
          companyPhoneNumber: true,
          image: true,
          video: true,
        },
      },
      creator: {
        select: {
          email: true,
          profile: {
            select: {
              givenName: true,
              surname: true,
              avatar: true,
            },
          },
        },
      },
      applications: {
        select: {
          id: true,
          status: true,
          appliedAt: true,
          user: {
            select: {
              email: true,
              profile: {
                select: {
                  givenName: true,
                  surname: true,
                },
              },
            },
          },
        },
      },
    },
  });

  if (!job) {
    throw new ApiError("Job not found", StatusCodes.NOT_FOUND);
  }

  successResponse({
    res,
    code: StatusCodes.OK,
    success: true,
    message: "Job retrieved successfully",
    data: job,
  });
});

// Get My Jobs (Center Partner's own jobs)
export const getMyJobs = catchAsync(async (req, res) => {
  const userId = req.user.id;
  const { page = 1, limit = 10, isActive } = req.query;

  const centerPartner = await prisma.centerPartner.findUnique({
    where: { userId },
  });

  if (!centerPartner) {
    throw new ApiError(
      "Only center partners can view their jobs",
      StatusCodes.FORBIDDEN
    );
  }

  const skip = (parseInt(page) - 1) * parseInt(limit);

  let whereClause = {
    centerId: centerPartner.id,
    isDeleted: false,
  };

  if (isActive !== undefined) {
    whereClause.isActive = isActive === "true";
  }

  const [jobs, totalCount] = await Promise.all([
    prisma.job.findMany({
      where: whereClause,
      include: {
        criteria: true,
        applications: {
          select: {
            id: true,
            status: true,
          },
        },
      },
      skip,
      take: parseInt(limit),
      orderBy: {
        createdAt: "desc",
      },
    }),
    prisma.job.count({ where: whereClause }),
  ]);

  successResponse({
    res,
    code: StatusCodes.OK,
    success: true,
    message: "My jobs retrieved successfully",
    data: {
      jobs,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(totalCount / parseInt(limit)),
        totalCount,
        hasNext: skip + jobs.length < totalCount,
        hasPrev: parseInt(page) > 1,
      },
    },
  });
});

// Update Job (Only creator can update)
export const updateJob = catchAsync(async (req, res) => {
  const { id } = req.params;
  const userId = req.user.id;
  const updateData = req.body;

  const existingJob = await prisma.job.findFirst({
    where: {
      id,
      isDeleted: false,
    },
  });

  if (!existingJob) {
    throw new ApiError("Job not found", StatusCodes.NOT_FOUND);
  }

  // Check if user is the creator
  if (existingJob.createdBy !== userId) {
    throw new ApiError(
      "You don't have permission to update this job",
      StatusCodes.FORBIDDEN
    );
  }

  // If criteriaId is being updated, verify it exists
  if (updateData.criteriaId) {
    const criteria = await prisma.criteria.findUnique({
      where: { id: updateData.criteriaId },
    });

    if (!criteria) {
      throw new ApiError("Criteria not found", StatusCodes.NOT_FOUND);
    }
  }

  const updatedJob = await prisma.job.update({
    where: { id },
    data: updateData,
    include: {
      criteria: true,
      centerPartner: {
        select: {
          companyOrganizationName: true,
        },
      },
    },
  });

  successResponse({
    res,
    code: StatusCodes.OK,
    success: true,
    message: "Job updated successfully",
    data: updatedJob,
  });
});

// Soft Delete Job
export const deleteJob = catchAsync(async (req, res) => {
  const { id } = req.params;
  const userId = req.user.id;

  const existingJob = await prisma.job.findFirst({
    where: {
      id,
      isDeleted: false,
    },
  });

  if (!existingJob) {
    throw new ApiError("Job not found", StatusCodes.NOT_FOUND);
  }

  // Check if user is the creator
  if (existingJob.createdBy !== userId) {
    throw new ApiError(
      "You don't have permission to delete this job",
      StatusCodes.FORBIDDEN
    );
  }

  await prisma.job.update({
    where: { id },
    data: { isDeleted: true, isActive: false },
  });

  successResponse({
    res,
    code: StatusCodes.OK,
    success: true,
    message: "Job deleted successfully",
    data: null,
  });
});

// Toggle Job Active Status
export const toggleJobStatus = catchAsync(async (req, res) => {
  const { id } = req.params;
  const userId = req.user.id;

  const existingJob = await prisma.job.findFirst({
    where: {
      id,
      isDeleted: false,
    },
  });

  if (!existingJob) {
    throw new ApiError("Job not found", StatusCodes.NOT_FOUND);
  }

  if (existingJob.createdBy !== userId) {
    throw new ApiError(
      "You don't have permission to update this job",
      StatusCodes.FORBIDDEN
    );
  }

  const updatedJob = await prisma.job.update({
    where: { id },
    data: { isActive: !existingJob.isActive },
  });

  successResponse({
    res,
    code: StatusCodes.OK,
    success: true,
    message: `Job ${updatedJob.isActive ? "activated" : "deactivated"} successfully`,
    data: updatedJob,
  });
});

// Get All Jobs (Public - for job seekers)
export const getAllJobs = catchAsync(async (req, res) => {
  const {
    page = 1,
    limit = 10,
    search,
    setting,
    location,
    employmentType,
    minSalary,
    maxSalary,
  } = req.query;

  const skip = (parseInt(page) - 1) * parseInt(limit);

  let whereClause = {
    isActive: true,
    isDeleted: false,
  };

  if (search) {
    whereClause.OR = [
      { companyName: { contains: search, mode: "insensitive" } },
      { workLocation: { contains: search, mode: "insensitive" } },
      { jobDescription: { contains: search, mode: "insensitive" } },
    ];
  }

  if (setting) {
    whereClause.setting = { contains: setting, mode: "insensitive" };
  }

  // Filter by criteria fields
  const criteriaFilters = {};
  if (location) {
    criteriaFilters.location = { contains: location, mode: "insensitive" };
  }
  if (employmentType) {
    criteriaFilters.employmentType = employmentType;
  }
  if (minSalary || maxSalary) {
    criteriaFilters.annualSalary = {};
    if (minSalary) criteriaFilters.annualSalary.gte = parseInt(minSalary);
    if (maxSalary) criteriaFilters.annualSalary.lte = parseInt(maxSalary);
  }

  if (Object.keys(criteriaFilters).length > 0) {
    whereClause.criteria = criteriaFilters;
  }

  const [jobs, totalCount] = await Promise.all([
    prisma.job.findMany({
      where: whereClause,
      include: {
        criteria: {
          select: {
            stateLicenses: true,
            jobType: true,
            employmentType: true,
            annualSalary: true,
            pto: true,
            benefits: true,
            focusArea: true,
            setting: true,
            location: true,
          },
        },
        centerPartner: {
          select: {
            companyOrganizationName: true,
            image: true,
          },
        },
        _count: {
          select: {
            applications: true,
          },
        },
      },
      skip,
      take: parseInt(limit),
      orderBy: {
        createdAt: "desc",
      },
    }),
    prisma.job.count({ where: whereClause }),
  ]);

  successResponse({
    res,
    code: StatusCodes.OK,
    success: true,
    message: "All jobs retrieved successfully",
    data: {
      jobs,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(totalCount / parseInt(limit)),
        totalCount,
        hasNext: skip + jobs.length < totalCount,
        hasPrev: parseInt(page) > 1,
      },
    },
  });
});

// Get All Jobs (Admin)
export const getAllJobsAdmin = catchAsync(async (req, res) => {
  const { page = 1, limit = 10, search, isActive, isDeleted } = req.query;

  const skip = (parseInt(page) - 1) * parseInt(limit);

  let whereClause = {};

  if (search) {
    whereClause.OR = [
      { companyName: { contains: search, mode: "insensitive" } },
      { workLocation: { contains: search, mode: "insensitive" } },
      {
        centerPartner: {
          companyOrganizationName: { contains: search, mode: "insensitive" },
        },
      },
    ];
  }

  if (isActive !== undefined) {
    whereClause.isActive = isActive === "true";
  }

  if (isDeleted !== undefined) {
    whereClause.isDeleted = isDeleted === "true";
  }

  const [jobs, totalCount] = await Promise.all([
    prisma.job.findMany({
      where: whereClause,
      include: {
        criteria: true,
        centerPartner: {
          select: {
            companyOrganizationName: true,
            companyEmail: true,
            user: {
              select: {
                email: true,
                profile: {
                  select: {
                    givenName: true,
                    surname: true,
                  },
                },
              },
            },
          },
        },
        _count: {
          select: {
            applications: true,
          },
        },
      },
      skip,
      take: parseInt(limit),
      orderBy: {
        createdAt: "desc",
      },
    }),
    prisma.job.count({ where: whereClause }),
  ]);

  successResponse({
    res,
    code: StatusCodes.OK,
    success: true,
    message: "All jobs retrieved successfully",
    data: {
      jobs,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(totalCount / parseInt(limit)),
        totalCount,
        hasNext: skip + jobs.length < totalCount,
        hasPrev: parseInt(page) > 1,
      },
    },
  });
});
