import express from "express";

import upload from "../../../middlewares/multer.middleware.js";
import {
  createPublication,
  deletePublication,
  getPublications,
  updatePublication,
} from "../../../controllers/cms/home/publication.controller.js";
const publicationRouters = express.Router();

publicationRouters.post(
  "/create",
  upload.single("publicationImage"),
  createPublication
);
publicationRouters.get("/all", getPublications);
publicationRouters.put(
  "/update/:id",
  upload.single("publicationImage"),
  updatePublication
);

publicationRouters.delete("/delete/:id", deletePublication);

export default publicationRouters;
