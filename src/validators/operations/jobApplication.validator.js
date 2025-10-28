import { z } from "zod";
import { JobApplicationStatus } from "@prisma/client";

export const applyForJobSchema = z.object({
  body: z.object({
    jobId: z.string().uuid("Valid job ID is required"),
    coverLetter: z
      .string()
      .min(50, "Cover letter must be at least 50 characters")
      .max(2000, "Cover letter must not exceed 2000 characters")
      .optional(),
    resume: z.string().url("Resume must be a valid URL").optional(),
  }),
  params: z.object({}),
  query: z.object({}),
});

export const updateApplicationStatusSchema = z.object({
  body: z.object({
    status: z.nativeEnum(JobApplicationStatus, {
      errorMap: () => ({
        message: "Status must be one of: PENDING, ACCEPTED, REJECTED",
      }),
    }),
  }),
  params: z.object({
    id: z.string().uuid("Valid application ID is required"),
  }),
  query: z.object({}),
});
