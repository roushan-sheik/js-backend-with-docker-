import express from "express";

import {
  createHeroSection,
  deleteHeroSection,
  getHeroSection,
  updateHeroSection,
} from "../../../controllers/cms/home/hero.controller.js";
import upload from "../../../middlewares/multer.middleware.js";

const heroRouter = express.Router();

heroRouter.post(
  "/create",
  upload.fields([
    { name: "heroBackground", maxCount: 1 },
    { name: "socialLogo", maxCount: 1 },
  ]),
  createHeroSection
);

heroRouter.get("/all", getHeroSection);
heroRouter.put(
  "/update/:id",
  upload.fields([
    { name: "heroBackground", maxCount: 1 },
    { name: "socialLogo", maxCount: 1 },
  ]),
  updateHeroSection
);

heroRouter.delete("/delete/:id", deleteHeroSection);

export default heroRouter;
