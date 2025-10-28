import { z } from "zod";

export const createCenterPartnerSchema = z.object({
  body: z.object({
    budget: z.union([
      z.number().int().positive("Budget must be a positive number"),
      z.string().transform((val) => {
        const num = parseInt(val);
        if (isNaN(num) || num <= 0) {
          throw new Error("Budget must be a positive number");
        }
        return num;
      }),
    ]),
    duration: z
      .string()
      .min(1, "Duration is required")
      .max(40, "Duration must not exceed 40 characters"),
    companyFirstName: z
      .string()
      .min(1, "Company first name is required")
      .max(300, "Company first name must not exceed 300 characters"),
    companyLastName: z
      .string()
      .min(1, "Company last name is required")
      .max(300, "Company last name must not exceed 300 characters"),
    companyEmail: z
      .string()
      .email("Invalid email format")
      .max(100, "Email must not exceed 100 characters"),
    companyPhoneNumber: z
      .string()
      .min(10, "Phone number must be at least 10 characters")
      .max(30, "Phone number must not exceed 30 characters")
      .regex(
        /^[+]?[(]?[0-9]{1,4}[)]?[-\s./0-9]*$/,
        "Invalid phone number format"
      ),
    companyOrganizationName: z
      .string()
      .min(1, "Organization name is required")
      .max(100, "Organization name must not exceed 100 characters")
      .optional()
      .or(z.literal("")),
    paymentMethod: z
      .string()
      .min(1, "Payment method is required")
      .max(40, "Payment method must not exceed 40 characters"),
    agreeTermsAndConditions: z.union([
      z.boolean(),
      z.string().transform((val) => val === "true"),
    ]).refine((val) => val === true, {
      message: "You must agree to the terms and conditions",
    }),
  }),
  params: z.object({}),
  query: z.object({}),
});

export const updateCenterPartnerSchema = z.object({
  body: z.object({
    budget: z
      .union([
        z.number().int().positive("Budget must be a positive number"),
        z.string().transform((val) => {
          const num = parseInt(val);
          if (isNaN(num) || num <= 0) {
            throw new Error("Budget must be a positive number");
          }
          return num;
        }),
      ])
      .optional(),
    duration: z
      .string()
      .min(1, "Duration is required")
      .max(40, "Duration must not exceed 40 characters")
      .optional(),
    companyFirstName: z
      .string()
      .min(1, "Company first name is required")
      .max(300, "Company first name must not exceed 300 characters")
      .optional(),
    companyLastName: z
      .string()
      .min(1, "Company last name is required")
      .max(300, "Company last name must not exceed 300 characters")
      .optional(),
    companyEmail: z
      .string()
      .email("Invalid email format")
      .max(100, "Email must not exceed 100 characters")
      .optional(),
    companyPhoneNumber: z
      .string()
      .min(10, "Phone number must be at least 10 characters")
      .max(30, "Phone number must not exceed 30 characters")
      .regex(
        /^[+]?[(]?[0-9]{1,4}[)]?[-\s./0-9]*$/,
        "Invalid phone number format"
      )
      .optional(),
    companyOrganizationName: z
      .string()
      .min(1, "Organization name is required")
      .max(100, "Organization name must not exceed 100 characters")
      .optional()
      .or(z.literal("")),
    paymentMethod: z
      .string()
      .min(1, "Payment method is required")
      .max(40, "Payment method must not exceed 40 characters")
      .optional(),
    agreeTermsAndConditions: z
      .union([
        z.boolean(),
        z.string().transform((val) => val === "true"),
      ])
      .optional(),
  }),
  params: z.object({}),
  query: z.object({}),
});