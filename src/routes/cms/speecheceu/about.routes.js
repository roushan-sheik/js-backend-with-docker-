import express from "express";
import {
  createSpeecheceuAboutSection,
  deleteSpeecheceuAboutSection,
  getSpeecheceuAboutSection,
  updateSpeecheceuAboutSection,
} from "../../../controllers/cms/speecheceu/about.controller.js";

const aboutRouter = express.Router();

aboutRouter.post("/create", createSpeecheceuAboutSection);
aboutRouter.put("/update", getSpeecheceuAboutSection);
aboutRouter.get("/all", updateSpeecheceuAboutSection);
aboutRouter.delete("/delete", deleteSpeecheceuAboutSection);

export default aboutRouter;
