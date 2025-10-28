import express from "express";
import {
  createWithoutUs,
  deleteWithoutUs,
  getWithoutUs,
  updateWithoutUs,
} from "../../../controllers/cms/home/whyChooseUsWithoutUs.controller.js";

const whyChooseUsWithoutusRouter = express.Router();

whyChooseUsWithoutusRouter.post("/create", createWithoutUs);
whyChooseUsWithoutusRouter.get("/all", getWithoutUs);
whyChooseUsWithoutusRouter.put("/update/:id", updateWithoutUs);
whyChooseUsWithoutusRouter.delete("/delete/:id", deleteWithoutUs);

export default whyChooseUsWithoutusRouter;
