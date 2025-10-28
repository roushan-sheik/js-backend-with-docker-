import express from "express";
import {
  createWithUs,
  deleteWithUs,
  getWithUs,
  updateWithUs,
} from "../../../controllers/cms/home/whyChooseUsWithUs.controller.js";

const whyChooseUsWithusRouter = express.Router();

whyChooseUsWithusRouter.post("/create", createWithUs);
whyChooseUsWithusRouter.get("/all", getWithUs);
whyChooseUsWithusRouter.put("/update/:id", updateWithUs);
whyChooseUsWithusRouter.delete("/delete/:id", deleteWithUs);

export default whyChooseUsWithusRouter;
