import { z } from "zod";

export const createDummyReviewSchema = z.object({
  body: z.object({
    message: z
      .string()
      .min(10, "Message must be at least 10 characters")
      .max(1000, "Message must not exceed 1000 characters"),
    rating: z
      .string()
      .or(z.number())
      .transform((val) => parseInt(val))
      .refine((val) => val >= 1 && val <= 5, {
        message: "Rating must be between 1 and 5",
      }),
    userName: z
      .string()
      .min(2, "User name must be at least 2 characters")
      .max(100, "User name must not exceed 100 characters"),
    userAvatar: z.string().url("Invalid avatar URL").optional().nullable(),
    designation: z
      .string()
      .max(100, "Designation must not exceed 100 characters")
      .optional()
      .nullable(),
  }),
});

export const updateDummyReviewSchema = z.object({
  body: z.object({
    message: z
      .string()
      .min(10, "Message must be at least 10 characters")
      .max(1000, "Message must not exceed 1000 characters")
      .optional(),
    rating: z
      .string()
      .or(z.number())
      .transform((val) => parseInt(val))
      .refine((val) => val >= 1 && val <= 5, {
        message: "Rating must be between 1 and 5",
      })
      .optional(),
    userName: z
      .string()
      .min(2, "User name must be at least 2 characters")
      .max(100, "User name must not exceed 100 characters")
      .optional(),
    userAvatar: z.string().url("Invalid avatar URL").optional().nullable(),
    designation: z
      .string()
      .max(100, "Designation must not exceed 100 characters")
      .optional()
      .nullable(),
    isActive: z.boolean().optional(),
  }),
});

export const assignReviewSchema = z.object({
  body: z.object({
    courseId: z.string().uuid("Invalid course ID"),
  }),
});
