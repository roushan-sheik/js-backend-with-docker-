import catchAsync from "../../utils/catch.async.js";
import prisma from "../../config/prisma.js";
import successResponse from "../../utils/success.response.js";
import ApiError from "../../utils/api.error.js";
import { StatusCodes } from "http-status-codes";

// Apply for a Job
export const applyForJob = catchAsync(async (req, res) => {
  const { jobId, coverLetter, resume } = req.body;
  const userId = req.user.id;

  // Check if job exists and is active
  const job = await prisma.job.findFirst({
    where: {
      id: jobId,
      isActive: true,
      isDeleted: false,
    },
  });

  if (!job) {
    throw new ApiError(
      "Job not found or no longer accepting applications",
      StatusCodes.NOT_FOUND
    );
  }

  // Check if user already applied
  const existingApplication = await prisma.jobApplication.findUnique({
    where: {
      userId_jobId: {
        userId,
        jobId,
      },
    },
  });

  if (existingApplication) {
    throw new ApiError(
      "You have already applied for this job",
      StatusCodes.CONFLICT
    );
  }

  const application = await prisma.jobApplication.create({
    data: {
      userId,
      jobId,
      coverLetter,
      resume,
      status: "PENDING",
    },
    include: {
      job: {
        select: {
          companyName: true,
          workLocation: true,
          setting: true,
          centerPartner: {
            select: {
              companyOrganizationName: true,
            },
          },
        },
      },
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
  });

  successResponse({
    res,
    code: StatusCodes.CREATED,
    success: true,
    message: "Job application submitted successfully",
    data: application,
  });
});

// Get My Applications (User)
export const getMyApplications = catchAsync(async (req, res) => {
  const userId = req.user.id;
  const { page = 1, limit = 10, status } = req.query;

  const skip = (parseInt(page) - 1) * parseInt(limit);

  let whereClause = {
    userId,
  };

  if (status) {
    whereClause.status = status;
  }

  const [applications, totalCount] = await Promise.all([
    prisma.jobApplication.findMany({
      where: whereClause,
      include: {
        job: {
          select: {
            id: true,
            companyName: true,
            workLocation: true,
            setting: true,
            jobDescription: true,
            isActive: true,
            centerPartner: {
              select: {
                companyOrganizationName: true,
                image: true,
              },
            },
            criteria: {
              select: {
                annualSalary: true,
                employmentType: true,
                jobType: true,
              },
            },
          },
        },
      },
      skip,
      take: parseInt(limit),
      orderBy: {
        appliedAt: "desc",
      },
    }),
    prisma.jobApplication.count({ where: whereClause }),
  ]);

  successResponse({
    res,
    code: StatusCodes.OK,
    success: true,
    message: "Applications retrieved successfully",
    data: {
      applications,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(totalCount / parseInt(limit)),
        totalCount,
        hasNext: skip + applications.length < totalCount,
        hasPrev: parseInt(page) > 1,
      },
    },
  });
});

// Get Application by ID
export const getApplication = catchAsync(async (req, res) => {
  const { id } = req.params;
  const userId = req.user.id;

  const application = await prisma.jobApplication.findUnique({
    where: { id },
    include: {
      job: {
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
        },
      },
      user: {
        select: {
          email: true,
          profile: {
            select: {
              givenName: true,
              surname: true,
              avatar: true,
              phoneNumber: true,
            },
          },
        },
      },
    },
  });

  if (!application) {
    throw new ApiError("Application not found", StatusCodes.NOT_FOUND);
  }

  // Check if user owns the application or is the job creator
  if (application.userId !== userId && application.job.createdBy !== userId) {
    throw new ApiError(
      "You don't have permission to view this application",
      StatusCodes.FORBIDDEN
    );
  }

  successResponse({
    res,
    code: StatusCodes.OK,
    success: true,
    message: "Application retrieved successfully",
    data: application,
  });
});

// Update Application Status (Center Partner only)
export const updateApplicationStatus = catchAsync(async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  const userId = req.user.id;

  const application = await prisma.jobApplication.findUnique({
    where: { id },
    include: {
      job: true,
    },
  });

  if (!application) {
    throw new ApiError("Application not found", StatusCodes.NOT_FOUND);
  }

  // Check if user is the job creator
  if (application.job.createdBy !== userId) {
    throw new ApiError(
      "Only the job creator can update application status",
      StatusCodes.FORBIDDEN
    );
  }

  const updatedApplication = await prisma.jobApplication.update({
    where: { id },
    data: { status },
    include: {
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
      job: {
        select: {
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
    message: "Application status updated successfully",
    data: updatedApplication,
  });
});

// Withdraw Application (User only)
export const withdrawApplication = catchAsync(async (req, res) => {
  const { id } = req.params;
  const userId = req.user.id;

  const application = await prisma.jobApplication.findUnique({
    where: { id },
  });

  if (!application) {
    throw new ApiError("Application not found", StatusCodes.NOT_FOUND);
  }

  if (application.userId !== userId) {
    throw new ApiError(
      "You don't have permission to withdraw this application",
      StatusCodes.FORBIDDEN
    );
  }

  if (application.status !== "PENDING") {
    throw new ApiError(
      "Only pending applications can be withdrawn",
      StatusCodes.BAD_REQUEST
    );
  }

  await prisma.jobApplication.delete({
    where: { id },
  });

  successResponse({
    res,
    code: StatusCodes.OK,
    success: true,
    message: "Application withdrawn successfully",
    data: null,
  });
});

// Get Applications for a Job (Center Partner only)
export const getJobApplications = catchAsync(async (req, res) => {
  const { jobId } = req.params;
  const { page = 1, limit = 10, status } = req.query;
  const userId = req.user.id;

  // Check if job exists and user is the creator
  const job = await prisma.job.findFirst({
    where: {
      id: jobId,
      createdBy: userId,
    },
  });

  if (!job) {
    throw new ApiError(
      "Job not found or you don't have permission",
      StatusCodes.NOT_FOUND
    );
  }

  const skip = (parseInt(page) - 1) * parseInt(limit);

  let whereClause = {
    jobId,
  };

  if (status) {
    whereClause.status = status;
  }

  const [applications, totalCount] = await Promise.all([
    prisma.jobApplication.findMany({
      where: whereClause,
      include: {
        user: {
          select: {
            email: true,
            profile: {
              select: {
                givenName: true,
                surname: true,
                avatar: true,
                phoneNumber: true,
                bio: true,
              },
            },
          },
        },
      },
      skip,
      take: parseInt(limit),
      orderBy: {
        appliedAt: "desc",
      },
    }),
    prisma.jobApplication.count({ where: whereClause }),
  ]);

  successResponse({
    res,
    code: StatusCodes.OK,
    success: true,
    message: "Job applications retrieved successfully",
    data: {
      applications,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(totalCount / parseInt(limit)),
        totalCount,
        hasNext: skip + applications.length < totalCount,
        hasPrev: parseInt(page) > 1,
      },
    },
  });
});

// Get All Applications (Admin only)
export const getAllApplications = catchAsync(async (req, res) => {
  const { page = 1, limit = 10, search, status } = req.query;

  const skip = (parseInt(page) - 1) * parseInt(limit);

  let whereClause = {};

  if (status) {
    whereClause.status = status;
  }

  if (search) {
    whereClause.OR = [
      {
        job: {
          companyName: { contains: search, mode: "insensitive" },
        },
      },
      {
        user: {
          email: { contains: search, mode: "insensitive" },
        },
      },
      {
        user: {
          profile: {
            givenName: { contains: search, mode: "insensitive" },
          },
        },
      },
    ];
  }

  const [applications, totalCount] = await Promise.all([
    prisma.jobApplication.findMany({
      where: whereClause,
      include: {
        user: {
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
        job: {
          select: {
            companyName: true,
            workLocation: true,
            setting: true,
            isActive: true,
            centerPartner: {
              select: {
                companyOrganizationName: true,
              },
            },
          },
        },
      },
      skip,
      take: parseInt(limit),
      orderBy: {
        appliedAt: "desc",
      },
    }),
    prisma.jobApplication.count({ where: whereClause }),
  ]);

  successResponse({
    res,
    code: StatusCodes.OK,
    success: true,
    message: "All applications retrieved successfully",
    data: {
      applications,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(totalCount / parseInt(limit)),
        totalCount,
        hasNext: skip + applications.length < totalCount,
        hasPrev: parseInt(page) > 1,
      },
    },
  });
});

// Get Application Statistics (Center Partner)
export const getApplicationStats = catchAsync(async (req, res) => {
  const userId = req.user.id;

  const centerPartner = await prisma.centerPartner.findUnique({
    where: { userId },
  });

  if (!centerPartner) {
    throw new ApiError(
      "Only center partners can view statistics",
      StatusCodes.FORBIDDEN
    );
  }

  const stats = await prisma.jobApplication.groupBy({
    by: ["status"],
    where: {
      job: {
        centerId: centerPartner.id,
      },
    },
    _count: {
      id: true,
    },
  });

  const totalApplications = await prisma.jobApplication.count({
    where: {
      job: {
        centerId: centerPartner.id,
      },
    },
  });

  const formattedStats = {
    total: totalApplications,
    pending: stats.find((s) => s.status === "PENDING")?._count.id || 0,
    accepted: stats.find((s) => s.status === "ACCEPTED")?._count.id || 0,
    rejected: stats.find((s) => s.status === "REJECTED")?._count.id || 0,
  };

  successResponse({
    res,
    code: StatusCodes.OK,
    success: true,
    message: "Application statistics retrieved successfully",
    data: formattedStats,
  });
});
