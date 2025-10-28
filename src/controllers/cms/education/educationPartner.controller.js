import catchAsync from "../../../utils/catch.async.js";
import ApiError from "../../../utils/api.error.js";
import successResponse from "../../../utils/success.response.js";
import prisma from "../../../config/prisma.js";
import { uploadToCloudinary } from "../../../utils/upload.cloudinary.js";
import { deleteFromCloudinary } from "../../../utils/delete.cloudinary.js";

// ===== CREATE EDUCATION PARTNER SECTION =====
export const createEducationPartnerSection = catchAsync(
  async (req, res, next) => {
    const data = { ...req.body };
    const existing = await prisma.educationPartnerSection.findFirst();
    if (existing) {
      return next(
        new ApiError("Education Partner Section  section already exists", 400)
      );
    }

    const resData = await prisma.educationPartnerSection.create({
      data,
    });

    successResponse({
      res,
      code: 201,
      success: true,
      message: "Education Partner Section  section created successfully.",
      data: resData,
    });
  }
);

// ===== GET ALL EDUCATION PARTNERS SECTION =====
export const getEducationPartnerSection = catchAsync(async (req, res, next) => {
  const resData = await prisma.educationPartnerSection.findMany({
    orderBy: { createdAt: "desc" },
  });

  successResponse({
    res,
    code: 200,
    success: true,
    message: "Education Partner Section  fetched successfully.",
    data: resData,
  });
});

// ===== UPDATE EDUCATION PARTNER SECTION =====
export const updateEducationPartnerSection = catchAsync(
  async (req, res, next) => {
    const { id } = req.params;
    const data = { ...req.body };

    const existing = await prisma.educationPartnerSection.findUnique({
      where: { id },
    });
    if (!existing) {
      return next(new ApiError("Education Partner Section  not found", 404));
    }

    const resData = await prisma.educationPartnerSection.update({
      where: { id },
      data,
    });

    successResponse({
      res,
      code: 200,
      success: true,
      message: "Education Partner updated successfully.",
      data: resData,
    });
  }
);

// ===== DELETE EDUCATION PARTNER SECTION =====
export const deleteEducationPartnerSection = catchAsync(
  async (req, res, next) => {
    const { id } = req.params;

    const existing = await prisma.educationPartnerSection.findUnique({
      where: { id },
    });
    if (!existing) {
      return next(new ApiError("Education Partner Section  not found", 404));
    }

    await prisma.educationPartnerSection.delete({ where: { id } });

    successResponse({
      res,
      code: 200,
      success: true,
      message: "Education Partner Section deleted successfully.",
      data: null,
    });
  }
);

// <========| EDUACATION PARTNER |=========>

// ===== CREATE EDUCATION PARTNER =====
export const createEducationPartner = catchAsync(async (req, res, next) => {
  const data = { ...req.body };
  try {
    if (req.file) {
      try {
        const result = await uploadToCloudinary(
          req.file.buffer,
          req.file.mimetype,
          "educationPartnerImage"
        );

        if (!result || !result.secure_url) {
          console.error("Cloudinary upload returned no secure_url");
          return next(
            new ApiError("Failed to upload image to Cloudinary", 500)
          );
        }

        data.educationPartnerImage = result.secure_url;
      } catch (uploadError) {
        console.error("Cloudinary upload error:", uploadError);
        return next(
          new ApiError(`File upload failed: ${uploadError.message}`, 500)
        );
      }
    }
    const resData = await prisma.educationPartner.create({
      data,
    });

    successResponse({
      res,
      code: 201,
      success: true,
      message: "Education Partner created successfully.",
      data: resData,
    });
  } catch (error) {
    console.error("Error in createLearningSection:", error);
    console.error("Error stack:", error.stack);
    return next(new ApiError(error.message || "Something went wrong", 500));
  }
});
// ===== GET ALL EDUCATION PARTNER =====
export const getEducationPartner = catchAsync(async (req, res, next) => {
  const resData = await prisma.educationPartner.findMany({
    orderBy: { createdAt: "desc" },
  });

  successResponse({
    res,
    code: 200,
    success: true,
    message: "Education Partner fetched successfully.",
    data: resData,
  });
});

// ===== UPDATE EDUCATION PARTNER =====
export const updateEducationPartner = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const data = { ...req.body };

  const existing = await prisma.educationPartner.findUnique({
    where: { id },
  });
  if (!existing) {
    return next(new ApiError("Education Partner not found", 404));
  }

  if (req.file) {
    if (existing.educationPartnerImage) {
      try {
        await deleteFromCloudinary(existing.educationPartnerImage);
      } catch (err) {
        console.warn("Failed to delete Education Partner", err.message);
      }
    }

    const result = await uploadToCloudinary(
      req.file.buffer,
      req.file.mimetype,
      "educationPartnerImage"
    );
    data.educationPartnerImage = result.secure_url;
  }

  const resData = await prisma.educationPartner.update({
    where: { id },
    data,
  });

  successResponse({
    res,
    code: 200,
    success: true,
    message: "Education Partner updated successfully.",
    data: resData,
  });
});

// ===== DELETE EDUCATION PARTNER =====
export const deleteEducationPartner = catchAsync(async (req, res, next) => {
  const { id } = req.params;

  const existing = await prisma.educationPartner.findUnique({
    where: { id },
  });
  if (!existing) {
    return next(new ApiError("Education Partner   not found", 404));
  }

  await prisma.educationPartner.delete({ where: { id } });

  successResponse({
    res,
    code: 200,
    success: true,
    message: "Education Partner  deleted successfully.",
    data: null,
  });
});

// ===== GET ALL EDUCATION PARTNER  DATA  =====
export const getAllEducationPartnerData = catchAsync(async (req, res, next) => {
  const resData = await prisma.educationPartner.findMany({
    orderBy: { createdAt: "desc" },
  });

  const resDataSection = await prisma.educationPartnerSection.findMany({
    orderBy: { createdAt: "desc" },
  });

  successResponse({
    res,
    code: 200,
    success: true,
    message: "Education Partner fetched successfully.",
    data: {
      section: resDataSection,
      partner: resData,
    },
  });
});
