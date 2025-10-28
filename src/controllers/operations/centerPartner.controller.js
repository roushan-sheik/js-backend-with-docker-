import catchAsync from "../../utils/catch.async.js";
import prisma from "../../config/prisma.js";
import successResponse from "../../utils/success.response.js";
import ApiError from "../../utils/api.error.js";
import { StatusCodes } from "http-status-codes";
import { uploadToCloudinary } from "../../utils/upload.cloudinary.js";
import { deleteFromCloudinary } from "../../utils/delete.cloudinary.js";

// Create Center Partner Profile
export const createCenterPartner = catchAsync(async (req, res, next) => {
  const {
    budget,
    duration,
    companyFirstName,
    companyLastName,
    companyEmail,
    companyPhoneNumber,
    companyOrganizationName,
    paymentMethod,
    agreeTermsAndConditions,
  } = req.body;

  const userId = req.user.id;
  console.log({ userId });

  // Check if user already has a center partner profile
  const existingProfile = await prisma.centerPartner.findUnique({
    where: { userId },
  });
  console.log({ existingProfile });

  if (existingProfile) {
    throw new ApiError(
      "Center partner profile already exists for this user",
      StatusCodes.CONFLICT
    );
  }

  // Check if email already exists
  const emailExists = await prisma.centerPartner.findUnique({
    where: { companyEmail },
  });

  if (emailExists) {
    throw new ApiError(
      "This email is already registered",
      StatusCodes.CONFLICT
    );
  }

  // Check if phone number already exists
  const phoneExists = await prisma.centerPartner.findUnique({
    where: { companyPhoneNumber },
  });

  if (phoneExists) {
    throw new ApiError(
      "This phone number is already registered",
      StatusCodes.CONFLICT
    );
  }

  // Check if organization name already exists (if provided)
  if (companyOrganizationName) {
    const orgExists = await prisma.centerPartner.findUnique({
      where: { companyOrganizationName },
    });

    if (orgExists) {
      throw new ApiError(
        "This organization name is already registered",
        StatusCodes.CONFLICT
      );
    }
  }

  // Handle file uploads
  let imageUrl = null;
  let videoUrl = null;

  try {
    // Upload image if provided
    if (req.files?.image && req.files.image[0]) {
      const imageUpload = await uploadToCloudinary(
        req.files.image[0].buffer,
        req.files.image[0].mimetype,
        "center-partners/images"
      );
      imageUrl = imageUpload.secure_url;
    }

    // Upload video if provided
    if (req.files?.video && req.files.video[0]) {
      const videoUpload = await uploadToCloudinary(
        req.files.video[0].buffer,
        req.files.video[0].mimetype,
        "center-partners/videos"
      );
      videoUrl = videoUpload.secure_url;
    }

    const centerPartner = await prisma.centerPartner.create({
      data: {
        budget: parseInt(budget),
        duration,
        video: videoUrl,
        image: imageUrl,
        companyFirstName,
        companyLastName,
        companyEmail,
        companyPhoneNumber,
        companyOrganizationName: companyOrganizationName || null,
        paymentMethod,
        agreeTermsAndConditions:
          agreeTermsAndConditions === "true" ||
          agreeTermsAndConditions === true,
        userId,
      },
      include: {
        user: {
          select: {
            email: true,
            profile: {
              select: {
                givenName: true,
                surname: true,
              },
            },
          },
        },
      },
    });

    successResponse({
      res,
      code: StatusCodes.CREATED,
      success: true,
      message: "Center partner profile created successfully",
      data: centerPartner,
    });
  } catch (error) {
    // Clean up uploaded files if database operation fails
    if (imageUrl) {
      await deleteFromCloudinary(imageUrl, next).catch(console.error);
    }
    if (videoUrl) {
      await deleteFromCloudinary(videoUrl, next).catch(console.error);
    }
    throw error;
  }
});

// Get My Center Partner Profile
export const getMyCenterPartner = catchAsync(async (req, res) => {
  const userId = req.user.id;

  const centerPartner = await prisma.centerPartner.findUnique({
    where: { userId },
    include: {
      user: {
        select: {
          email: true,
          profile: {
            select: {
              givenName: true,
              surname: true,
              avatar: true,
            },
          },
        },
      },
      jobs: {
        where: {
          isDeleted: false,
        },
        select: {
          id: true,
          companyName: true,
          workLocation: true,
          isActive: true,
          createdAt: true,
          _count: {
            select: {
              applications: true,
            },
          },
        },
        orderBy: {
          createdAt: "desc",
        },
      },
    },
  });

  if (!centerPartner) {
    throw new ApiError(
      "Center partner profile not found",
      StatusCodes.NOT_FOUND
    );
  }

  successResponse({
    res,
    code: StatusCodes.OK,
    success: true,
    message: "Center partner profile retrieved successfully",
    data: centerPartner,
  });
});

// Get Center Partner by ID (Public)
export const getCenterPartnerById = catchAsync(async (req, res) => {
  const { id } = req.params;

  const centerPartner = await prisma.centerPartner.findFirst({
    where: {
      id,
    },
    select: {
      id: true,
      companyOrganizationName: true,
      companyEmail: true,
      companyPhoneNumber: true,
      image: true,
      video: true,
      createdAt: true,
      jobs: {
        where: {
          isActive: true,
          isDeleted: false,
        },
        select: {
          id: true,
          companyName: true,
          workLocation: true,
          setting: true,
          jobDescription: true,
          createdAt: true,
          criteria: {
            select: {
              annualSalary: true,
              employmentType: true,
              jobType: true,
            },
          },
        },
      },
    },
  });

  if (!centerPartner) {
    throw new ApiError("Center partner not found", StatusCodes.NOT_FOUND);
  }

  successResponse({
    res,
    code: StatusCodes.OK,
    success: true,
    message: "Center partner retrieved successfully",
    data: centerPartner,
  });
});

// Update Center Partner Profile
export const updateCenterPartner = catchAsync(async (req, res, next) => {
  const userId = req.user.id;
  const updateData = { ...req.body };

  const existingProfile = await prisma.centerPartner.findUnique({
    where: { userId },
  });

  if (!existingProfile) {
    throw new ApiError(
      "Center partner profile not found",
      StatusCodes.NOT_FOUND
    );
  }

  // Check if updating email and if it's already taken by another user
  if (
    updateData.companyEmail &&
    updateData.companyEmail !== existingProfile.companyEmail
  ) {
    const emailExists = await prisma.centerPartner.findUnique({
      where: { companyEmail: updateData.companyEmail },
    });

    if (emailExists) {
      throw new ApiError(
        "This email is already registered",
        StatusCodes.CONFLICT
      );
    }
  }

  // Check if updating phone and if it's already taken
  if (
    updateData.companyPhoneNumber &&
    updateData.companyPhoneNumber !== existingProfile.companyPhoneNumber
  ) {
    const phoneExists = await prisma.centerPartner.findUnique({
      where: { companyPhoneNumber: updateData.companyPhoneNumber },
    });

    if (phoneExists) {
      throw new ApiError(
        "This phone number is already registered",
        StatusCodes.CONFLICT
      );
    }
  }

  // Check if updating organization name and if it's already taken
  if (
    updateData.companyOrganizationName &&
    updateData.companyOrganizationName !==
      existingProfile.companyOrganizationName
  ) {
    const orgExists = await prisma.centerPartner.findUnique({
      where: { companyOrganizationName: updateData.companyOrganizationName },
    });

    if (orgExists) {
      throw new ApiError(
        "This organization name is already registered",
        StatusCodes.CONFLICT
      );
    }
  }

  // Handle file uploads
  let newImageUrl = null;
  let newVideoUrl = null;
  const oldImageUrl = existingProfile.image;
  const oldVideoUrl = existingProfile.video;

  try {
    // Upload new image if provided
    if (req.files?.image && req.files.image[0]) {
      const imageUpload = await uploadToCloudinary(
        req.files.image[0].buffer,
        req.files.image[0].mimetype,
        "center-partners/images"
      );
      newImageUrl = imageUpload.secure_url;
      updateData.image = newImageUrl;
    }

    // Upload new video if provided
    if (req.files?.video && req.files.video[0]) {
      const videoUpload = await uploadToCloudinary(
        req.files.video[0].buffer,
        req.files.video[0].mimetype,
        "center-partners/videos"
      );
      newVideoUrl = videoUpload.secure_url;
      updateData.video = newVideoUrl;
    }

    // Convert budget to integer if provided
    if (updateData.budget) {
      updateData.budget = parseInt(updateData.budget);
    }

    // Convert agreeTermsAndConditions to boolean if provided
    if (updateData.agreeTermsAndConditions !== undefined) {
      updateData.agreeTermsAndConditions =
        updateData.agreeTermsAndConditions === "true" ||
        updateData.agreeTermsAndConditions === true;
    }

    const updatedProfile = await prisma.centerPartner.update({
      where: { userId },
      data: updateData,
      include: {
        user: {
          select: {
            email: true,
            profile: {
              select: {
                givenName: true,
                surname: true,
              },
            },
          },
        },
      },
    });

    // Delete old files from Cloudinary after successful update
    if (newImageUrl && oldImageUrl) {
      await deleteFromCloudinary(oldImageUrl, next).catch(console.error);
    }
    if (newVideoUrl && oldVideoUrl) {
      await deleteFromCloudinary(oldVideoUrl, next).catch(console.error);
    }

    successResponse({
      res,
      code: StatusCodes.OK,
      success: true,
      message: "Center partner profile updated successfully",
      data: updatedProfile,
    });
  } catch (error) {
    // Clean up newly uploaded files if database operation fails
    if (newImageUrl) {
      await deleteFromCloudinary(newImageUrl, next).catch(console.error);
    }
    if (newVideoUrl) {
      await deleteFromCloudinary(newVideoUrl, next).catch(console.error);
    }
    throw error;
  }
});

// Delete Center Partner Profile

export const deleteCenterPartner = catchAsync(async (req, res, next) => {
  const userId = req.user.id;

  const existingProfile = await prisma.centerPartner.findUnique({
    where: { userId },
  });

  if (!existingProfile) {
    throw new ApiError(
      "Center partner profile not found",
      StatusCodes.NOT_FOUND
    );
  }

  const activeJobs = await prisma.job.count({
    where: {
      centerId: existingProfile.id,
      isActive: true,
      isDeleted: false,
    },
  });

  if (activeJobs > 0) {
    throw new ApiError(
      "Cannot delete profile. Please deactivate all active jobs first.",
      StatusCodes.CONFLICT
    );
  }

  try {
    if (existingProfile.image) {
      await deleteFromCloudinary(existingProfile.image, next).catch(
        console.error
      );
    }
    if (existingProfile.video) {
      await deleteFromCloudinary(existingProfile.video, next).catch(
        console.error
      );
    }
  } catch (err) {
    console.error("Cloudinary deletion failed:", err);
  }

  await prisma.centerPartner.delete({
    where: { userId },
  });

  successResponse({
    res,
    code: StatusCodes.OK,
    success: true,
    message: "Center partner profile and associated media deleted successfully",
    data: null,
  });
});

// Get All Center Partners (Admin)
export const getAllCenterPartners = catchAsync(async (req, res) => {
  const { page = 1, limit = 10, search } = req.query;

  const skip = (parseInt(page) - 1) * parseInt(limit);

  let whereClause = {};

  if (search) {
    whereClause.OR = [
      { companyOrganizationName: { contains: search, mode: "insensitive" } },
      { companyEmail: { contains: search, mode: "insensitive" } },
      { companyFirstName: { contains: search, mode: "insensitive" } },
      { companyLastName: { contains: search, mode: "insensitive" } },
    ];
  }

  const [centerPartners, totalCount] = await Promise.all([
    prisma.centerPartner.findMany({
      where: whereClause,
      include: {
        user: {
          select: {
            email: true,
            profile: {
              select: {
                givenName: true,
                surname: true,
                avatar: true,
              },
            },
          },
        },
        _count: {
          select: {
            jobs: true,
          },
        },
      },
      skip,
      take: parseInt(limit),
      orderBy: {
        createdAt: "desc",
      },
    }),
    prisma.centerPartner.count({ where: whereClause }),
  ]);

  successResponse({
    res,
    code: StatusCodes.OK,
    success: true,
    message: "All center partners retrieved successfully",
    data: {
      centerPartners,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(totalCount / parseInt(limit)),
        totalCount,
        hasNext: skip + centerPartners.length < totalCount,
        hasPrev: parseInt(page) > 1,
      },
    },
  });
});

// Get Center Partner Statistics
export const getCenterPartnerStats = catchAsync(async (req, res) => {
  const userId = req.user.id;

  const centerPartner = await prisma.centerPartner.findUnique({
    where: { userId },
  });

  if (!centerPartner) {
    throw new ApiError(
      "Center partner profile not found",
      StatusCodes.NOT_FOUND
    );
  }

  const [totalJobs, activeJobs, totalApplications, pendingApplications] =
    await Promise.all([
      prisma.job.count({
        where: {
          centerId: centerPartner.id,
          isDeleted: false,
        },
      }),
      prisma.job.count({
        where: {
          centerId: centerPartner.id,
          isActive: true,
          isDeleted: false,
        },
      }),
      prisma.jobApplication.count({
        where: {
          job: {
            centerId: centerPartner.id,
          },
        },
      }),
      prisma.jobApplication.count({
        where: {
          job: {
            centerId: centerPartner.id,
          },
          status: "PENDING",
        },
      }),
    ]);

  const stats = {
    totalJobs,
    activeJobs,
    inactiveJobs: totalJobs - activeJobs,
    totalApplications,
    pendingApplications,
  };

  successResponse({
    res,
    code: StatusCodes.OK,
    success: true,
    message: "Center partner statistics retrieved successfully",
    data: stats,
  });
});
