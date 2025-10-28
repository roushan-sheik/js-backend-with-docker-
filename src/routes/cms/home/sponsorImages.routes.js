import express from "express";
import upload from "../../../middlewares/multer.middleware.js";
import {
  createSponsorSection,
  deleteSponsorSection,
  getAllSponsorSection,
  updateSponsorSection,
} from "../../../controllers/cms/home/sponsorImage.controller.js";

const sponsorSectionRouter = express.Router();

sponsorSectionRouter.post(
  "/create",
  upload.array("sponsorImages", 20),
  createSponsorSection
);

sponsorSectionRouter.put(
  "/update/:id",
  upload.array("sponsorImages", 20),
  updateSponsorSection
);
sponsorSectionRouter.get("/all", getAllSponsorSection);
sponsorSectionRouter.delete("/delete/:id", deleteSponsorSection);
export default sponsorSectionRouter;
