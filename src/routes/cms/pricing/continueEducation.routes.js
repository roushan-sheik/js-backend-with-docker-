import express from "express";
import {
  createContinueEducation,
  deleteContinueEducation,
  getAllContinueEducation,
  updateContinueEducation,
} from "../../../controllers/cms/pricing/continueEduation.controller.js";

const continueEducationRouter = express.Router();

continueEducationRouter.post("/create", createContinueEducation);
continueEducationRouter.put("/update/:id", updateContinueEducation);
continueEducationRouter.get("/all", getAllContinueEducation);
continueEducationRouter.delete("/delete/:id", deleteContinueEducation);

export default continueEducationRouter;
