import catchAsync from "../../utils/catch.async.js";
import prisma from "../../config/prisma.js";
import successResponse from "../../utils/success.response.js";
import ApiError from "../../utils/api.error.js";
import { StatusCodes } from "http-status-codes";
import { uploadToCloudinary } from "../../utils/upload.cloudinary.js";

// ==========================================
// GET COMPLETE USER PROFILE
// ==========================================
export const getProfile = catchAsync(async (req, res) => {
  const userId = req.user.id;

  const userProfile = await prisma.user.findUnique({
    where: {
      id: userId,
      isDeleted: false,
      status: "ACTIVE",
    },
    select: {
      id: true,
      userName: true,
      email: true,
      needPasswordChange: true,
      status: true,
      createdAt: true,
      updatedAt: true,
      profile: {
        select: {
          id: true,
          givenName: true,
          middleName: true,
          surname: true,
          avatar: true,
          dateOfBirth: true,
          placeOfBirth: true,
          gender: true,
          mobile: true,
          otherPhone: true,
          careerGoals: true,
          referFriend: true,
          certification: true,
          asaCertification: true,
          createdAt: true,
          updatedAt: true,
        },
      },
      address: {
        select: {
          id: true,
          type: true,
          residentialAddress: true,
          postalAddress: true,
          sameAsResidentialAddress: true,
          city: true,
          state: true,
          zip: true,
          country: true,
          createdAt: true,
          updatedAt: true,
        },
      },
      jobProfile: {
        select: {
          id: true,
          expectedAnnualSalary: true,
          jobTitle: true,
          setting: true,
          employment: true,
          jobType: true,
          workSetting: true,
          location: true,
          benefits: true,
          ptoDays: true,
          insiderPick: true,
          createdAt: true,
          updatedAt: true,
        },
      },
      userRoles: {
        select: {
          role: {
            select: {
              roleName: true,
              description: true,
            },
          },
          assignedAt: true,
        },
      },
    },
  });

  if (!userProfile) {
    throw new ApiError("User profile not found", StatusCodes.NOT_FOUND);
  }

  const completionPercentage = calculateProfileCompletion(userProfile);
  const roles = userProfile.userRoles.map((r) => r.role.roleName);

  successResponse({
    res,
    code: StatusCodes.OK,
    success: true,
    message: "User profile retrieved successfully",
    data: {
      ...userProfile,
      userRoles: roles,
      profileCompletion: completionPercentage,
    },
  });
});

// ==========================================
// UPDATE COMPLETE PROFILE - FIXED VERSION
// ==========================================
export const updateProfile = catchAsync(async (req, res) => {
  const userId = req.user.id;
  const { profile, address, jobProfile } = req.body;

  // Verify user exists and is active
  const user = await prisma.user.findUnique({
    where: {
      id: userId,
      isDeleted: false,
      status: "ACTIVE",
    },
  });

  if (!user) {
    throw new ApiError("User not found", StatusCodes.NOT_FOUND);
  }

  // Use transaction to update all related tables
  const updatedUser = await prisma.$transaction(async (tx) => {
    // Update profile if provided
    if (profile) {
      const existingProfile = await tx.profile.findUnique({
        where: { userId },
      });

      // Prepare profile data with all required fields
      const profileData = {
        ...profile,
        dateOfBirth: profile.dateOfBirth
          ? new Date(profile.dateOfBirth)
          : undefined,
      };

      if (existingProfile) {
        // For update, only include provided fields
        await tx.profile.update({
          where: { userId },
          data: profileData,
        });
      } else {
        // For create, include all required fields with defaults if missing
        await tx.profile.create({
          data: {
            userId,
            givenName: profile.givenName || user.userName,
            surname: profile.surname || "User",
            dateOfBirth: profile.dateOfBirth
              ? new Date(profile.dateOfBirth)
              : new Date(),
            placeOfBirth: profile.placeOfBirth || "Unknown",
            mobile: profile.mobile || "000-000-0000",
            careerGoals: profile.careerGoals ?? 0,
            referFriend: profile.referFriend || "none", // REQUIRED FIELD
            asaCertification: profile.asaCertification || "None", // REQUIRED FIELD
            // Optional fields
            middleName: profile.middleName,
            gender: profile.gender,
            otherPhone: profile.otherPhone,
            certification: profile.certification,
            avatar: profile.avatar,
          },
        });
      }
    }

    // Update address if provided
    if (address) {
      const existingAddress = await tx.address.findUnique({
        where: { userId },
      });

      if (existingAddress) {
        await tx.address.update({
          where: { userId },
          data: address,
        });
      } else {
        await tx.address.create({
          data: {
            userId,
            ...address,
          },
        });
      }
    }

    // Update job profile if provided
    if (jobProfile) {
      const existingJobProfile = await tx.jobProfile.findUnique({
        where: { userId },
      });

      if (existingJobProfile) {
        await tx.jobProfile.update({
          where: { userId },
          data: jobProfile,
        });
      } else {
        await tx.jobProfile.create({
          data: {
            userId,
            ...jobProfile,
          },
        });
      }
    }

    // Return updated user with all relations
    return await tx.user.findUnique({
      where: { id: userId },
      include: {
        profile: true,
        address: true,
        jobProfile: true,
      },
    });
  });

  const completionPercentage = calculateProfileCompletion(updatedUser);

  successResponse({
    res,
    code: StatusCodes.OK,
    success: true,
    message: "Profile updated successfully",
    data: {
      user: updatedUser,
      profileCompletion: completionPercentage,
    },
  });
});

// ==========================================
// UPDATE BASIC PROFILE - FIXED VERSION
// ==========================================
export const updateBasicProfile = catchAsync(async (req, res) => {
  const userId = req.user.id;
  const profileData = req.body;

  // Handle date conversion if dateOfBirth is provided
  if (profileData.dateOfBirth) {
    profileData.dateOfBirth = new Date(profileData.dateOfBirth);
  }

  const existingProfile = await prisma.profile.findUnique({
    where: { userId },
  });

  let updatedProfile;

  if (existingProfile) {
    updatedProfile = await prisma.profile.update({
      where: { userId },
      data: profileData,
    });
  } else {
    // Create new profile with all required fields
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { userName: true },
    });

    updatedProfile = await prisma.profile.create({
      data: {
        userId,
        givenName: profileData.givenName || user?.userName || "User",
        surname: profileData.surname || "Unknown",
        dateOfBirth: profileData.dateOfBirth || new Date(),
        placeOfBirth: profileData.placeOfBirth || "Unknown",
        mobile: profileData.mobile || "000-000-0000",
        careerGoals: profileData.careerGoals ?? 0,
        referFriend: profileData.referFriend || "none", // REQUIRED FIELD
        asaCertification: profileData.asaCertification || "None", // REQUIRED FIELD
        // Optional fields
        middleName: profileData.middleName,
        gender: profileData.gender,
        otherPhone: profileData.otherPhone,
        certification: profileData.certification,
      },
    });
  }

  successResponse({
    res,
    code: StatusCodes.OK,
    success: true,
    message: "Basic profile updated successfully",
    data: updatedProfile,
  });
});

// ==========================================
// UPDATE ADDRESS
// ==========================================
export const updateAddress = catchAsync(async (req, res) => {
  const userId = req.user.id;
  const addressData = req.body;

  const existingAddress = await prisma.address.findUnique({
    where: { userId },
  });

  let updatedAddress;

  if (existingAddress) {
    updatedAddress = await prisma.address.update({
      where: { userId },
      data: addressData,
    });
  } else {
    updatedAddress = await prisma.address.create({
      data: {
        userId,
        ...addressData,
      },
    });
  }

  successResponse({
    res,
    code: StatusCodes.OK,
    success: true,
    message: "Address updated successfully",
    data: updatedAddress,
  });
});

// ==========================================
// UPDATE JOB PROFILE
// ==========================================
export const updateJobProfile = catchAsync(async (req, res) => {
  const userId = req.user.id;
  const jobProfileData = req.body;

  const existingJobProfile = await prisma.jobProfile.findUnique({
    where: { userId },
  });

  let updatedJobProfile;

  if (existingJobProfile) {
    updatedJobProfile = await prisma.jobProfile.update({
      where: { userId },
      data: jobProfileData,
    });
  } else {
    updatedJobProfile = await prisma.jobProfile.create({
      data: {
        userId,
        ...jobProfileData,
      },
    });
  }

  successResponse({
    res,
    code: StatusCodes.OK,
    success: true,
    message: "Job profile updated successfully",
    data: updatedJobProfile,
  });
});

// ==========================================
// UPLOAD AVATAR - FIXED VERSION
// ==========================================
export const uploadAvatar = catchAsync(async (req, res) => {
  const userId = req.user.id;

  if (!req.file) {
    throw new ApiError("No file uploaded", StatusCodes.BAD_REQUEST);
  }

  // Check if user has a profile
  let userProfile = await prisma.profile.findUnique({
    where: { userId },
  });

  // Create profile if it doesn't exist - WITH ALL REQUIRED FIELDS
  if (!userProfile) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { userName: true },
    });

    userProfile = await prisma.profile.create({
      data: {
        userId,
        givenName: user?.userName || "User",
        surname: "Unknown",
        dateOfBirth: new Date(),
        placeOfBirth: "Unknown",
        mobile: "000-000-0000",
        careerGoals: 0,
        referFriend: "none", // REQUIRED FIELD
        asaCertification: "None", // REQUIRED FIELD
      },
    });
  }

  // Upload to Cloudinary
  const uploadResult = await uploadToCloudinary(
    req.file.buffer,
    req.file.mimetype,
    "avatars"
  );

  // Update profile with new avatar URL
  const updatedProfile = await prisma.profile.update({
    where: { userId },
    data: {
      avatar: uploadResult.secure_url,
    },
  });

  successResponse({
    res,
    code: StatusCodes.OK,
    success: true,
    message: "Avatar uploaded successfully",
    data: {
      avatar: updatedProfile.avatar,
      publicId: uploadResult.public_id,
    },
  });
});

// ==========================================
// DELETE AVATAR
// ==========================================
export const deleteAvatar = catchAsync(async (req, res) => {
  const userId = req.user.id;

  const userProfile = await prisma.profile.findUnique({
    where: { userId },
  });

  if (!userProfile || !userProfile.avatar) {
    throw new ApiError("No avatar found to delete", StatusCodes.NOT_FOUND);
  }

  await prisma.profile.update({
    where: { userId },
    data: {
      avatar: null,
    },
  });

  successResponse({
    res,
    code: StatusCodes.OK,
    success: true,
    message: "Avatar deleted successfully",
    data: null,
  });
});

// ==========================================
// UPLOAD RESUME
// ==========================================
// ==========================================
// UPLOAD RESUME - WITH RESUME_UPLOAD MODEL
// ==========================================
export const uploadResume = catchAsync(async (req, res) => {
  const userId = req.user.id;

  if (!req.file) {
    throw new ApiError("No file uploaded", StatusCodes.BAD_REQUEST);
  }

  // Upload to Cloudinary
  const uploadResult = await uploadToCloudinary(
    req.file.buffer,
    req.file.mimetype,
    "resumes"
  );

  // Create resume upload record
  const resumeUpload = await prisma.resumeUpload.create({
    data: {
      userId,
      fileName: req.file.originalname,
      fileUrl: uploadResult.secure_url,
      fileSize: req.file.size,
      uploadedAt: new Date(),
    },
  });

  successResponse({
    res,
    code: StatusCodes.OK,
    success: true,
    message: "Resume uploaded successfully",
    data: resumeUpload,
  });
});

// ==========================================
// GET RESUME UPLOADS - WITH RESUME_UPLOAD MODEL
// ==========================================
export const getResumeUploads = catchAsync(async (req, res) => {
  const userId = req.user.id;

  const resumeUploads = await prisma.resumeUpload.findMany({
    where: { userId },
    select: {
      id: true,
      fileName: true,
      fileUrl: true,
      fileSize: true,
      uploadedAt: true,
    },
    orderBy: {
      uploadedAt: "desc",
    },
  });

  successResponse({
    res,
    code: StatusCodes.OK,
    success: true,
    message: "Resume uploads retrieved successfully",
    data: resumeUploads,
  });
});

// ==========================================
// DELETE RESUME - WITH RESUME_UPLOAD MODEL
// ==========================================
export const deleteResume = catchAsync(async (req, res) => {
  const userId = req.user.id;
  const { resumeId } = req.params;

  const resume = await prisma.resumeUpload.findFirst({
    where: {
      id: resumeId,
      userId,
    },
  });

  if (!resume) {
    throw new ApiError("Resume not found", StatusCodes.NOT_FOUND);
  }

  await prisma.resumeUpload.delete({
    where: { id: resumeId },
  });

  successResponse({
    res,
    code: StatusCodes.OK,
    success: true,
    message: "Resume deleted successfully",
    data: null,
  });
});
// ==========================================
// GET PROFILE COMPLETION
// ==========================================
export const getProfileCompletion = catchAsync(async (req, res) => {
  const userId = req.user.id;

  const userProfile = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      profile: true,
      address: true,
      jobProfile: true,
    },
  });

  if (!userProfile) {
    throw new ApiError("User profile not found", StatusCodes.NOT_FOUND);
  }

  const completionPercentage = calculateProfileCompletion(userProfile);

  successResponse({
    res,
    code: StatusCodes.OK,
    success: true,
    message: "Profile completion retrieved successfully",
    data: {
      completionPercentage,
      sections: getProfileCompletionBySection(userProfile),
    },
  });
});

// ==========================================
// GET PUBLIC PROFILE
// ==========================================
export const getPublicProfile = catchAsync(async (req, res) => {
  const { userId } = req.params;

  const publicProfile = await prisma.user.findUnique({
    where: {
      id: userId,
      isDeleted: false,
      status: "ACTIVE",
    },
    select: {
      id: true,
      userName: true,
      profile: {
        select: {
          givenName: true,
          surname: true,
          avatar: true,
          careerGoals: true,
          certification: true,
          asaCertification: true,
        },
      },
      jobProfile: {
        select: {
          jobTitle: true,
          expectedAnnualSalary: true,
          employment: true,
          jobType: true,
          location: true,
        },
      },
      userRoles: {
        select: {
          role: {
            select: {
              roleName: true,
            },
          },
        },
      },
    },
  });

  if (!publicProfile) {
    throw new ApiError("User profile not found", StatusCodes.NOT_FOUND);
  }

  successResponse({
    res,
    code: StatusCodes.OK,
    success: true,
    message: "Public profile retrieved successfully",
    data: publicProfile,
  });
});

// ==========================================
// HELPER FUNCTIONS
// ==========================================

const calculateProfileCompletion = (userProfile) => {
  const sections = [
    {
      weight: 0.4,
      fields: [
        userProfile.profile?.givenName,
        userProfile.profile?.surname,
        userProfile.profile?.dateOfBirth,
        userProfile.profile?.gender,
        userProfile.profile?.mobile,
      ],
    },
    {
      weight: 0.3,
      fields: [
        userProfile.address?.residentialAddress,
        userProfile.address?.city,
        userProfile.address?.state,
        userProfile.address?.zip,
      ],
    },
    {
      weight: 0.3,
      fields: [
        userProfile.jobProfile?.jobTitle,
        userProfile.jobProfile?.expectedAnnualSalary,
        userProfile.jobProfile?.employment,
        userProfile.jobProfile?.jobType,
      ],
    },
  ];

  let totalCompletion = 0;

  sections.forEach((section) => {
    const completedFields = section.fields.filter(
      (field) => field !== null && field !== undefined && field !== ""
    ).length;
    const sectionCompletion = (completedFields / section.fields.length) * 100;
    totalCompletion += sectionCompletion * section.weight;
  });

  return Math.round(totalCompletion);
};

const getProfileCompletionBySection = (userProfile) => {
  return {
    basicProfile: {
      completion: calculateSectionCompletion([
        userProfile.profile?.givenName,
        userProfile.profile?.surname,
        userProfile.profile?.dateOfBirth,
        userProfile.profile?.gender,
        userProfile.profile?.mobile,
        userProfile.profile?.placeOfBirth,
      ]),
      totalFields: 6,
    },
    address: {
      completion: calculateSectionCompletion([
        userProfile.address?.residentialAddress,
        userProfile.address?.city,
        userProfile.address?.state,
        userProfile.address?.zip,
        userProfile.address?.country,
      ]),
      totalFields: 5,
    },
    jobProfile: {
      completion: calculateSectionCompletion([
        userProfile.jobProfile?.jobTitle,
        userProfile.jobProfile?.expectedAnnualSalary,
        userProfile.jobProfile?.employment,
        userProfile.jobProfile?.jobType,
        userProfile.jobProfile?.location,
        userProfile.jobProfile?.workSetting,
      ]),
      totalFields: 6,
    },
  };
};

const calculateSectionCompletion = (fields) => {
  const completedFields = fields.filter(
    (field) => field !== null && field !== undefined && field !== ""
  ).length;
  return Math.round((completedFields / fields.length) * 100);
};
