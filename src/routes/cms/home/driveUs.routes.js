import express from "express";

import upload from "../../../middlewares/multer.middleware.js";
import {
  createDriveUs,
  deleteDriveUs,
  getAllDriveUs,
  updateDriveUs,
} from "../../../controllers/cms/home/driveUs.controller.js";
const driveUsRouter = express.Router();

driveUsRouter.post("/create", upload.single("bgImg"), createDriveUs);
driveUsRouter.put("/update/:id", upload.single("bgImg"), updateDriveUs);
driveUsRouter.get("/all", getAllDriveUs);
driveUsRouter.delete("/delete/:id", deleteDriveUs);

export default driveUsRouter;
