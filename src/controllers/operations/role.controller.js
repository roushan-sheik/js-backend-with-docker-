import catchAsync from "../../utils/catch.async.js";
import prisma from "../../config/prisma.js";
import successResponse from "../../utils/success.response.js";
import ApiError from "../../utils/api.error.js";
import { StatusCodes } from "http-status-codes";

// ==========================================
// CREATE ROLE
// ==========================================
export const createRole = catchAsync(async (req, res) => {
  const { roleName, description, permissions } = req.body;

  // Check if role already exists
  const existingRole = await prisma.role.findFirst({
    where: { roleName },
  });

  if (existingRole) {
    throw new ApiError(
      `Role with name '${roleName}' already exists`,
      StatusCodes.CONFLICT
    );
  }

  const newRole = await prisma.role.create({
    data: {
      roleName,
      description,
      permissions: permissions || {},
    },
  });

  successResponse({
    res,
    code: StatusCodes.CREATED,
    success: true,
    message: "Role created successfully",
    data: newRole,
  });
});

// ==========================================
// GET ALL ROLES
// ==========================================
export const getAllRoles = catchAsync(async (req, res) => {
  const roles = await prisma.role.findMany({
    include: {
      _count: {
        select: { userRoles: true },
      },
    },
    orderBy: {
      id: "asc",
    },
  });

  const formattedRoles = roles.map((role) => ({
    id: role.id,
    roleName: role.roleName,
    description: role.description,
    permissions: role.permissions,
    userCount: role._count.userRoles,
  }));

  successResponse({
    res,
    code: StatusCodes.OK,
    success: true,
    message: "Roles retrieved successfully",
    data: formattedRoles,
  });
});

// ==========================================
// GET ROLE BY ID
// ==========================================
export const getRoleById = catchAsync(async (req, res) => {
  const { id } = req.params;

  const role = await prisma.role.findUnique({
    where: { id: parseInt(id) },
    include: {
      _count: {
        select: { userRoles: true },
      },
      userRoles: {
        include: {
          user: {
            select: {
              id: true,
              userName: true,
              email: true,
              status: true,
            },
          },
        },
        take: 10, // Limit to 10 users for performance
      },
    },
  });

  if (!role) {
    throw new ApiError("Role not found", StatusCodes.NOT_FOUND);
  }

  const formattedRole = {
    id: role.id,
    roleName: role.roleName,
    description: role.description,
    permissions: role.permissions,
    userCount: role._count.userRoles,
    users: role.userRoles.map((ur) => ({
      id: ur.user.id,
      userName: ur.user.userName,
      email: ur.user.email,
      status: ur.user.status,
      assignedAt: ur.assignedAt,
    })),
  };

  successResponse({
    res,
    code: StatusCodes.OK,
    success: true,
    message: "Role retrieved successfully",
    data: formattedRole,
  });
});

// ==========================================
// UPDATE ROLE
// ==========================================
export const updateRole = catchAsync(async (req, res) => {
  const { id } = req.params;
  const { roleName, description, permissions } = req.body;

  const existingRole = await prisma.role.findUnique({
    where: { id: parseInt(id) },
  });

  if (!existingRole) {
    throw new ApiError("Role not found", StatusCodes.NOT_FOUND);
  }

  // Check if new roleName conflicts with another role
  if (roleName && roleName !== existingRole.roleName) {
    const roleNameConflict = await prisma.role.findFirst({
      where: {
        roleName,
        NOT: { id: parseInt(id) },
      },
    });

    if (roleNameConflict) {
      throw new ApiError(
        `Role with name '${roleName}' already exists`,
        StatusCodes.CONFLICT
      );
    }
  }

  const updateData = {};
  if (roleName !== undefined) updateData.roleName = roleName;
  if (description !== undefined) updateData.description = description;
  if (permissions !== undefined) updateData.permissions = permissions;

  const updatedRole = await prisma.role.update({
    where: { id: parseInt(id) },
    data: updateData,
  });

  successResponse({
    res,
    code: StatusCodes.OK,
    success: true,
    message: "Role updated successfully",
    data: updatedRole,
  });
});

// ==========================================
// DELETE ROLE
// ==========================================
export const deleteRole = catchAsync(async (req, res) => {
  const { id } = req.params;

  const role = await prisma.role.findUnique({
    where: { id: parseInt(id) },
    include: {
      _count: {
        select: { userRoles: true },
      },
    },
  });

  if (!role) {
    throw new ApiError("Role not found", StatusCodes.NOT_FOUND);
  }

  // Prevent deletion of roles that are assigned to users
  if (role._count.userRoles > 0) {
    throw new ApiError(
      `Cannot delete role '${role.roleName}' as it is assigned to ${role._count.userRoles} user(s)`,
      StatusCodes.BAD_REQUEST
    );
  }

  await prisma.role.delete({
    where: { id: parseInt(id) },
  });

  successResponse({
    res,
    code: StatusCodes.OK,
    success: true,
    message: "Role deleted successfully",
    data: null,
  });
});

// ==========================================
// ASSIGN ROLE TO USER
// ==========================================
export const assignRoleToUser = catchAsync(async (req, res) => {
  const { userId, roleId } = req.body;
  const assignedBy = req.user.id; // The admin assigning the role

  // Check if user exists
  const user = await prisma.user.findUnique({
    where: { id: userId },
  });

  if (!user) {
    throw new ApiError("User not found", StatusCodes.NOT_FOUND);
  }

  // Check if role exists
  const role = await prisma.role.findUnique({
    where: { id: roleId },
  });

  if (!role) {
    throw new ApiError("Role not found", StatusCodes.NOT_FOUND);
  }

  // Check if user already has this role
  const existingUserRole = await prisma.userRole.findFirst({
    where: {
      userId,
      roleId,
    },
  });

  if (existingUserRole) {
    throw new ApiError(
      "User already has this role assigned",
      StatusCodes.CONFLICT
    );
  }

  const userRole = await prisma.userRole.create({
    data: {
      userId,
      roleId,
      assignedBy,
    },
    include: {
      role: true,
      user: {
        select: {
          id: true,
          userName: true,
          email: true,
        },
      },
    },
  });

  successResponse({
    res,
    code: StatusCodes.CREATED,
    success: true,
    message: `Role '${role.roleName}' assigned to user successfully`,
    data: {
      id: userRole.id,
      user: userRole.user,
      role: {
        id: userRole.role.id,
        roleName: userRole.role.roleName,
        description: userRole.role.description,
      },
      assignedAt: userRole.assignedAt,
    },
  });
});

// ==========================================
// REMOVE ROLE FROM USER
// ==========================================
export const removeRoleFromUser = catchAsync(async (req, res) => {
  const { userId, roleId } = req.body;

  const userRole = await prisma.userRole.findFirst({
    where: {
      userId,
      roleId,
    },
    include: {
      role: true,
      user: {
        select: {
          userName: true,
        },
      },
    },
  });

  if (!userRole) {
    throw new ApiError(
      "User does not have this role assigned",
      StatusCodes.NOT_FOUND
    );
  }

  // Prevent removing the last role from a user
  const userRolesCount = await prisma.userRole.count({
    where: { userId },
  });

  if (userRolesCount === 1) {
    throw new ApiError(
      "Cannot remove the last role from user. User must have at least one role.",
      StatusCodes.BAD_REQUEST
    );
  }

  await prisma.userRole.delete({
    where: { id: userRole.id },
  });

  successResponse({
    res,
    code: StatusCodes.OK,
    success: true,
    message: `Role '${userRole.role.roleName}' removed from user '${userRole.user.userName}' successfully`,
    data: null,
  });
});

// ==========================================
// GET USER ROLES
// ==========================================
export const getUserRoles = catchAsync(async (req, res) => {
  const { userId } = req.params;

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      userName: true,
      email: true,
      userRoles: {
        include: {
          role: true,
          assigner: {
            select: {
              userName: true,
              email: true,
            },
          },
        },
      },
    },
  });

  if (!user) {
    throw new ApiError("User not found", StatusCodes.NOT_FOUND);
  }

  const formattedData = {
    user: {
      id: user.id,
      userName: user.userName,
      email: user.email,
    },
    roles: user.userRoles.map((ur) => ({
      id: ur.role.id,
      roleName: ur.role.roleName,
      description: ur.role.description,
      assignedAt: ur.assignedAt,
      assignedBy: ur.assigner
        ? {
            userName: ur.assigner.userName,
            email: ur.assigner.email,
          }
        : null,
    })),
  };

  successResponse({
    res,
    code: StatusCodes.OK,
    success: true,
    message: "User roles retrieved successfully",
    data: formattedData,
  });
});

// ==========================================
// SEED DEFAULT ROLES (One-time setup)
// ==========================================
export const seedDefaultRoles = catchAsync(async (req, res) => {
  const defaultRoles = [
    {
      roleName: "USER",
      description: "Regular user with basic access",
      permissions: {
        canViewOwnProfile: true,
        canEditOwnProfile: true,
        canViewRecipes: true,
      },
    },
    {
      roleName: "ADMIN",
      description: "Administrator with elevated privileges",
      permissions: {
        canViewOwnProfile: true,
        canEditOwnProfile: true,
        canViewRecipes: true,
        canManageUsers: true,
        canManageRoles: true,
        canManageContent: true,
      },
    },
    {
      roleName: "SUPER_ADMIN",
      description: "Super administrator with full system access",
      permissions: {
        canViewOwnProfile: true,
        canEditOwnProfile: true,
        canViewRecipes: true,
        canManageUsers: true,
        canManageRoles: true,
        canManageContent: true,
        canManageSystem: true,
        canDeleteUsers: true,
      },
    },
    {
      roleName: "RECRUITER",
      description: "Recruiter with access to job-related features",
      permissions: {
        canViewOwnProfile: true,
        canEditOwnProfile: true,
        canViewJobs: true,
        canPostJobs: true,
        canViewCandidates: true,
      },
    },
    {
      roleName: "INTERNAL_GROUP_ADMIN",
      description: "Internal group administrator",
      permissions: {
        canViewOwnProfile: true,
        canEditOwnProfile: true,
        canManageGroup: true,
        canViewGroupMembers: true,
      },
    },
    {
      roleName: "INTERNAL_COURSE_TAKER",
      description: "Internal course participant",
      permissions: {
        canViewOwnProfile: true,
        canEditOwnProfile: true,
        canAccessCourses: true,
        canSubmitAssignments: true,
      },
    },
  ];

  const createdRoles = [];
  const skippedRoles = [];

  for (const roleData of defaultRoles) {
    const existing = await prisma.role.findFirst({
      where: { roleName: roleData.roleName },
    });

    if (existing) {
      skippedRoles.push(roleData.roleName);
    } else {
      const newRole = await prisma.role.create({
        data: roleData,
      });
      createdRoles.push(newRole);
    }
  }

  successResponse({
    res,
    code: StatusCodes.CREATED,
    success: true,
    message: "Default roles seeded successfully",
    data: {
      created: createdRoles,
      skipped: skippedRoles,
      summary: `Created ${createdRoles.length} new roles, skipped ${skippedRoles.length} existing roles`,
    },
  });
});
