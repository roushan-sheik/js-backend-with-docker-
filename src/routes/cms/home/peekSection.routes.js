import express from "express";
import {
  createPeekSection,
  getallPeekData,
  getTestimonialSection,
  updatePeekSection,
} from "../../../controllers/cms/home/peekSection.controller.js";

const peekSectionRouter = express.Router();

peekSectionRouter.post("/create", createPeekSection);
peekSectionRouter.get("/all", getTestimonialSection);
peekSectionRouter.put("/update/:id", updatePeekSection);
peekSectionRouter.get("/peek-data/all", getallPeekData);

export default peekSectionRouter;
