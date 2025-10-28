// routes/publicationSection.routes.js
import express from "express";
import {
  createPublicationSection,
  getAllPublicationSections,
  updatePublicationSection,
  deletePublicationSection,
  getAllPublicationData,
} from "../../../controllers/cms/home/publicationSection.controller.js";

const publicationRouter = express.Router();

publicationRouter.post("/create", createPublicationSection);
publicationRouter.get("/all", getAllPublicationSections);
publicationRouter.put("/update/:id", updatePublicationSection);
publicationRouter.delete("/delete/:id", deletePublicationSection);
publicationRouter.get("/all-data", getAllPublicationData);

export default publicationRouter;
