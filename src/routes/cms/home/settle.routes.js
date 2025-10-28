import express from "express";

import upload from "../../../middlewares/multer.middleware.js";
import {
  createSettle,
  deleteSettle,
  getAllSettles,
  updateSettle,
} from "../../../controllers/cms/home/settle.controller.js";
const settleRouter = express.Router();

settleRouter.post("/create", upload.single("settleImage"), createSettle);
settleRouter.get("/all", getAllSettles);
settleRouter.put("/update/:id", upload.single("settleImage"), updateSettle);

settleRouter.delete("/delete/:id", deleteSettle);

export default settleRouter;
