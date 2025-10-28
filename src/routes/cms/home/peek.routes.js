import express from "express";

import upload from "../../../middlewares/multer.middleware.js";
import {
  createPeek,
  deletePeek,
  getAllPeek,
  updatePeek,
} from "../../../controllers/cms/home/peek.controller.js";
const peekRouter = express.Router();

peekRouter.post("/create", upload.single("peekIcon"), createPeek);
peekRouter.get("/all", getAllPeek);
peekRouter.put("/update/:id", upload.single("peekIcon"), updatePeek);

peekRouter.delete("/delete/:id", deletePeek);

export default peekRouter;
