import express from "express";
import {
  createSpeecheceuMagnoliaSection,
  deleteSpeecheceuMagnoliaSection,
  getSpeecheceuMagnoliaSection,
  updateSpeecheceuMagnoliaSection,
} from "../../../controllers/cms/speecheceu/magnolia.controller.js";

const magnoliaRouter = express.Router();

magnoliaRouter.post("/create", createSpeecheceuMagnoliaSection);
magnoliaRouter.put("/update", updateSpeecheceuMagnoliaSection);
magnoliaRouter.get("/all", getSpeecheceuMagnoliaSection);
magnoliaRouter.delete("/delete", deleteSpeecheceuMagnoliaSection);

export default magnoliaRouter;
