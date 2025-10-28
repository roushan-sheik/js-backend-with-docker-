// controllers/hero.controller.js
import catchAsync from "../../../utils/catch.async.js";
import ApiError from "../../../utils/api.error.js";
import successResponse from "../../../utils/success.response.js";
import { uploadToCloudinary } from "../../../utils/upload.cloudinary.js";
import { deleteFromCloudinary } from "../../../utils/delete.cloudinary.js";
import prisma from "../../../db/db.config.js";
import { Prisma } from "@prisma/client";

export const createHelpSection = catchAsync(async (req, res, next) => {
  const data = { ...req.body };

  // Upload files
  if (req.files.icon1) {
    const bgFile = req.files.icon1[0];
    const result = await uploadToCloudinary(
      bgFile.buffer,
      bgFile.mimetype,
      "icon1"
    );
    data.icon1 = result.secure_url;
  }

  if (req.files.icon2) {
    const logoFile = req.files.icon2[0];
    const result = await uploadToCloudinary(
      logoFile.buffer,
      logoFile.mimetype,
      "icon2"
    );
    data.icon2 = result.secure_url;
  }

  // Check existing hero section
  const existing = await prisma.getHelp.findFirst();
  if (existing) return next(new ApiError("Help Data already exists", 400));

  // Create hero
  const hero = await prisma.getHelp.create({ data });

  successResponse({
    res,
    code: 201,
    success: true,
    message: "Help section created successfully.",
    data: hero,
  });
});

// ==== SEND MESSAGE ======
export const sendMessage = catchAsync(async (req, res, next) => {
  const data = { ...req.body };

  const message = await prisma.postHelp.create({ data });

  successResponse({
    res,
    code: 201,
    success: true,
    message: "Message sent successfully.",
    data: message,
  });
});

// ===== GET ALL MESSAGES ======
export const getAllMessages = catchAsync(async (req, res, next) => {
  const messages = await prisma.postHelp.findMany();

  if (!messages || messages.length === 0) {
    successResponse({
      res,
      code: 404,
      success: true,
      message: "There are no Message Available",
      data: messages,
    });

    // return next(new ApiError("Messages not found", 404));
  }

  successResponse({
    res,
    code: 200,
    success: true,
    message: "All messages fetched successfully.",
    data: messages,
  });
});

// ===== GET MESSAGE DETAILS ======
export const getMessageDetails = catchAsync(async (req, res, next) => {
  const { id } = req.params;

  const message = await prisma.postHelp.findUnique({ where: { id } });

  if (!message) {
    return next(new ApiError("Message not found", 404));
  }

  successResponse({
    res,
    code: 200,
    success: true,
    message: "Message details fetched successfully.",
    data: message,
  });
});

// ===== DELETE MESSAGE ======
export const deleteMessage = catchAsync(async (req, res, next) => {
  const { id } = req.params;

  const existing = await prisma.postHelp.findUnique({ where: { id } });
  if (!existing) {
    return next(new ApiError("Message not found", 404));
  }

  await prisma.postHelp.delete({ where: { id } });

  successResponse({
    res,
    code: 200,
    success: true,
    message: "Message deleted successfully.",
  });
});

// ===== GET Help =====
export const getHelpSection = catchAsync(async (req, res, next) => {
  const hero = await prisma.getHelp.findFirst();

  if (!hero) {
    return next(new ApiError("Help section not found", 404));
  }

  successResponse({
    res,
    code: 200,
    success: true,
    message: "Help section fetched successfully.",
    data: hero,
  });
});

// ===== UPDATE Help =====
export const updateHelpSection = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const data = { ...req.body };

  const existing = await prisma.getHelp.findUnique({ where: { id } });
  if (!existing) {
    return next(new ApiError("Help section not found", 404));
  }

  // Ensure req.files exists
  if (req.files && (req.files.icon1 || req.files.icon2)) {
    // ✅ Handle icon1 upload
    if (req.files.icon1 && req.files.icon1.length > 0) {
      // Delete old icon1 if exists
      if (existing.icon1) {
        await deleteFromCloudinary(existing.icon1);
      }

      const result1 = await uploadToCloudinary(
        req.files.icon1[0].buffer,
        req.files.icon1[0].mimetype,
        "icon1"
      );
      data.icon1 = result1.secure_url;
    }

    // ✅ Handle icon2 upload
    if (req.files.icon2 && req.files.icon2.length > 0) {
      // Delete old icon2 if exists
      if (existing.icon2) {
        await deleteFromCloudinary(existing.icon2);
      }

      const result2 = await uploadToCloudinary(
        req.files.icon2[0].buffer,
        req.files.icon2[0].mimetype,
        "icon2"
      );
      data.icon2 = result2.secure_url;
    }
  }

  // ✅ Update in DB
  const updatedHelp = await prisma.getHelp.update({
    where: { id },
    data,
  });

  successResponse({
    res,
    code: 200,
    success: true,
    message: "Help section updated successfully.",
    data: updatedHelp,
  });
});

// ===== DELETE Help =====
export const deleteHelpSection = catchAsync(async (req, res, next) => {
  const { id } = req.params;

  const existing = await prisma.getHelp.findUnique({ where: { id } });
  if (!existing) {
    return next(new ApiError("Help section not found", 404));
  }

  if (existing.backgroundImage) {
    await deleteFromCloudinary(existing.backgroundImage);
  }

  await prisma.getHelp.delete({ where: { id } });

  successResponse({
    res,
    code: 200,
    success: true,
    message: "Help section deleted successfully.",
  });
});
