import express from "express";
import {
  createSection,
  getSection,
  updateSection,
} from "../../../controllers/cms/home/weAreBestSection.controller.js";

const weAreBestSectionRouter = express.Router();

weAreBestSectionRouter.post("/create", createSection);
weAreBestSectionRouter.get("/all", getSection);
weAreBestSectionRouter.put("/update/:id", updateSection);

export default weAreBestSectionRouter;
