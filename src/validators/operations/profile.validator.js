import { z } from "zod";
import {
  Gender,
  AddressType,
  Employment,
  JobType,
  Location,
} from "@prisma/client";

// ==========================================
// COMPLETE PROFILE UPDATE SCHEMA
// ==========================================
export const updateProfileSchema = z.object({
  body: z
    .object({
      profile: z
        .object({
          givenName: z.string().min(1, "Given name is required").optional(),
          middleName: z.string().optional().nullable(),
          surname: z.string().min(1, "Surname is required").optional(),
          dateOfBirth: z.string().datetime().optional(),
          teamName: z.string().optional(),
          placeOfBirth: z
            .string()
            .min(1, "Place of birth is required")
            .optional(),
          gender: z.nativeEnum(Gender).optional(),
          mobile: z.string().min(1, "Mobile number is required").optional(),
          otherPhone: z.string().optional().nullable(),
          careerGoals: z.number().int().min(0).optional(),
          referFriend: z.string().optional(),
          certification: z.string().optional().nullable(),
          asaCertification: z.string().optional(),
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
          city: z.string().min(1, "City is required").optional(),
          state: z.string().min(1, "State is required").optional(),
          zip: z.string().min(1, "ZIP code is required").optional(),
          country: z.string().optional(),
        })
        .optional(),
      jobProfile: z
        .object({
          expectedAnnualSalary: z.number().int().positive().optional(),
          jobTitle: z.string().min(1, "Job title is required").optional(),
          setting: z.string().min(1, "Setting is required").optional(),
          employment: z.nativeEnum(Employment).optional(),
          jobType: z.nativeEnum(JobType).optional(),
          workSetting: z.string().min(1, "Work setting is required").optional(),
          location: z.nativeEnum(Location).optional(),
          benefits: z.boolean().optional(),
          ptoDays: z.number().int().min(0).optional(),
          insiderPick: z.boolean().optional(),
        })
        .optional(),
    })
    .refine(
      (data) =>
        data.profile !== undefined ||
        data.address !== undefined ||
        data.jobProfile !== undefined,
      {
        message:
          "At least one section (profile, address, or jobProfile) must be provided",
      }
    ),
  params: z.object({}),
  query: z.object({}),
});

// ==========================================
// BASIC PROFILE SCHEMA
// ==========================================
export const updateBasicProfileSchema = z.object({
  body: z.object({
    givenName: z.string().min(1, "Given name is required"),
    middleName: z.string().optional().nullable(),
    surname: z.string().min(1, "Surname is required"),
    dateOfBirth: z.string().datetime("Date of birth must be a valid date"),
    placeOfBirth: z.string().min(1, "Place of birth is required"),
    gender: z.nativeEnum(Gender),
    mobile: z.string().min(1, "Mobile number is required"),
    otherPhone: z.string().optional().nullable(),
    careerGoals: z.number().int().min(0).optional(),
    referFriend: z.string().optional(),
    certification: z.string().optional().nullable(),
    asaCertification: z.string().optional(),
  }),
  params: z.object({}),
  query: z.object({}),
});

// ==========================================
// ADDRESS SCHEMA
// ==========================================
export const updateAddressSchema = z.object({
  body: z.object({
    type: z.nativeEnum(AddressType),
    residentialAddress: z.string().min(1, "Residential address is required"),
    postalAddress: z.string().min(1, "Postal address is required"),
    sameAsResidentialAddress: z.boolean(),
    city: z.string().min(1, "City is required"),
    state: z.string().min(1, "State is required"),
    zip: z.string().min(1, "ZIP code is required"),
    country: z.string().default("USA"),
  }),
  params: z.object({}),
  query: z.object({}),
});

// ==========================================
// JOB PROFILE SCHEMA
// ==========================================
export const updateJobProfileSchema = z.object({
  body: z.object({
    expectedAnnualSalary: z
      .number()
      .int()
      .positive("Expected annual salary must be positive"),
    jobTitle: z.string().min(1, "Job title is required"),
    setting: z.string().min(1, "Setting is required"),
    employment: z.nativeEnum(Employment),
    jobType: z.nativeEnum(JobType),
    workSetting: z.string().min(1, "Work setting is required"),
    location: z.nativeEnum(Location),
    benefits: z.boolean(),
    ptoDays: z.number().int().min(0),
    insiderPick: z.boolean(),
  }),
  params: z.object({}),
  query: z.object({}),
});

// ==========================================
// RESUME ID PARAM SCHEMA
// ==========================================
export const resumeIdSchema = z.object({
  params: z.object({
    resumeId: z.string().uuid("Invalid resume ID"),
  }),
  body: z.object({}),
  query: z.object({}),
});
