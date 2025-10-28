import prisma from "../../../config/prisma.js";
import catchAsync from "../../../utils/catch.async.js";
import ApiError from "../../../utils/api.error.js";
import successResponse from "../../../utils/success.response.js";

/* ================================
   SPEECHCEU SECTION
================================ */
export const createSpeechceu = catchAsync(async (req, res, next) => {
  const data = { ...req.body };
  const existing = await prisma.speechceu.findFirst();

  if (existing)
    return next(new ApiError("Speechceu section already exists", 400));

  const speechceu = await prisma.speechceu.create({ data });
  successResponse({
    res,
    code: 201,
    message: "Speechceu section created successfully.",
    data: speechceu,
  });
});

export const getSpeechceu = catchAsync(async (req, res) => {
  const data = await prisma.speechceu.findFirst();
  successResponse({ res, data });
});

export const updateSpeechceu = catchAsync(async (req, res, next) => {
  const existing = await prisma.speechceu.findFirst();
  if (!existing) return next(new ApiError("Speechceu section not found", 404));

  const updated = await prisma.speechceu.update({
    where: { id: existing.id },
    data: req.body,
  });

  successResponse({
    res,
    message: "Speechceu section updated successfully.",
    data: updated,
  });
});

/* ================================
   QUICK LINK SECTION
================================ */
export const createQuickLink = catchAsync(async (req, res, next) => {
  const { title, links } = req.body;

  const section = await prisma.quickLink.create({
    data: {
      title,
      links: links ? { create: links } : undefined,
    },
    include: { links: true },
  });

  successResponse({
    res,
    code: 201,
    message: "QuickLink section created successfully.",
    data: section,
  });
});

export const getAllQuickLinks = catchAsync(async (req, res) => {
  const data = await prisma.quickLink.findMany({ include: { links: true } });
  successResponse({ res, data });
});

export const updateQuickLink = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const { title, links } = req.body;

  const existing = await prisma.quickLink.findUnique({ where: { id } });
  if (!existing) return next(new ApiError("QuickLink not found", 404));

  const updated = await prisma.quickLink.update({
    where: { id },
    data: {
      title,
      links: links ? { deleteMany: {}, create: links } : undefined,
    },
    include: { links: true },
  });

  successResponse({
    res,
    message: "QuickLink updated successfully.",
    data: updated,
  });
});

export const deleteQuickLink = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const existing = await prisma.quickLink.findUnique({ where: { id } });
  if (!existing) return next(new ApiError("QuickLink not found", 404));

  await prisma.quickLink.delete({ where: { id } });
  successResponse({ res, message: "QuickLink deleted successfully." });
});

/* ================================
   FOR EMPLOYE SECTION
================================ */
export const createForEmploye = catchAsync(async (req, res) => {
  const { title, links } = req.body;

  const section = await prisma.forEmploye.create({
    data: {
      title,
      links: links ? { create: links } : undefined,
    },
    include: { links: true },
  });

  successResponse({
    res,
    code: 201,
    message: "ForEmploye section created successfully.",
    data: section,
  });
});

export const getAllForEmploye = catchAsync(async (req, res) => {
  const data = await prisma.forEmploye.findMany({ include: { links: true } });
  successResponse({ res, data });
});

export const deleteForEmployee = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const existing = await prisma.forEmploye.findUnique({ where: { id } });
  if (!existing) return next(new ApiError("For Employee not found", 404));

  await prisma.forEmploye.delete({ where: { id } });
  successResponse({ res, message: "For Employee deleted successfully." });
});

/* ================================
   LEGAL SECTION
================================ */
export const createLegal = catchAsync(async (req, res) => {
  const { title, links } = req.body;

  const section = await prisma.legal.create({
    data: {
      title,
      links: links ? { create: links } : undefined,
    },
    include: { links: true },
  });

  successResponse({
    res,
    code: 201,
    message: "Legal section created successfully.",
    data: section,
  });
});

export const getAllLegal = catchAsync(async (req, res) => {
  const data = await prisma.legal.findMany({ include: { links: true } });
  successResponse({ res, data });
});

export const deleteLegal = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const existing = await prisma.legal.findUnique({ where: { id } });
  if (!existing) return next(new ApiError("Legal not found", 404));

  await prisma.legal.delete({ where: { id } });
  successResponse({ res, message: "Legal deleted successfully." });
});

/* ================================
   SINGLE LINK MANAGEMENT
================================ */
export const deleteLink = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const existing = await prisma.link.findUnique({ where: { id } });
  if (!existing) return next(new ApiError("Link not found", 404));

  await prisma.link.delete({ where: { id } });
  successResponse({ res, message: "Link deleted successfully." });
});

// ===== Get Footer Data ======
export const getFooterData = catchAsync(async (req, res) => {
  const [speechceu, quickLinks, forEmploye, legal] = await Promise.all([
    prisma.speechceu.findFirst(),
    prisma.quickLink.findMany({
      include: { links: true },
      orderBy: { createdAt: "asc" },
    }),
    prisma.forEmploye.findMany({
      include: { links: true },
      orderBy: { createdAt: "asc" },
    }),
    prisma.legal.findMany({
      include: { links: true },
      orderBy: { createdAt: "asc" },
    }),
  ]);

  const data = {
    speechceu,
    quickLinks,
    forEmploye,
    legal,
  };

  successResponse({
    res,
    success: true,
    message: "Footer data fetched successfully.",
    data,
  });
});
