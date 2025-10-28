import express from "express";
import {
  createDisclaimer,
  deleteDisclaimerSection,
  getAllDisclaimerSections,
  updateDisclaimerSection,
} from "../../../controllers/cms/disclaimer/disclaimer.controller.js";

const disclaimerRouter = express.Router();

// FAQ Section routes
disclaimerRouter.post("/section/create", createDisclaimer);
disclaimerRouter.get("/section/all", getAllDisclaimerSections);
disclaimerRouter.put("/section/update", updateDisclaimerSection);
disclaimerRouter.delete("/section/delete", deleteDisclaimerSection);

export default disclaimerRouter;
