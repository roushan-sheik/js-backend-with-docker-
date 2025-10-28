// controllers/hero.controller.js
import catchAsync from "../../../utils/catch.async.js";
import ApiError from "../../../utils/api.error.js";
import successResponse from "../../../utils/success.response.js";
import { uploadToCloudinary } from "../../../utils/upload.cloudinary.js";
import prisma from "../../../db/db.config.js";

// ===== CREATE SPEECHECUE HERO =====
export const createSpeecheceuHeroSection = catchAsync(
  async (req, res, next) => {
    const data = { ...req.body };

    if (typeof data.services === "string") {
      try {
        data.services = JSON.parse(data.services);
      } catch {
        return next(new ApiError("Invalid JSON for services", 400));
      }
    }

    if (req.files?.speecheceuImage) {
      const imageFile = req.files.speecheceuImage[0];
      const result = await uploadToCloudinary(
        imageFile.buffer,
        imageFile.mimetype,
        "speechceuHero"
      );
      data.speecheceuImage = result.secure_url;
    }

    const existing = await prisma.speechceuHero.findFirst();
    if (existing)
      return next(new ApiError("Speechceu hero section already exists", 400));

    const hero = await prisma.speechceuHero.create({
      data: {
        sectionTitle: data.sectionTitle,
        title: data.title,
        description: data.description,
        buttonText: data.buttonText,
        speecheceuImage: data.speecheceuImage,
        services: {
          create: data.services?.map((service) => ({
            title: service.title,
            serviceDescription: service.serviceDescription,
          })),
        },
      },
      include: {
        services: true,
      },
    });
    successResponse({
      res,
      code: 201,
      success: true,
      message: "Speechceu hero section created successfully.",
      data: hero,
    });
  }
);

// ======== GER SPEECHECUE HERO ======
export const getSpeecheceuHeroSection = catchAsync(async (req, res, next) => {
  const existing = await prisma.speechceuHero.findFirst({
    include: {
      services: true,
    },
  });

  if (!existing) {
    return next(new ApiError("Speechceu data is not available", 404));
  }

  return successResponse({
    res,
    code: 200,
    success: true,
    message: "Speechceu hero section fetched successfully.",
    data: existing,
  });
});

// ===== UPDATE SPEECHECUE HERO =====
export const updateSpeecheceuHeroSection = catchAsync(
  async (req, res, next) => {
    const data = { ...req.body };

    // Parse services if sent as JSON string
    if (typeof data.services === "string") {
      try {
        data.services = JSON.parse(data.services);
      } catch (err) {
        return next(new ApiError("Invalid JSON for services", 400));
      }
    }

    // Handle image upload
    if (req.files?.speecheceuImage?.length) {
      const imageFile = req.files.speecheceuImage[0];
      try {
        const result = await uploadToCloudinary(
          imageFile.buffer,
          imageFile.mimetype,
          "speechceuHero"
        );
        data.speecheceuImage = result.secure_url;
      } catch (err) {
        return next(new ApiError("Image upload failed", 500));
      }
    }

    const existing = await prisma.speechceuHero.findFirst({
      include: { services: true },
    });

    if (!existing) {
      return next(new ApiError("Speechceu hero section not found", 404));
    }

    // Transaction to ensure atomicity
    const updatedHero = await prisma.$transaction(async (prismaTx) => {
      // 1️⃣ Delete all old services
      await prismaTx.service.deleteMany({
        where: { heroId: existing.id },
      });

      // 2️⃣ Update hero fields only
      const hero = await prismaTx.speechceuHero.update({
        where: { id: existing.id },
        data: {
          sectionTitle: data.sectionTitle ?? existing.sectionTitle,
          title: data.title ?? existing.title,
          description: data.description ?? existing.description,
          buttonText: data.buttonText ?? existing.buttonText,
          speecheceuImage: data.speecheceuImage ?? existing.speecheceuImage,
        },
      });

      // 3️⃣ Recreate services safely
      if (data.services?.length) {
        await prismaTx.service.createMany({
          data: data.services.map((s) => ({
            heroId: existing.id,
            title: s.title,
            serviceDescription: s.serviceDescription,
          })),
        });
      }

      // 4️⃣ Return the hero with fresh services
      return prismaTx.speechceuHero.findUnique({
        where: { id: existing.id },
        include: { services: true },
      });
    });

    successResponse({
      res,
      code: 200,
      success: true,
      message: "Speechceu hero section updated successfully.",
      data: updatedHero,
    });
  }
);
