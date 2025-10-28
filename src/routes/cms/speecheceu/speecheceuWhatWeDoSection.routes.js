import express from "express";

import {
  createSpeecheceuWhatWeDoSection,
  getSpeecheceuWhatWeDoSection,
  updateSpeecheceuWhatWeDoSection,
} from "../../../controllers/cms/speecheceu/speecheceu.whatwedo.controller.js";

const speecheceuWhatWeDoSectionRouter = express.Router();

speecheceuWhatWeDoSectionRouter.post(
  "/create",
  createSpeecheceuWhatWeDoSection
);
speecheceuWhatWeDoSectionRouter.put("/update", updateSpeecheceuWhatWeDoSection);

speecheceuWhatWeDoSectionRouter.get("/all", getSpeecheceuWhatWeDoSection);

export default speecheceuWhatWeDoSectionRouter;
