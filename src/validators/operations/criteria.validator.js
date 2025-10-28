import { z } from "zod";
import { Employment, JobType, AcceptSuperVision } from "@prisma/client";

export const createCriteriaSchema = z.object({
  body: z.object({
    stateLicenses: z.string().min(1, "State licenses are required"),
    cccsRequired: z.boolean(),
    otherRequiredQualifications: z.string().optional(),
    acceptSuperVision: z.nativeEnum(AcceptSuperVision).optional(),
    annualSalary: z.number().int().positive("Annual salary must be positive"),
    jobType: z.nativeEnum(JobType),
    pto: z.number().int().min(0, "PTO cannot be negative"),
    setting: z.string().min(1, "Setting is required"),
    location: z.string().min(1, "Location is required"),
    slpInsiderPick: z.boolean(),
    employmentType: z.nativeEnum(Employment),
    benefits: z.boolean(),
    focusArea: z.string().min(1, "Focus area is required"),
    trainingProgram: z.string().optional(),
  }),
  params: z.object({}),
  query: z.object({}),
});

export const updateCriteriaSchema = z.object({
  body: z.object({
    stateLicenses: z.string().min(1, "State licenses are required").optional(),
    cccsRequired: z.boolean().optional(),
    otherRequiredQualifications: z.string().optional(),
    acceptSuperVision: z.nativeEnum(AcceptSuperVision).optional(),
    annualSalary: z
      .number()
      .int()
      .positive("Annual salary must be positive")
      .optional(),
    jobType: z.nativeEnum(JobType).optional(),
    pto: z.number().int().min(0, "PTO cannot be negative").optional(),
    setting: z.string().min(1, "Setting is required").optional(),
    location: z.string().min(1, "Location is required").optional(),
    slpInsiderPick: z.boolean().optional(),
    employmentType: z.nativeEnum(Employment).optional(),
    benefits: z.boolean().optional(),
    focusArea: z.string().min(1, "Focus area is required").optional(),
    trainingProgram: z.string().optional(),
  }),
  params: z.object({
    id: z.string().uuid("Invalid ID format"),
  }),
  query: z.object({}),
});
