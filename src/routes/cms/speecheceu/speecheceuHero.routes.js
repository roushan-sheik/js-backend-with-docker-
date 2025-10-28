import express from "express";

import upload from "../../../middlewares/multer.middleware.js";
import {
  createSpeecheceuHeroSection,
  getSpeecheceuHeroSection,
  updateSpeecheceuHeroSection,
} from "../../../controllers/cms/speecheceu/speecheceu.hero.controller.js";

const speecheceuHeroRouter = express.Router();

speecheceuHeroRouter.post(
  "/create",
  upload.fields([{ name: "speecheceuImage", maxCount: 1 }]),
  createSpeecheceuHeroSection
);
speecheceuHeroRouter.put(
  "/update",
  upload.fields([{ name: "speecheceuImage", maxCount: 1 }]),
  updateSpeecheceuHeroSection
);
speecheceuHeroRouter.get("/all", getSpeecheceuHeroSection);

export default speecheceuHeroRouter;
