import prisma from "../../../db/db.config.js";

export const createWorkingStep = async (req, res) => {
  try {
    const { title, description, hours, features, order } = req.body;

    const step = await prisma.workingStep.create({
      data: {
        title,
        description,
        hours,
        features,
        order,
      },
    });

    res.status(201).json({ success: true, data: step });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get all steps (sorted by order)
export const getWorkingSteps = async (req, res) => {
  try {
    const steps = await prisma.workingStep.findMany({
      orderBy: { order: "asc" },
    });
    res.json({ success: true, data: steps });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

//  Get single step
export const getWorkingStepById = async (req, res) => {
  try {
    const step = await prisma.workingStep.findUnique({
      where: { id: req.params.id },
    });

    if (!step)
      return res
        .status(404)
        .json({ success: false, message: "Step not found" });

    res.json({ success: true, data: step });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

//  Update step
export const updateWorkingStep = async (req, res) => {
  try {
    const { title, description, hours, features, order } = req.body;

    const step = await prisma.workingStep.update({
      where: { id: parseInt(req.params.id) }, // <-- convert string to int
      data: { title, description, hours, features, order },
    });

    res.json({ success: true, data: step });
  } catch (error) {
    if (error.code === "P2025") {
      return res
        .status(404)
        .json({ success: false, message: "Step not found" });
    }
    res.status(500).json({ success: false, message: error.message });
  }
};

//  Delete step
export const deleteWorkingStep = async (req, res) => {
  try {
    await prisma.workingStep.delete({
      where: { id: parseInt(req.params.id) },
    });

    res.json({ success: true, message: "Step deleted successfully" });
  } catch (error) {
    if (error.code === "P2025") {
      return res
        .status(404)
        .json({ success: false, message: "Step not found" });
    }
    res.status(500).json({ success: false, message: error.message });
  }
};
