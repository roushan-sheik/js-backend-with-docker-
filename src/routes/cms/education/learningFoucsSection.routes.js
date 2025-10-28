import express from "express";

import upload from "../../../middlewares/multer.middleware.js";
import {
  createLearningSection,
  deleteLearningSection,
  getAllDataLearningsSection,
  getLearningsSection,
  updateLearningSection,
} from "../../../controllers/cms/education/learningFocusSection.controller.js";

const LearningFocusRouters = express.Router();

LearningFocusRouters.post(
  "/create",
  upload.single("learningFocusImage"),
  createLearningSection
);
LearningFocusRouters.get("/all", getLearningsSection);
LearningFocusRouters.put(
  "/update/:id",
  upload.single("learningFocusImage"),
  updateLearningSection
);

LearningFocusRouters.delete("/delete/:id", deleteLearningSection);
LearningFocusRouters.get("/all-date", getAllDataLearningsSection);

export default LearningFocusRouters;
