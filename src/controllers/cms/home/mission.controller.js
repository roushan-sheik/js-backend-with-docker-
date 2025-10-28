import prisma from "../../../db/db.config.js";
import { uploadToCloudinary } from "../../../utils/upload.cloudinary.js";
import catchAsync from "../../../utils/catch.async.js";
// ===== CREATE MISSION =====
export const createMission = async (req, res, next) => {
  try {
    const { title, description, buttonText } = req.body;
    const files = req.files;

    let uploadedVideos = [];
    if (files && files.length > 0) {
      uploadedVideos = await Promise.all(
        files.map(async (file) => {
          const result = await uploadToCloudinary(
            file.buffer,
            file.mimetype,
            "missionVideos"
          );
          return result.secure_url;
        })
      );
    }

    const mission = await prisma.mission.create({
      data: {
        title,
        description,
        buttonText,
        missionVideos: uploadedVideos,
      },
    });

    res.status(201).json({ success: true, data: mission });
  } catch (error) {
    next(error);
  }
};

// ===== GET ALL MISSIONS =====
export const getMissions = async (req, res, next) => {
  try {
    const missions = await prisma.mission.findMany({
      orderBy: { createdAt: "desc" },
    });
    res.status(200).json({ success: true, data: missions });
  } catch (error) {
    next(error);
  }
};

// ===== GET SINGLE MISSION =====
export const getMissionById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const mission = await prisma.mission.findUnique({ where: { id } });

    if (!mission) {
      return res
        .status(404)
        .json({ success: false, message: "Mission not found" });
    }

    res.status(200).json({ success: true, data: mission });
  } catch (error) {
    next(error);
  }
};

// ===== UPDATE MISSION =====
export const updateMission = catchAsync(async (req, res, next) => {
  try {
    const { id } = req.params;
    const { title, description, buttonText, existingVideos } = req.body;
    const files = req.files || [];

    // 🧩 Normalize existing videos (handle both string & array cases)
    let keptVideos = [];
    if (existingVideos) {
      keptVideos = Array.isArray(existingVideos)
        ? existingVideos
        : [existingVideos];
    }

    // 🆕 Upload new videos (if any)
    let uploadedVideos = [];
    if (files.length > 0) {
      uploadedVideos = await Promise.all(
        files.map(async (file) => {
          const result = await uploadToCloudinary(
            file.buffer,
            file.mimetype,
            "missionVideos"
          );
          return result.secure_url;
        })
      );
    }

    // ✅ Merge kept + newly uploaded videos
    const finalVideos = [...keptVideos, ...uploadedVideos];

    // ✏️ Update mission in Prisma
    const mission = await prisma.mission.update({
      where: { id },
      data: {
        title,
        description,
        buttonText,
        missionVideos: finalVideos,
      },
    });

    return res.status(200).json({
      success: true,
      data: mission,
      message: "Mission Updated Successfully",
    });
  } catch (error) {
    console.error("Error updating mission:", error);
    return next(error);
  }
});

// ===== DELETE MISSION =====
export const deleteMission = async (req, res, next) => {
  try {
    const { id } = req.params;
    await prisma.mission.delete({ where: { id } });
    res
      .status(200)
      .json({ success: true, message: "Mission deleted successfully" });
  } catch (error) {
    next(error);
  }
};
