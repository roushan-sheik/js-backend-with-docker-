import { z } from "zod";

export const createJobSchema = z.object({
  body: z.object({
    jobDescription: z
      .string()
      .min(10, "Job description must be at least 10 characters")
      .max(1000, "Job description must not exceed 1000 characters"),
    setting: z.string().min(1, "Setting is required"),
    caseloadCap: z.string().optional(),
    dedicatedSpace: z.string().optional(),
    coreFunctions: z.string().max(500).optional(),
    payRange: z.string().optional(),
    clientSchedulesAffectPay: z.string().max(500).optional(),
    benefits: z.string().max(500).optional(),
    productivityRequirements: z.string().max(500).optional(),
    schedule: z.string().optional(),
    additionalWorkHours: z.string().optional(),
    fullPayForAllHours: z.string().optional(),
    payCalculation: z.string().max(500).optional(),
    stipends: z.string().optional(),
    reimbursements: z.string().optional(),
    pto: z.string().optional(),
    holidays: z.string().optional(),
    parentalLeavePolicy: z.string().max(300).optional(),
    nonCompeteClause: z.string().max(500).optional(),
    nonSolicitationClause: z.string().max(500).optional(),
    companyName: z
      .string()
      .min(1, "Company name is required")
      .max(200, "Company name must not exceed 200 characters"),
    workLocation: z
      .string()
      .min(1, "Work location is required")
      .max(200, "Work location must not exceed 200 characters"),
    companyWebsite: z
      .string()
      .url("Must be a valid URL")
      .max(200)
      .optional()
      .or(z.literal("")),
    termsAgreed: z.boolean().refine((val) => val === true, {
      message: "You must agree to the terms and conditions",
    }),
    criteriaId: z.string().uuid("Valid criteria ID is required"),
  }),
  params: z.object({}),
  query: z.object({}),
});

export const updateJobSchema = z.object({
  body: z.object({
    jobDescription: z
      .string()
      .min(10, "Job description must be at least 10 characters")
      .max(1000, "Job description must not exceed 1000 characters")
      .optional(),
    setting: z.string().min(1, "Setting is required").optional(),
    caseloadCap: z.string().optional(),
    dedicatedSpace: z.string().optional(),
    coreFunctions: z.string().max(500).optional(),
    payRange: z.string().optional(),
    clientSchedulesAffectPay: z.string().max(500).optional(),
    benefits: z.string().max(500).optional(),
    productivityRequirements: z.string().max(500).optional(),
    schedule: z.string().optional(),
    additionalWorkHours: z.string().optional(),
    fullPayForAllHours: z.string().optional(),
    payCalculation: z.string().max(500).optional(),
    stipends: z.string().optional(),
    reimbursements: z.string().optional(),
    pto: z.string().optional(),
    holidays: z.string().optional(),
    parentalLeavePolicy: z.string().max(300).optional(),
    nonCompeteClause: z.string().max(500).optional(),
    nonSolicitationClause: z.string().max(500).optional(),
    companyName: z
      .string()
      .min(1, "Company name is required")
      .max(200)
      .optional(),
    workLocation: z
      .string()
      .min(1, "Work location is required")
      .max(200)
      .optional(),
    companyWebsite: z
      .string()
      .url("Must be a valid URL")
      .max(200)
      .optional()
      .or(z.literal("")),
    termsAgreed: z.boolean().optional(),
    criteriaId: z.string().uuid("Valid criteria ID is required").optional(),
    isActive: z.boolean().optional(),
  }),
  params: z.object({
    id: z.string().uuid("Valid job ID is required"),
  }),
  query: z.object({}),
});
