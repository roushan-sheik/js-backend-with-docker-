import { z } from "zod";
import pkg from "@prisma/client";
const { RoleName } = pkg;

// Permission schema: all optional

// Permission schema: all optional
const permissionsSchema = z
  .object({
    canViewOwnProfile: z.boolean().optional(),
    canEditOwnProfile: z.boolean().optional(),
    canViewRecipes: z.boolean().optional(),
    canManageUsers: z.boolean().optional(),
    canManageRoles: z.boolean().optional(),
    canManageContent: z.boolean().optional(),
    canManageSystem: z.boolean().optional(),
    canDeleteUsers: z.boolean().optional(),
    canPostJobs: z.boolean().optional(),
    canViewCandidates: z.boolean().optional(),
    canManageGroup: z.boolean().optional(),
    canAccessCourses: z.boolean().optional(),
    canSubmitAssignments: z.boolean().optional(),
  })
  .optional()
  .default({});

// Create role schema
export const createRoleSchema = z.object({
  body: z.object({
    roleName: z.nativeEnum(RoleName, {
      errorMap: () => ({
        message: `Role name must be one of: ${Object.values(RoleName).join(", ")}`,
      }),
    }),
    description: z
      .string()
      .min(1, "Description is required")
      .max(200, "Description must be less than 200 characters")
      .optional()
      .nullable(),
    permissions: permissionsSchema,
  }),
  params: z.object({}),
  query: z.object({}),
});

// Update role schema
export const updateRoleSchema = z.object({
  body: z
    .object({
      roleName: z
        .nativeEnum(RoleName, {
          errorMap: () => ({
            message: `Role name must be one of: ${Object.values(RoleName).join(", ")}`,
          }),
        })
        .optional(),
      description: z
        .string()
        .min(1, "Description cannot be empty")
        .max(200, "Description must be less than 200 characters")
        .optional()
        .nullable(),
      permissions: permissionsSchema,
    })
    .refine((data) => Object.keys(data).length > 0, {
      message: "At least one field must be provided for update",
    }),
  params: z.object({
    id: z.string().regex(/^\d+$/, "ID must be a valid number"),
  }),
  query: z.object({}),
});

// Assign role schema
export const assignRoleSchema = z.object({
  body: z.object({
    userId: z
      .string()
      .uuid("User ID must be a valid UUID")
      .min(1, "User ID is required"),
    roleId: z
      .number({ invalid_type_error: "Role ID must be a number" })
      .int("Role ID must be an integer")
      .positive("Role ID must be positive"),
  }),
  params: z.object({}),
  query: z.object({}),
});

// Remove role schema
export const removeRoleSchema = z.object({
  body: z.object({
    userId: z
      .string()
      .uuid("User ID must be a valid UUID")
      .min(1, "User ID is required"),
    roleId: z
      .number({ invalid_type_error: "Role ID must be a number" })
      .int("Role ID must be an integer")
      .positive("Role ID must be positive"),
  }),
  params: z.object({}),
  query: z.object({}),
});
