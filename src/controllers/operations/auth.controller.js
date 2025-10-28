import catchAsync from "../../utils/catch.async.js";
import prisma from "../../config/prisma.js";
import successResponse from "../../utils/success.response.js";
import {
  otpEmailTemplate,
  passwordChangedTemplate,
  verificationEmailTemplate,
} from "../../services/email_template.service.js";
import { emailHelper } from "../../utils/email.helper.js";
import ApiError from "../../utils/api.error.js";
import { StatusCodes } from "http-status-codes";
import config from "../../config/index.js";
import AuthHelper from "../../utils/auth.helper.js";
import { uploadToCloudinary } from "../../utils/upload.cloudinary.js";

const OTP_CONFIG = {
  expiresMinutes: 10,
};

// ==========================================
// CREATE ACCOUNT (User Registration)
// ==========================================
export const createAccount = catchAsync(async (req, res) => {
  const {
    userName,
    email,
    password,
    teamName,
    givenName,
    surname,
    mobile,
    dateOfBirth,
    placeOfBirth,
  } = req.body;

  if (!req.file) {
    throw new ApiError("Avatar is required", StatusCodes.BAD_REQUEST);
  }
  const existingUser = await prisma.user.findFirst({
    where: {
      OR: [{ email }, { userName }],
    },
    select: {
      id: true,
      email: true,
      userName: true,
      isDeleted: true,
    },
  });

  if (existingUser) {
    if (existingUser.isDeleted) {
      throw new ApiError(
        "This email or username is associated with a deleted account. Please contact support to restore your account or use a different email/username.",
        StatusCodes.CONFLICT
      );
    }
    throw new ApiError(
      "User with this email or username already exists",
      StatusCodes.CONFLICT
    );
  }

  const hashedPassword = await AuthHelper.hashPassword(password);
  const verificationCode = AuthHelper.generateOtp();
  const hashedVerificationCode =
    await AuthHelper.hashPassword(verificationCode);
  const verificationExpires = new Date(
    Date.now() + OTP_CONFIG.expiresMinutes * 60 * 1000
  );

  const uploadResult = await uploadToCloudinary(
    req.file.buffer,
    req.file.mimetype,
    "avatars"
  );

  const newUser = await prisma.$transaction(async (tx) => {
    const user = await tx.user.create({
      data: {
        userName,
        email,
        password: hashedPassword,
        status: "ACTIVE",
        needPasswordChange: false,
        teamName,
        profile: {
          create: {
            givenName: givenName || userName,
            surname: surname || "User",
            dateOfBirth: dateOfBirth ? new Date(dateOfBirth) : new Date(),
            placeOfBirth: placeOfBirth || "Unknown",
            mobile: mobile || "000-000-0000",
            referFriend: "none",
            asaCertification: "None",
            avatar: uploadResult.secure_url,
          },
        },
        isVerified: false,
        verificationToken: hashedVerificationCode,
        verificationExpires,
      },
      select: {
        id: true,
        userName: true,
        email: true,
        teamName: true,
        isVerified: true,
        profile: { select: { avatar: true } },
        status: true,
        createdAt: true,
      },
    });

    const userRole = await tx.role.findFirst({
      where: { roleName: "SUPER_ADMIN" },
    });

    if (userRole) {
      await tx.userRole.create({
        data: {
          userId: user.id,
          roleId: userRole.id,
        },
      });
    }

    return user;
  });

  // Send verification email
  const html = verificationEmailTemplate({
    name: userName,
    verificationCode,
    expiresMinutes: OTP_CONFIG.expiresMinutes,
  });

  await emailHelper({
    to: email,
    subject: "Verify Your Email Address - Speechceu",
    message: `Your verification code is ${verificationCode}. It will expire in ${OTP_CONFIG.expiresMinutes} minutes.`,
    html,
  });

  successResponse({
    res,
    code: StatusCodes.CREATED,
    success: true,
    message:
      "Account created successfully. Please check your email to verify your account.",
    data: newUser,
  });
});

// ==========================================
// VERIFY EMAIL
// ==========================================
export const verifyEmail = catchAsync(async (req, res) => {
  const { email, verificationCode } = req.body;

  const user = await prisma.user.findUnique({
    where: { email },
    select: {
      id: true,
      email: true,
      userName: true,
      isVerified: true,
      verificationToken: true,
      verificationExpires: true,
    },
  });

  if (!user) {
    throw new ApiError("User not found", StatusCodes.NOT_FOUND);
  }

  if (user.isVerified) {
    throw new ApiError("Email is already verified", StatusCodes.BAD_REQUEST);
  }

  if (!user.verificationToken) {
    throw new ApiError(
      "No verification request found",
      StatusCodes.BAD_REQUEST
    );
  }

  if (user.verificationExpires < new Date()) {
    throw new ApiError(
      "Verification code has expired",
      StatusCodes.UNAUTHORIZED
    );
  }

  const isValid = await AuthHelper.comparePassword(
    verificationCode,
    user.verificationToken
  );

  if (!isValid) {
    throw new ApiError("Invalid verification code", StatusCodes.UNAUTHORIZED);
  }

  await prisma.user.update({
    where: { id: user.id },
    data: {
      isVerified: true,
      verificationToken: null,
      verificationExpires: null,
    },
  });

  return successResponse({
    res,
    code: StatusCodes.OK,
    success: true,
    message: "Email verified successfully. You can now login.",
    data: null,
  });
});

// ==========================================
// RESEND VERIFICATION CODE
// ==========================================
export const resendVerificationCode = catchAsync(async (req, res) => {
  const { email } = req.body;

  const user = await prisma.user.findUnique({
    where: { email },
    select: {
      id: true,
      email: true,
      userName: true,
      isVerified: true,
    },
  });

  if (!user) {
    throw new ApiError("User not found", StatusCodes.NOT_FOUND);
  }

  if (user.isVerified) {
    throw new ApiError("Email is already verified", StatusCodes.BAD_REQUEST);
  }

  const verificationCode = AuthHelper.generateOtp();
  const hashedVerificationCode =
    await AuthHelper.hashPassword(verificationCode);
  const verificationExpires = new Date(
    Date.now() + OTP_CONFIG.expiresMinutes * 60 * 1000
  );

  await prisma.user.update({
    where: { id: user.id },
    data: {
      verificationToken: hashedVerificationCode,
      verificationExpires: verificationExpires,
    },
  });

  const html = verificationEmailTemplate({
    name: user.userName,
    verificationCode: verificationCode,
    expiresMinutes: OTP_CONFIG.expiresMinutes,
  });

  const result = await emailHelper({
    to: email,
    subject: "Verify Your Email Address - Speechceu",
    message: `Your verification code is ${verificationCode}. It will expire in ${OTP_CONFIG.expiresMinutes} minutes.`,
    html,
  });

  if (result?.accepted?.length > 0) {
    return successResponse({
      res,
      code: StatusCodes.OK,
      success: true,
      message: "Verification code has been resent to your email",
      data: null,
    });
  }

  throw new ApiError(
    "Failed to send verification email. Please try again later.",
    StatusCodes.INTERNAL_SERVER_ERROR
  );
});

// ==========================================
// ADMIN LOGIN
// ==========================================
export const adminLogin = catchAsync(async (req, res) => {
  const { email, password } = req.body;

  const admin = await prisma.user.findUnique({
    where: { email },
    include: {
      userRoles: {
        include: {
          role: true,
        },
      },
      profile: true,
    },
  });

  if (!admin) {
    throw new ApiError("Unauthorized", StatusCodes.UNAUTHORIZED);
  }

  if (!admin.isVerified) {
    throw new ApiError(
      "Please verify your email before logging in",
      StatusCodes.FORBIDDEN
    );
  }

  if (admin.status === "BLOCKED") {
    throw new ApiError("Your account has been blocked", StatusCodes.FORBIDDEN);
  }

  if (admin.isDeleted) {
    throw new ApiError("Your account has been deleted", StatusCodes.FORBIDDEN);
  }

  const roles = admin.userRoles.map((ur) => ur.role.roleName);
  const isAdmin = roles.some((role) => ["ADMIN", "SUPER_ADMIN"].includes(role));

  if (!isAdmin) {
    throw new ApiError("Access denied. Admins only.", StatusCodes.FORBIDDEN);
  }

  const isMatch = await AuthHelper.comparePassword(password, admin.password);
  if (!isMatch) {
    throw new ApiError("Invalid email or password!", StatusCodes.UNAUTHORIZED);
  }

  const accessToken = AuthHelper.generateAccessToken({
    id: admin.id,
    email: admin.email,
    roles: roles,
  });
  const refreshToken = AuthHelper.generateRefreshToken({
    id: admin.id,
    email: admin.email,
    roles: roles,
  });

  await prisma.user.update({
    where: { id: admin.id },
    data: { refreshToken },
  });

  res.cookie("accessToken", accessToken, {
    httpOnly: true,
    sameSite: config.IS_PRODUCTION ? "none" : "lax",
    secure: config.IS_PRODUCTION,
    maxAge: config.ACCESS_TOKEN_COOKIE_EXPIRE_DAYS * 24 * 60 * 60 * 1000,
  });
  res.cookie("refreshToken", refreshToken, {
    httpOnly: true,
    sameSite: config.IS_PRODUCTION ? "none" : "lax",
    secure: config.IS_PRODUCTION,
    maxAge: config.REFRESH_TOKEN_COOKIE_EXPIRE_DAYS * 24 * 60 * 60 * 1000,
  });

  const adminData = {
    userName: admin.userName,
    email: admin.email,
    roles: roles,
    status: admin.status,
    profile: admin.profile || null,
  };

  return successResponse({
    res,
    code: StatusCodes.OK,
    success: true,
    message: "Admin login successful",
    data: {
      accessToken,
      user: adminData,
    },
  });
});

// ==========================================
// USER LOGIN
// ==========================================
export const userLogin = catchAsync(async (req, res) => {
  const { email, password } = req.body;

  const user = await prisma.user.findUnique({
    where: { email },
    include: {
      userRoles: {
        include: {
          role: true,
        },
      },
      profile: {
        select: {
          givenName: true,
          surname: true,
        },
      },
    },
  });

  if (!user) {
    throw new ApiError("Unauthorized", StatusCodes.UNAUTHORIZED);
  }

  if (!user.isVerified) {
    throw new ApiError(
      "Please verify your email before logging in",
      StatusCodes.FORBIDDEN
    );
  }

  if (user.status === "BLOCKED") {
    throw new ApiError("Your account has been blocked", StatusCodes.FORBIDDEN);
  }

  if (user.isDeleted) {
    throw new ApiError("Your account has been deleted", StatusCodes.FORBIDDEN);
  }

  const isMatch = await AuthHelper.comparePassword(password, user.password);
  if (!isMatch) {
    throw new ApiError("Invalid email or password!", StatusCodes.UNAUTHORIZED);
  }

  const roles = user.userRoles.map((ur) => ur.role.roleName);

  const accessToken = AuthHelper.generateAccessToken({
    id: user.id,
    email: user.email,
    roles: roles,
  });
  const refreshToken = AuthHelper.generateRefreshToken({
    id: user.id,
    email: user.email,
    roles: roles,
  });

  await prisma.user.update({
    where: { id: user.id },
    data: {
      refreshToken,
      lastLoginAt: new Date(),
    },
  });
  res.cookie("accessToken", accessToken, {
    httpOnly: true,
    sameSite: config.IS_PRODUCTION ? "none" : "lax",
    secure: config.IS_PRODUCTION,
    maxAge: config.ACCESS_TOKEN_COOKIE_EXPIRE_DAYS * 24 * 60 * 60 * 1000,
  });
  res.cookie("refreshToken", refreshToken, {
    httpOnly: true,
    sameSite: config.IS_PRODUCTION ? "none" : "lax",
    secure: config.IS_PRODUCTION,
    maxAge: config.REFRESH_TOKEN_COOKIE_EXPIRE_DAYS * 24 * 60 * 60 * 1000,
  });

  const userData = {
    userName: user.userName,
    email: user.email,
    roles: roles,
    status: user.status,
  };

  return successResponse({
    res,
    code: StatusCodes.OK,
    success: true,
    message: "User login successful",
    data: {
      accessToken,
      user: userData,
    },
  });
});

// ==========================================
// LOGOUT
// ==========================================
export const logout = catchAsync(async (req, res) => {
  const userId = req.user?.id;

  if (userId) {
    await prisma.user.update({
      where: { id: userId },
      data: { refreshToken: null },
    });
  }

  res.clearCookie("accessToken", {
    httpOnly: true,
    sameSite: config.IS_PRODUCTION ? "none" : "lax",
    secure: config.IS_PRODUCTION,
  });
  res.clearCookie("refreshToken", {
    httpOnly: true,
    sameSite: config.IS_PRODUCTION ? "none" : "lax",
    secure: config.IS_PRODUCTION,
  });

  successResponse({
    res,
    code: StatusCodes.OK,
    success: true,
    message: "Logout successfully",
    data: null,
  });
});

// ==========================================
// REFRESH TOKEN
// ==========================================
export const refreshToken = catchAsync(async (req, res) => {
  const token = req.cookies.refreshToken || req.body.refreshToken;
  if (!token) {
    throw new ApiError("No refresh token provided", StatusCodes.UNAUTHORIZED);
  }

  let payload;
  try {
    payload = AuthHelper.verifyRefreshToken(token);
    // eslint-disable-next-line no-unused-vars
  } catch (error) {
    throw new ApiError(
      "Invalid or expired refresh token",
      StatusCodes.UNAUTHORIZED
    );
  }

  const user = await prisma.user.findUnique({
    where: { id: payload.id },
    include: {
      userRoles: {
        include: {
          role: true,
        },
      },
    },
  });

  if (!user || user.refreshToken !== token) {
    throw new ApiError("Unauthorized", StatusCodes.UNAUTHORIZED);
  }

  const roles = user.userRoles.map((ur) => ur.role.roleName);

  const newAccessToken = AuthHelper.generateAccessToken({
    id: user.id,
    email: user.email,
    roles: roles,
  });
  const newRefreshToken = AuthHelper.generateRefreshToken({
    id: user.id,
    email: user.email,
    roles: roles,
  });

  await prisma.user.update({
    where: { id: user.id },
    data: { refreshToken: newRefreshToken },
  });

  res.cookie("accessToken", newAccessToken, {
    httpOnly: true,
    secure: config.IS_PRODUCTION,
    sameSite: config.IS_PRODUCTION ? "none" : "lax",
    maxAge: config.ACCESS_TOKEN_COOKIE_EXPIRE_DAYS * 24 * 60 * 60 * 1000,
  });

  res.cookie("refreshToken", newRefreshToken, {
    httpOnly: true,
    secure: config.IS_PRODUCTION,
    sameSite: config.IS_PRODUCTION ? "none" : "lax",
    maxAge: config.REFRESH_TOKEN_COOKIE_EXPIRE_DAYS * 24 * 60 * 60 * 1000,
  });

  return successResponse({
    res,
    code: StatusCodes.OK,
    success: true,
    message: "Token refreshed successfully",
    data: { accessToken: newAccessToken },
  });
});

// ==========================================
// FORGOT PASSWORD
// ==========================================
export const forgotPassword = catchAsync(async (req, res) => {
  const { email } = req.body;

  const user = await prisma.user.findUnique({
    where: { email },
    include: {
      profile: { select: { givenName: true, surname: true } },
    },
  });

  if (!user) {
    return successResponse({
      res,
      code: StatusCodes.ACCEPTED,
      success: true,
      message: "If an account exists, an OTP will be sent to your email",
      data: null,
    });
  }

  const otp = AuthHelper.generateOtp();
  const hashedOtp = await AuthHelper.hashPassword(otp);
  const otpExpires = new Date(
    Date.now() + OTP_CONFIG.expiresMinutes * 60 * 1000
  );

  await prisma.user.update({
    where: { id: user.id },
    data: {
      resetToken: hashedOtp,
      resetTokenExpires: otpExpires,
    },
  });

  const fullName =
    `${user.profile?.givenName || ""} ${user.profile?.surname || ""}`.trim();

  const html = otpEmailTemplate({
    title: "Reset Your Password",
    otp,
    name: user.userName || fullName || "User",
    expiresMinutes: OTP_CONFIG.expiresMinutes,
  });

  const result = await emailHelper({
    to: email,
    subject: "🔐 Password Reset Request",
    message: `Your password reset OTP is ${otp}. It will expire in ${OTP_CONFIG.expiresMinutes} minutes.`,
    html,
  });

  if (result?.accepted?.length > 0) {
    return successResponse({
      res,
      code: StatusCodes.OK,
      success: true,
      message: "An OTP has been sent to your email",
      data: null,
    });
  }

  throw new ApiError(
    "Failed to send OTP email. Please try again later.",
    StatusCodes.INTERNAL_SERVER_ERROR
  );
});

// ==========================================
// VERIFY OTP
// ==========================================
export const verifyOtp = catchAsync(async (req, res) => {
  const { email, otp } = req.body;

  const user = await prisma.user.findUnique({ where: { email } });

  if (!user) throw new ApiError("User not found", StatusCodes.NOT_FOUND);
  if (!user.resetToken)
    throw new ApiError("No OTP request found", StatusCodes.BAD_REQUEST);
  if (user.resetTokenExpires < new Date())
    throw new ApiError("OTP has expired", StatusCodes.UNAUTHORIZED);

  const isValid = await AuthHelper.comparePassword(otp, user.resetToken);
  if (!isValid) throw new ApiError("Invalid OTP", StatusCodes.UNAUTHORIZED);

  const resetToken = AuthHelper.generateResetToken();
  const hashedResetToken = AuthHelper.hashToken(resetToken);
  const resetExpires = new Date(Date.now() + 10 * 60 * 1000);

  await prisma.user.update({
    where: { id: user.id },
    data: {
      resetToken: hashedResetToken,
      resetTokenExpires: resetExpires,
    },
  });

  return successResponse({
    res,
    code: StatusCodes.OK,
    success: true,
    message: "OTP verified successfully",
    data: { resetToken, expiresIn: "10 minutes" },
  });
});

// ==========================================
// RESET PASSWORD
// ==========================================
export const resetPassword = catchAsync(async (req, res) => {
  const { newPassword, resetToken } = req.body;

  if (!resetToken) {
    throw new ApiError("Reset token is required", StatusCodes.BAD_REQUEST);
  }

  const hashedToken = AuthHelper.hashToken(resetToken);

  const user = await prisma.user.findFirst({
    where: {
      resetToken: hashedToken,
      resetTokenExpires: { gt: new Date() },
    },
  });

  if (!user) {
    throw new ApiError(
      "Invalid or expired reset token",
      StatusCodes.UNAUTHORIZED
    );
  }

  const hashedPassword = await AuthHelper.hashPassword(newPassword);

  await prisma.user.update({
    where: { id: user.id },
    data: {
      password: hashedPassword,
      resetToken: null,
      resetTokenExpires: null,
      needPasswordChange: false,
    },
  });

  const profile = await prisma.profile.findUnique({
    where: { userId: user.id },
  });
  const fullName =
    `${profile?.givenName || ""} ${profile?.surname || ""}`.trim();
  const html = passwordChangedTemplate(fullName || "User");

  await emailHelper({
    to: user.email,
    subject: "🔒 Password Changed Successfully",
    message: "Your password has been changed successfully.",
    html,
  });

  return successResponse({
    res,
    code: StatusCodes.OK,
    success: true,
    message: "Password reset successfully",
    data: null,
  });
});

// ==========================================
// GET CURRENT USER
// ==========================================
export const getCurrentUser = catchAsync(async (req, res) => {
  const userId = req.user.id;

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      userName: true,
      email: true,
      status: true,
      recipePreferences: true,
      userRoles: {
        include: {
          role: {
            select: {
              roleName: true,
              description: true,
            },
          },
        },
      },
      profile: {
        select: {
          givenName: true,
          middleName: true,
          surname: true,
          dateOfBirth: true,
          placeOfBirth: true,
          gender: true,
          mobile: true,
          otherPhone: true,
        },
      },
      address: {
        select: {
          type: true,
          residentialAddress: true,
          postalAddress: true,
          sameAsResidentialAddress: true,
        },
      },
      jobProfile: {
        select: {
          expectedAnnualSalary: true,
          setting: true,
          employment: true,
          type: true,
          location: true,
          benefits: true,
          ptoDays: true,
          insiderPick: true,
        },
      },
    },
  });

  if (!user) {
    throw new ApiError("User not found", StatusCodes.NOT_FOUND);
  }

  const formattedUser = {
    ...user,
    roles: user.userRoles.map((ur) => ({
      name: ur.role.roleName,
      description: ur.role.description,
    })),
  };
  delete formattedUser.userRoles;

  successResponse({
    res,
    code: StatusCodes.OK,
    success: true,
    message: "User profile retrieved successfully",
    data: formattedUser,
  });
});

// ==========================================
// CHANGE PASSWORD
// ==========================================
export const changePassword = catchAsync(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const userId = req.user.id;

  const user = await prisma.user.findUnique({
    where: { id: userId },
  });

  if (!user) {
    throw new ApiError("User not found", StatusCodes.NOT_FOUND);
  }

  const isMatch = await AuthHelper.comparePassword(
    currentPassword,
    user.password
  );
  if (!isMatch) {
    throw new ApiError(
      "Current password is incorrect",
      StatusCodes.UNAUTHORIZED
    );
  }

  const hashedPassword = await AuthHelper.hashPassword(newPassword);

  await prisma.user.update({
    where: { id: userId },
    data: {
      password: hashedPassword,
      needPasswordChange: false,
    },
  });

  const profile = await prisma.profile.findUnique({
    where: { userId },
  });

  const fullName =
    `${profile?.givenName || ""} ${profile?.surname || ""}`.trim();

  const html = passwordChangedTemplate(fullName || "User");

  await emailHelper({
    to: user.email,
    subject: "🔒 Password Changed Successfully",
    message: "Your password has been changed successfully.",
    html,
  });

  successResponse({
    res,
    code: StatusCodes.OK,
    success: true,
    message: "Password changed successfully",
    data: null,
  });
});

// ==========================================
// UPDATE PROFILE
// ==========================================
export const updateProfile = catchAsync(async (req, res) => {
  const userId = req.user.id;
  const { userName, profile, address, jobProfile, recipePreferences } =
    req.body;

  if (userName) {
    const existingUser = await prisma.user.findFirst({
      where: {
        userName,
        NOT: { id: userId },
      },
    });

    if (existingUser) {
      throw new ApiError("Username is already taken", StatusCodes.CONFLICT);
    }

    await prisma.user.update({
      where: { id: userId },
      data: { userName },
    });
  }

  if (profile) {
    const existingProfile = await prisma.profile.findUnique({
      where: { userId },
    });

    const profileData = {};
    if (profile.givenName !== undefined)
      profileData.givenName = profile.givenName;
    if (profile.middleName !== undefined)
      profileData.middleName = profile.middleName;
    if (profile.surname !== undefined) profileData.surname = profile.surname;
    if (profile.dateOfBirth !== undefined)
      profileData.dateOfBirth = new Date(profile.dateOfBirth);
    if (profile.placeOfBirth !== undefined)
      profileData.placeOfBirth = profile.placeOfBirth;
    if (profile.gender !== undefined) profileData.gender = profile.gender;
    if (profile.mobile !== undefined) profileData.mobile = profile.mobile;
    if (profile.otherPhone !== undefined)
      profileData.otherPhone = profile.otherPhone;

    if (existingProfile) {
      await prisma.profile.update({
        where: { userId },
        data: profileData,
      });
    } else {
      await prisma.profile.create({
        data: { ...profileData, userId },
      });
    }
  }

  if (address) {
    const existingAddress = await prisma.address.findUnique({
      where: { userId },
    });
    if (existingAddress) {
      await prisma.address.update({
        where: { userId },
        data: address,
      });
    } else {
      await prisma.address.create({
        data: { ...address, userId },
      });
    }
  }

  if (jobProfile) {
    const existingJob = await prisma.jobProfile.findUnique({
      where: { userId },
    });
    if (existingJob) {
      await prisma.jobProfile.update({
        where: { userId },
        data: jobProfile,
      });
    } else {
      await prisma.jobProfile.create({
        data: { ...jobProfile, userId },
      });
    }
  }

  if (Array.isArray(recipePreferences)) {
    await prisma.user.update({
      where: { id: userId },
      data: {
        recipePreferences: recipePreferences,
      },
    });
  }

  const updatedUser = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      userName: true,
      recipePreferences: true,
      profile: true,
      address: true,
      jobProfile: true,
    },
  });

  successResponse({
    res,
    code: StatusCodes.OK,
    success: true,
    message: "User profile updated successfully",
    data: updatedUser,
  });
});

// ==========================================
// GET RECIPE PREFERENCES
// ==========================================
export const getRecipePreferences = catchAsync(async (req, res) => {
  const userId = req.user.id;

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      recipePreferences: true,
    },
  });

  if (!user) {
    throw new ApiError("User not found", StatusCodes.NOT_FOUND);
  }

  successResponse({
    res,
    code: StatusCodes.OK,
    success: true,
    message: "Recipe preferences retrieved successfully",
    data: user.recipePreferences,
  });
});
