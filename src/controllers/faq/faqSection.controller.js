import prisma from "../../db/db.config.js";

export const createFaqSection = async (req, res) => {
  try {
    const { sectionTitle, description } = req.body;
    const existing = await prisma.faqSection.findFirst();
    if (existing) {
      return res.status(400).json({
        success: false,
        message: "FAQ Section already exists",
      });
    }
    const newSection = await prisma.faqSection.create({
      data: {
        sectionTitle:
          sectionTitle || "We’re here to answer all your Questions.",
        description:
          description ||
          "Lorem Ipsum is simply dummy text of the printing and typesetting industry.",
      },
    });

    res.status(201).json({
      success: true,
      message: "FAQ Section created successfully",
      data: newSection,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to create FAQ Section",
      error: error.message,
    });
  }
};

// Get all FaqSections with FAQs
export const getAllFaqSections = async (req, res) => {
  try {
    const sections = await prisma.faqSection.findMany({
      orderBy: { createdAt: "desc" },
    });

    res.status(200).json({
      success: true,
      message: "Fetched all FAQ Sections successfully",
      data: sections,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch FAQ Sections",
      error: error.message,
    });
  }
};

// Get single FaqSection by ID
export const getFaqSectionById = async (req, res) => {
  try {
    const { id } = req.params;

    const section = await prisma.faqSection.findUnique({
      where: { id },
      include: { faqs: true },
    });

    if (!section) {
      return res.status(404).json({
        success: false,
        message: "FAQ Section not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "FAQ Section fetched successfully",
      data: section,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch FAQ Section",
      error: error.message,
    });
  }
};

export const updateFaqSection = async (req, res) => {
  try {
    const { sectionTitle, description } = req.body;

    const existingSection = await prisma.faqSection.findFirst();

    if (!existingSection) {
      const created = await prisma.faqSection.create({
        data: {
          sectionTitle: sectionTitle,
          description: description,
        },
      });

      return res.status(201).json({
        success: true,
        message: "FAQ Section created successfully",
        data: created,
      });
    }

    const updated = await prisma.faqSection.update({
      where: { id: existingSection.id },
      data: {
        sectionTitle: sectionTitle ?? existingSection.sectionTitle,
        description: description ?? existingSection.description,
      },
    });

    res.status(200).json({
      success: true,
      message: "FAQ Section updated successfully",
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

export const deleteFaqSection = async (req, res) => {
  try {
    const existing = await prisma.faqSection.findFirst();

    if (!existing) {
      return res.status(404).json({
        success: false,
        message: "No FAQ Section found to delete",
      });
    }

    await prisma.faqSection.delete({
      where: { id: existing.id },
    });

    res.status(200).json({
      success: true,
      message: "FAQ Section deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to delete FAQ Section",
      error: error.message,
    });
  }
};

// Get single FaqSection by ID
export const getAllFAQData = async (req, res) => {
  try {
    const { id } = req.params;

    const section = await prisma.faqSection.findFirst();
    const faq = await prisma.faqSection.findMany();

    if (!section) {
      return res.status(404).json({
        success: false,
        message: "FAQ Section not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "FAQ Section fetched successfully",
      data: {
        section: section,
        faq,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch FAQ Section",
      error: error.message,
    });
  }
};
