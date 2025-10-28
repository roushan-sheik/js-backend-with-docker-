import express from "express";
import {
  createSpeecheceuPressSection,
  deleteSpeecheceuPressSection,
  getSpeecheceuPressSection,
  updateSpeecheceuPressSection,
} from "../../../controllers/cms/speecheceu/press.controller.js";

const pressRouter = express.Router();

pressRouter.post("/create", createSpeecheceuPressSection);
pressRouter.put("/update/:id", updateSpeecheceuPressSection);

pressRouter.get("/all", getSpeecheceuPressSection);
pressRouter.delete("/delete/:id", deleteSpeecheceuPressSection);

export default pressRouter;
