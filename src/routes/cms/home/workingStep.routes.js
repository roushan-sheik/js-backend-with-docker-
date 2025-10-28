import express from "express";
import {
  createWorkingStep,
  deleteWorkingStep,
  getWorkingStepById,
  getWorkingSteps,
  updateWorkingStep,
} from "../../../controllers/cms/home/workingStep.controller.js";

const workingStepRouter = express.Router();

workingStepRouter.post("/create", createWorkingStep);
workingStepRouter.get("/all", getWorkingSteps);
workingStepRouter.get("/:id", getWorkingStepById);
workingStepRouter.put("/update/:id", updateWorkingStep);
workingStepRouter.delete("/delete/:id", deleteWorkingStep);

export default workingStepRouter;
