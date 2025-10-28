import catchAsync from "../../../utils/catch.async.js";
import ApiError from "../../../utils/api.error.js";
import successResponse from "../../../utils/success.response.js";
import { uploadToCloudinary } from "../../../utils/upload.cloudinary.js";
import { deleteFromCloudinary } from "../../../utils/delete.cloudinary.js";
import prisma from "../../../db/db.config.js";
import { StatusCodes } from "http-status-codes";

// ===== CREATE SOCIAL =====
export const createSocial = catchAsync(async (req, res, next) => {
  const { title, url } = req.body;
  console.log(req.body);

  if (!title || !url) {
    return next(new ApiError("Title and URL are required", 400));
  }

  let socialIcon = null;

  if (req.file) {
    const result = await uploadToCloudinary(
      req.file.buffer,
      req.file.mimetype,
      "socialIcon"
    );
    socialIcon = result.secure_url;
  }

  const resData = await prisma.social.create({
    data: {
      title,
      url,
      socialIcon,
    },
  });

  successResponse({
    res,
    code: 201,
    success: true,
    message: "Social created successfully.",
    data: resData,
  });
});
// ===== GET ALL SOCIAL =====
export const getSocials = catchAsync(async (req, res, next) => {
  const resData = await prisma.social.findMany({
    orderBy: { createdAt: "desc" },
  });

  successResponse({
    res,
    code: StatusCodes.OK,
    success: true,
    message: "Social fetched successfully.",
    data: resData,
  });
});

// ===== UPDATE SOCIAL =====
export const updateSocial = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const data = { ...req.body };

  const existing = await prisma.social.findUnique({ where: { id } });
  if (!existing) {
    return next(new ApiError("Social not found", 404));
  }

  if (req.file) {
    if (existing.socialIcon) {
      try {
        await deleteFromCloudinary(existing.socialIcon);
      } catch (err) {
        console.warn("Failed to delete old Social image:", err.message);
      }
    }

    const result = await uploadToCloudinary(
      req.file.buffer,
      req.file.mimetype,
      "socialIcon"
    );
    data.socialIcon = result.secure_url;
  }

  const resData = await prisma.social.update({
    where: { id },
    data,
  });

  successResponse({
    res,
    code: StatusCodes.OK,
    success: true,
    message: "Social updated successfully.",
    data: resData,
  });
});

// ===== DELETE SOCIAL =====
export const deleteSocial = catchAsync(async (req, res, next) => {
  const { id } = req.params;

  const existing = await prisma.social.findUnique({ where: { id } });
  if (!existing) {
    return next(new ApiError("Social not found", 404));
  }

  if (existing.socialIcon) {
    try {
      await deleteFromCloudinary(existing.socialIcon);
    } catch (err) {
      console.warn("Failed to delete Social image:", err.message);
    }
  }

  await prisma.social.delete({ where: { id } });

  successResponse({
    res,
    code: StatusCodes.OK,
    success: true,
    message: "Social deleted successfully.",
    data: null,
  });
});

// ===== Copy Rights Section ======
// ===== CREATE SOCIAL =====
export const createCopyRights = catchAsync(async (req, res, next) => {
  const { companyName, yearStart, yearEnd, text, link } = req.body;

  if (!companyName || !yearStart || !yearEnd || !text || !link) {
    return next(new ApiError("Title and URL are required", 400));
  }

  const resData = await prisma.copyRights.create({
    data: {
      companyName,
      yearStart,
      yearEnd,
      text,
      link,
    },
  });
  console.log(resData);

  successResponse({
    res,
    code: StatusCodes.CREATED,
    success: true,
    message: "Copy Rights created successfully.",
    data: resData,
  });
});
// ===== GET ALL SOCIAL =====
export const getCopyRights = catchAsync(async (req, res, next) => {
  const resData = await prisma.copyRights.findMany({
    orderBy: { createdAt: "desc" },
  });

  successResponse({
    res,
    code: StatusCodes.OK,
    success: true,
    message: "Copy Rights fetched successfully.",
    data: resData,
  });
});

// ===== UPDATE SOCIAL =====
export const updateCopyRights = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const data = { ...req.body };

  const existing = await prisma.copyRights.findUnique({ where: { id } });
  if (!existing) {
    return next(new ApiError("Copy Rights not found", 404));
  }

  const resData = await prisma.copyRights.update({
    where: { id },
    data,
  });

  successResponse({
    res,
    code: StatusCodes.OK,
    success: true,
    message: "Social updated successfully.",
    data: resData,
  });
});

// ===== DELETE SOCIAL =====
export const deleteCopyRights = catchAsync(async (req, res, next) => {
  const { id } = req.params;

  const existing = await prisma.copyRights.findUnique({ where: { id } });
  if (!existing) {
    return next(new ApiError("Copy Rights not found", 404));
  }

  await prisma.copyRights.delete({ where: { id } });

  successResponse({
    res,
    code: StatusCodes.OK,
    success: true,
    message: "Copy Rights deleted successfully.",
    data: null,
  });
});

export const getFooterBottom = catchAsync(async (req, res, next) => {
  const copyRightsData = await prisma.copyRights.findMany({
    orderBy: { createdAt: "desc" },
  });

  const socialData = await prisma.social.findMany({
    orderBy: { createdAt: "desc" },
  });

  // Combine both in a single response object
  successResponse({
    res,
    code: StatusCodes.OK,
    success: true,
    message: "Footer data fetched successfully.",
    data: {
      copyRights: copyRightsData,
      social: socialData,
    },
  });
});
