import { z } from "zod";
import {
  Gender,
  AddressType,
  Employment,
  JobType,
  Location,
} from "@prisma/client";

// Common schemas
const passwordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .regex(
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
    "Password must contain at least one uppercase letter, one lowercase letter, and one number"
  );

const emailSchema = z.string().email("Please provide a valid email");

// Register schema - FIXED STRUCTURE
export const registerSchema = z.object({
  body: z.object({
    userName: z
      .string()
      .min(3, "Username must be at least 3 characters")
      .max(70, "Username must be between 3 and 70 characters"),
    email: emailSchema,
    password: passwordSchema,
    teamName: z.string(),
  }),
  params: z.object({}),
  query: z.object({}),
});

// Verify Email Schema
export const verifyEmailSchema = z.object({
  body: z.object({
    email: z
      .string({
        required_error: "Email is required",
      })
      .email("Invalid email address"),
    verificationCode: z
      .string({
        required_error: "Verification code is required",
      })
      .length(6, "Verification code must be 6 digits")
      .regex(/^\d{6}$/, "Verification code must contain only numbers"),
  }),
});

// Resend Verification Code Schema
export const resendVerificationSchema = z.object({
  body: z.object({
    email: z
      .string({
        required_error: "Email is required",
      })
      .email("Invalid email address"),
  }),
});

// Login schema - FIXED STRUCTURE
export const loginSchema = z.object({
  body: z.object({
    email: emailSchema,
    password: z.string().min(1, "Password is required"),
  }),
  params: z.object({}),
  query: z.object({}),
});

// Change password schema - FIXED STRUCTURE
export const changePasswordSchema = z.object({
  body: z.object({
    currentPassword: z.string().min(1, "Current password is required"),
    newPassword: passwordSchema,
  }),
  params: z.object({}),
  query: z.object({}),
});

// Reset password schema - FIXED STRUCTURE
export const resetPasswordSchema = z.object({
  body: z.object({
    resetToken: z.string().min(1, "Reset token is required"),
    newPassword: passwordSchema,
  }),
  params: z.object({}),
  query: z.object({}),
});

// Forgot password schema - FIXED STRUCTURE
export const forgotPasswordSchema = z.object({
  body: z.object({
    email: emailSchema,
  }),
  params: z.object({}),
  query: z.object({}),
});

// Verify OTP schema - FIXED STRUCTURE
export const verifyOtpSchema = z.object({
  body: z.object({
    email: emailSchema,
    otp: z.string().length(6, "OTP must be 6 digits"),
  }),
  params: z.object({}),
  query: z.object({}),
});

// Update profile schema - FIXED STRUCTURE
export const updateProfileSchema = z.object({
  body: z
    .object({
      userName: z.string().min(1, "Username cannot be empty").optional(),

      profile: z
        .object({
          givenName: z.string().min(1, "Given name is required").optional(),
          middleName: z.string().optional().nullable(),
          surname: z.string().min(1, "Surname is required").optional(),
          dateOfBirth: z
            .string()
            .datetime({ message: "Date of birth must be a valid ISO date" })
            .optional(),
          placeOfBirth: z
            .string()
            .min(1, "Place of birth is required")
            .optional(),
          gender: z.nativeEnum(Gender).optional(),
          mobile: z.string().min(1, "Mobile number is required").optional(),
          otherPhone: z.string().optional().nullable(),
        })
        .optional(),

      address: z
        .object({
          type: z.nativeEnum(AddressType).optional(),
          residentialAddress: z
            .string()
            .min(1, "Residential address is required")
            .optional(),
          postalAddress: z
            .string()
            .min(1, "Postal address is required")
            .optional(),
          sameAsResidentialAddress: z.boolean().optional(),
        })
        .optional(),

      jobProfile: z
        .object({
          expectedAnnualSalary: z
            .number()
            .int()
            .positive("Salary must be a positive number")
            .optional(),
          setting: z.string().min(1, "Setting is required").optional(),
          employment: z.nativeEnum(Employment).optional(),
          type: z.nativeEnum(JobType).optional(),
          location: z.nativeEnum(Location).optional(),
          benefits: z.boolean().optional(),
          ptoDays: z
            .number()
            .int()
            .min(0, "PTO days cannot be negative")
            .optional(),
          insiderPick: z.boolean().optional(),
        })
        .optional(),

      recipePreferences: z.array(z.string()).optional(),
    })
    .refine(
      (data) => {
        // Check if at least one field is provided
        return Object.keys(data).length > 0;
      },
      {
        message: "At least one field must be provided for update",
      }
    ),
  params: z.object({}),
  query: z.object({}),
});
