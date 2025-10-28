import express from "express";

import upload from "../../../middlewares/multer.middleware.js";
import {
  createLearning,
  deleteLearning,
  getAllData,
  getLearnings,
  updateLearning,
} from "../../../controllers/cms/education/learningFocus.controller.js";

const LearningRouters = express.Router();

LearningRouters.post(
  "/create",
  upload.single("learningFocusIcon"),
  createLearning
);
LearningRouters.get("/all", getLearnings);
LearningRouters.put(
  "/update/:id",
  upload.single("learningFocusIcon"),
  updateLearning
);

LearningRouters.delete("/delete/:id", deleteLearning);
LearningRouters.get("/all-data", getAllData);

export default LearningRouters;
