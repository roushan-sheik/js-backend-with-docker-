import express from "express";

import upload from "../../../middlewares/multer.middleware.js";
import {
  createEducationHeroSection,
  deleteHeroSection,
  getHeroSection,
  updateEducationHeroSection,
} from "../../../controllers/cms/education/education.hero.controller.js";

const educationHeroRouter = express.Router();

educationHeroRouter.post(
  "/create",
  upload.fields([
    { name: "educationBackgroundImage", maxCount: 1 },
    { name: "educationSocialLogo", maxCount: 1 },
  ]),
  createEducationHeroSection
);

educationHeroRouter.get("/all", getHeroSection);

educationHeroRouter.put(
  "/update/:id",
  upload.fields([
    { name: "educationBackgroundImage", maxCount: 1 },
    { name: "educationSocialLogo", maxCount: 1 },
  ]),
  updateEducationHeroSection
);
educationHeroRouter.delete("/delete/:id", deleteHeroSection);

export default educationHeroRouter;
