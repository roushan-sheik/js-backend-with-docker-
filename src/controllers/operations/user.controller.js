import catchAsync from "../../utils/catch.async.js";
import prisma from "../../config/prisma.js";
import successResponse from "../../utils/success.response.js";
import ApiError from "../../utils/api.error.js";
import { StatusCodes } from "http-status-codes";

// Helper: Format user for list APIs (getAllUsers, getAllActiveUsers)
const formatUserForList = (user) => ({
  id: user.id,
  avatar: user.profile?.avatar || null,
  fullName: user.profile
    ? `${user.profile.givenName || ""} ${user.profile.surname || ""}`.trim() ||
      user.userName
    : user.userName,
  email: user.email,
  status: user.status,
  joined: user.createdAt,
  lastLoggedIn: user.lastLoginAt || null,
});

// Validation for sorting
const allowedSortFields = [
  "createdAt",
  "userName",
  "email",
  "status",
  "lastLoginAt",
];
const validateSort = (sortBy, sortOrder) => {
  const field = allowedSortFields.includes(sortBy) ? sortBy : "createdAt";
  const order = ["asc", "desc"].includes(sortOrder?.toLowerCase())
    ? sortOrder.toLowerCase()
    : "desc";
  return { field, order };
};

// Reused helper for profile completion
const calculateProfileCompletion = (userProfile) => {
  const sections = [
    {
      weight: 0.4,
      fields: [
        userProfile.profile?.givenName,
        userProfile.profile?.surname,
        userProfile.profile?.dateOfBirth,
        userProfile.profile?.gender,
        userProfile.profile?.mobile,
      ],
    },
    {
      weight: 0.3,
      fields: [
        userProfile.address?.residentialAddress,
        userProfile.address?.city,
        userProfile.address?.state,
        userProfile.address?.zip,
      ],
    },
    {
      weight: 0.3,
      fields: [
        userProfile.jobProfile?.jobTitle,
        userProfile.jobProfile?.expectedAnnualSalary,
        userProfile.jobProfile?.employment,
        userProfile.jobProfile?.jobType,
      ],
    },
  ];

  let totalCompletion = 0;
  sections.forEach((section) => {
    const completedFields = section.fields.filter(
      (field) => field !== null && field !== undefined && field !== ""
    ).length;
    const sectionCompletion = (completedFields / section.fields.length) * 100;
    totalCompletion += sectionCompletion * section.weight;
  });

  return Math.round(totalCompletion);
};

// ==========================================
// GET ADMIN DASHBOARD COUNTS (Admin Only)
// ==========================================
export const getAdminCounts = catchAsync(async (req, res) => {
  const [
    totalUsers,
    activeUsers,
    blockedUsers,
    deletedUsers,
    totalApplications,
    totalResumes,
  ] = await Promise.all([
    prisma.user.count({ where: { isDeleted: false } }),
    prisma.user.count({ where: { status: "ACTIVE", isDeleted: false } }),
    prisma.user.count({ where: { status: "BLOCKED", isDeleted: false } }),
    prisma.user.count({ where: { isDeleted: true } }),
    prisma.jobApplication.count(),
    prisma.resumeUpload.count(),
  ]);

  successResponse({
    res,
    code: StatusCodes.OK,
    success: true,
    message: "Counts retrieved successfully",
    data: {
      totalUsers,
      activeUsers,
      blockedUsers,
      deletedUsers,
      totalApplications,
      totalResumes,
    },
  });
});

// ==========================================
// GET SINGLE USER BY ID (Admin Only) - Full Details
// ==========================================
export const getUserById = catchAsync(async (req, res) => {
  const { userId } = req.params;

  const user = await prisma.user.findUnique({
    where: {
      id: userId,
      isDeleted: false,
    },
    select: {
      id: true,
      userName: true,
      email: true,
      status: true,
      needPasswordChange: true,
      lastLoginAt: true,
      profile: {
        select: {
          id: true,
          givenName: true,
          middleName: true,
          surname: true,
          avatar: true,
          dateOfBirth: true,
          placeOfBirth: true,
          gender: true,
          mobile: true,
          otherPhone: true,
          careerGoals: true,
          referFriend: true,
          certification: true,
          asaCertification: true,
        },
      },
      address: {
        select: {
          id: true,
          type: true,
          residentialAddress: true,
          postalAddress: true,
          sameAsResidentialAddress: true,
          city: true,
          state: true,
          zip: true,
          country: true,
        },
      },
      jobProfile: {
        select: {
          id: true,
          expectedAnnualSalary: true,
          jobTitle: true,
          setting: true,
          employment: true,
          jobType: true,
          workSetting: true,
          location: true,
          benefits: true,
          ptoDays: true,
          insiderPick: true,
        },
      },
      userRoles: {
        select: {
          role: {
            select: {
              roleName: true,
              description: true,
            },
          },
          assignedAt: true,
        },
      },
      _count: {
        select: {
          resumeUploads: true,
          jobApplications: true,
        },
      },
    },
  });

  if (!user) {
    throw new ApiError("User not found or deleted", StatusCodes.NOT_FOUND);
  }

  const roles = user.userRoles.map((ur) => ur.role.roleName);
  const completionPercentage = calculateProfileCompletion(user);

  successResponse({
    res,
    code: StatusCodes.OK,
    success: true,
    message: "User retrieved successfully",
    data: {
      ...user,
      userRoles: undefined,
      roles,
      resumeCount: user._count.resumeUploads,
      applicationCount: user._count.jobApplications,
      _count: undefined,
      profileCompletion: completionPercentage,
    },
  });
});

// ==========================================
// GET ALL USERS (Admin Only) - Minimal Fields
// ==========================================
export const getAllUsers = catchAsync(async (req, res) => {
  const {
    page = 1,
    limit = 10,
    search = "",
    status,
    role,
    sortBy = "createdAt",
    sortOrder = "desc",
  } = req.query;

  const pageNum = Math.max(1, parseInt(page) || 1);
  const limitNum = Math.min(100, Math.max(1, parseInt(limit) || 10));
  const skip = (pageNum - 1) * limitNum;

  // Convert query status to uppercase
  const statusUpper = status ? status.toUpperCase() : undefined;

  const { field: sortField, order: sortOrderValidated } = validateSort(
    sortBy,
    sortOrder
  );

  const where = {
    isDeleted: false,
    ...(statusUpper && { status: statusUpper }),
    ...(role && {
      userRoles: { some: { role: { roleName: role } } },
    }),
    ...(search && {
      OR: [
        { userName: { contains: search, mode: "insensitive" } },
        { email: { contains: search, mode: "insensitive" } },
        { profile: { givenName: { contains: search, mode: "insensitive" } } },
        { profile: { surname: { contains: search, mode: "insensitive" } } },
      ],
    }),
  };

  const [users, total] = await Promise.all([
    prisma.user.findMany({
      where,
      skip,
      take: limitNum,
      orderBy: { [sortField]: sortOrderValidated },
      select: {
        id: true,
        userName: true,
        email: true,
        status: true,
        createdAt: true,
        lastLoginAt: true,
        profile: {
          select: { givenName: true, surname: true, avatar: true },
        },
      },
    }),
    prisma.user.count({ where }),
  ]);

  const formattedUsers = users.map(formatUserForList);

  successResponse({
    res,
    code: StatusCodes.OK,
    success: true,
    message: "All users retrieved successfully",
    data: {
      users: formattedUsers,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum),
      },
    },
  });
});

// ==========================================
// GET ALL ACTIVE USERS (Admin Only) - Minimal Fields
// ==========================================
export const getAllActiveUsers = catchAsync(async (req, res) => {
  const {
    page = 1,
    limit = 10,
    search = "",
    role,
    sortBy = "createdAt",
    sortOrder = "desc",
  } = req.query;

  const pageNum = Math.max(1, parseInt(page) || 1);
  const limitNum = Math.min(100, Math.max(1, parseInt(limit) || 10));
  const skip = (pageNum - 1) * limitNum;

  const { field: sortField, order: sortOrderValidated } = validateSort(
    sortBy,
    sortOrder
  );

  const where = {
    isDeleted: false,
    status: "ACTIVE",
    ...(role && {
      userRoles: { some: { role: { roleName: role } } },
    }),
    ...(search && {
      OR: [
        { userName: { contains: search, mode: "insensitive" } },
        { email: { contains: search, mode: "insensitive" } },
        { profile: { givenName: { contains: search, mode: "insensitive" } } },
        { profile: { surname: { contains: search, mode: "insensitive" } } },
      ],
    }),
  };

  const [users, total] = await Promise.all([
    prisma.user.findMany({
      where,
      skip,
      take: limitNum,
      orderBy: { [sortField]: sortOrderValidated },
      select: {
        id: true,
        userName: true,
        email: true,
        status: true,
        createdAt: true,
        lastLoginAt: true,
        profile: {
          select: { givenName: true, surname: true, avatar: true },
        },
      },
    }),
    prisma.user.count({ where }),
  ]);

  const formattedUsers = users.map(formatUserForList);

  successResponse({
    res,
    code: StatusCodes.OK,
    success: true,
    message: "Active users retrieved successfully",
    data: {
      users: formattedUsers,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum),
      },
    },
  });
});

// ==========================================
// UPDATE USER STATUS (Admin Only)
// ==========================================
export const updateUserStatus = catchAsync(async (req, res) => {
  const { userId } = req.params;
  const { status } = req.body;

  const statusUpper = status.toUpperCase();

  // Validate status
  if (!["ACTIVE", "BLOCKED", "DELETED"].includes(statusUpper)) {
    throw new ApiError("Invalid status value", StatusCodes.BAD_REQUEST);
  }

  const user = await prisma.user.findUnique({
    where: { id: userId, isDeleted: false },
  });

  if (!user) {
    throw new ApiError("User not found or deleted", StatusCodes.NOT_FOUND);
  }

  // Update user status
  await prisma.user.update({
    where: { id: userId },
    data: {
      status: statusUpper,
      isDeleted: statusUpper === "DELETED" ? true : false,
    },
  });

  successResponse({
    res,
    code: StatusCodes.OK,
    success: true,
    message: `User status updated to ${statusUpper} successfully`,
    data: null,
  });
});
