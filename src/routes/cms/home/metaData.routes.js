import express from "express";
import {
  createMetaData,
  deleteMetaData,
  getMetaData,
  updateMetaData,
} from "../../../controllers/cms/home/metaData.controller.js";

const metaDataRouter = express.Router();

metaDataRouter.post("/create", createMetaData);
metaDataRouter.get("/all", getMetaData);
metaDataRouter.put("/update/:id", updateMetaData);
metaDataRouter.delete("/delete/:id", deleteMetaData);

export default metaDataRouter;
