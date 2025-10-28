import express from "express";
import upload from "../../../middlewares/multer.middleware.js";
import {
  createSpeecheceuIndustryEventSection,
  deleteSpeecheceuIndustryEventSection,
  getSpeecheceuIndustryEventSection,
  updateSpeecheceuIndustryEventSection,
} from "../../../controllers/cms/speecheceu/industryEvent.controller.js";

const industryEventRouter = express.Router();

industryEventRouter.post(
  "/create",
  upload.fields([{ name: "industryEventImage", maxCount: 1 }]),
  createSpeecheceuIndustryEventSection
);

industryEventRouter.get("/all", getSpeecheceuIndustryEventSection);

industryEventRouter.put(
  "/update",
  upload.fields([{ name: "industryEventImage", maxCount: 1 }]),
  updateSpeecheceuIndustryEventSection
);

industryEventRouter.delete("/delete", deleteSpeecheceuIndustryEventSection);

export default industryEventRouter;
