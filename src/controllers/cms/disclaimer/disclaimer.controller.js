import prisma from "../../../db/db.config.js";

export const createDisclaimer = async (req, res) => {
  try {
    const { sectionTitle, description } = req.body;
    const existing = await prisma.disclaimer.findFirst();
    if (existing) {
      return res.status(400).json({
        success: false,
        message: "Disclaimer Section already exists",
      });
    }
    const newSection = await prisma.disclaimer.create({
      data: {
        sectionTitle: sectionTitle,
        description: description,
      },
    });

    res.status(201).json({
      success: true,
      message: "Disclaimer Section created successfully",
      data: newSection,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to create Disclaimer Section",
      error: error.message,
    });
  }
};

export const getAllDisclaimerSections = async (req, res) => {
  try {
    const sections = await prisma.disclaimer.findMany({
      orderBy: { createdAt: "desc" },
    });

    res.status(200).json({
      success: true,
      message: "Fetched all disclaimer Sections successfully",
      data: sections,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch disclaimer Sections",
      error: error.message,
    });
  }
};

export const updateDisclaimerSection = async (req, res) => {
  try {
    const { sectionTitle, description } = req.body;

    const existingSection = await prisma.disclaimer.findFirst();

    if (!existingSection) {
      const created = await prisma.disclaimer.create({
        data: {
          sectionTitle: sectionTitle,
          description: description,
        },
      });

      return res.status(201).json({
        success: true,
        message: "disclaimer Section created successfully",
        data: created,
      });
    }

    const updated = await prisma.disclaimer.update({
      where: { id: existingSection.id },
      data: {
        sectionTitle: sectionTitle ?? existingSection.sectionTitle,
        description: description ?? existingSection.description,
      },
    });

    res.status(200).json({
      success: true,
      message: "disclaimer Section updated successfully",
      data: updated,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to update FAQ Section",
      error: error.message,
    });
  }
};

export const deleteDisclaimerSection = async (req, res) => {
  try {
    const existing = await prisma.disclaimer.findFirst();

    if (!existing) {
      return res.status(404).json({
        success: false,
        message: "No Disclaimer Section found to delete",
      });
    }

    await prisma.disclaimer.delete({
      where: { id: existing.id },
    });

    res.status(200).json({
      success: true,
      message: "Disclaimer Section deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to delete disclaimer Section",
      error: error.message,
    });
  }
};
