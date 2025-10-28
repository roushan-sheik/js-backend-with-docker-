import express from "express";

import upload from "../../../middlewares/multer.middleware.js";
import {
  createEducationPartner,
  createEducationPartnerSection,
  deleteEducationPartner,
  deleteEducationPartnerSection,
  getAllEducationPartnerData,
  getEducationPartner,
  getEducationPartnerSection,
  updateEducationPartner,
  updateEducationPartnerSection,
} from "../../../controllers/cms/education/educationPartner.controller.js";

const educationPartnerRouters = express.Router();

educationPartnerRouters.post("/create-section", createEducationPartnerSection);
educationPartnerRouters.get("/all-section", getEducationPartnerSection);
educationPartnerRouters.put(
  "/update-section/:id",
  updateEducationPartnerSection
);

educationPartnerRouters.delete(
  "/delete-section/:id",
  deleteEducationPartnerSection
);

educationPartnerRouters.post(
  "/create",
  upload.single("educationPartnerImage"),
  createEducationPartner
);
educationPartnerRouters.get("/all", getEducationPartner);
educationPartnerRouters.put(
  "/update/:id",
  upload.single("educationPartnerImage"),
  updateEducationPartner
);

educationPartnerRouters.delete("/delete/:id", deleteEducationPartner);
educationPartnerRouters.get("/all-data", getAllEducationPartnerData);

export default educationPartnerRouters;
