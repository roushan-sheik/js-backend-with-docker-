import prisma from "../../../db/db.config.js";
// ===== CREATE =====
export const createPublicationSection = async (req, res) => {
  try {
    const { title } = req.body;

    if (!title) {
      return res
        .status(400)
        .json({ success: false, message: "Title is required" });
    }

    const newSection = await prisma.pbulicationSection.create({
      data: { title },
    });

    res.status(201).json({ success: true, data: newSection });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// ===== GET ALL =====
export const getAllPublicationSections = async (req, res) => {
  try {
    const sections = await prisma.pbulicationSection.findMany({
      orderBy: { createdAt: "desc" },
    });
    res.status(200).json({ success: true, data: sections });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// ===== UPDATE =====
export const updatePublicationSection = async (req, res) => {
  try {
    const { id } = req.params;
    const { title } = req.body;

    const section = await prisma.pbulicationSection.findUnique({
      where: { id },
    });

    if (!section) {
      return res
        .status(404)
        .json({ success: false, message: "Section not found" });
    }

    const updatedSection = await prisma.pbulicationSection.update({
      where: { id },
      data: { title },
    });

    res.status(200).json({ success: true, data: updatedSection });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// ===== DELETE =====
export const deletePublicationSection = async (req, res) => {
  try {
    const { id } = req.params;

    const section = await prisma.pbulicationSection.findUnique({
      where: { id },
    });

    if (!section) {
      return res
        .status(404)
        .json({ success: false, message: "Section not found" });
    }

    await prisma.pbulicationSection.delete({ where: { id } });

    res
      .status(200)
      .json({ success: true, message: "Section deleted successfully" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// ===== GET ALL PUBLICATION =====
export const getAllPublicationData = async (req, res) => {
  try {
    const sectionsData = await prisma.pbulicationSection.findMany({
      orderBy: { createdAt: "desc" },
    });
    const publicationsData = await prisma.publication.findMany({
      orderBy: { createdAt: "desc" },
    });
    res.status(200).json({
      success: true,
      data: {
        publicationSection: sectionsData,
        publicationData: publicationsData,
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, error: error.message });
  }
};
