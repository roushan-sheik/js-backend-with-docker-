import express from "express";
import {
  createWhyChooseUsSection,
  getWhyChooseUsSection,
  updateWhyChooseUsSection,
  getWhyChooseUsSectionData,
} from "../../../controllers/cms/home/whyChooseUsSection.controller.js";

const whyChooseUsSectionRouter = express.Router();

whyChooseUsSectionRouter.post("/create", createWhyChooseUsSection);
whyChooseUsSectionRouter.get("/all", getWhyChooseUsSection);
whyChooseUsSectionRouter.put("/update/:id", updateWhyChooseUsSection);
whyChooseUsSectionRouter.get("/all-data", getWhyChooseUsSectionData);

export default whyChooseUsSectionRouter;
