import prisma from "../../db/db.config.js";

// Create Faq
export const createFaq = async (req, res) => {
  try {
    const { question, answer, faqSectionId } = req.body;

    const faq = await prisma.faq.create({
      data: {
        question,
        answer,
        faqSection: faqSectionId
          ? { connect: { id: faqSectionId } }
          : undefined,
      },
    });

    res.status(201).json({
      success: true,
      message: "FAQ created successfully",
      data: faq,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to create FAQ",
      error: error.message,
    });
  }
};

// Get all FAQs
export const getAllFaqs = async (req, res) => {
  try {
    const faqs = await prisma.faq.findMany({
      orderBy: { createdAt: "desc" },
    });

    res.status(200).json({
      success: true,
      message: "Fetched all FAQs successfully",
      data: faqs,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch FAQs",
      error: error.message,
    });
  }
};

// Get single FAQ by ID
export const getFaqById = async (req, res) => {
  try {
    const { id } = req.params;

    const faq = await prisma.faq.findUnique({
      where: { id },
      include: { faqSection: true },
    });

    if (!faq) {
      return res.status(404).json({
        success: false,
        message: "FAQ not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "FAQ fetched successfully",
      data: faq,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch FAQ",
      error: error.message,
    });
  }
};

// Update FAQ
export const updateFaq = async (req, res) => {
  try {
    const { id } = req.params;
    const { question, answer, faqSectionId } = req.body;

    const updated = await prisma.faq.update({
      where: { id },
      data: {
        question,
        answer,
        faqSection: faqSectionId
          ? { connect: { id: faqSectionId } }
          : undefined,
      },
    });

    res.status(200).json({
      success: true,
      message: "FAQ updated successfully",
      data: updated,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to update FAQ",
      error: error.message,
    });
  }
};

// Delete FAQ
export const deleteFaq = async (req, res) => {
  try {
    const { id } = req.params;

    await prisma.faq.delete({
      where: { id },
    });

    res.status(200).json({
      success: true,
      message: "FAQ deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to delete FAQ",
      error: error.message,
    });
  }
};
