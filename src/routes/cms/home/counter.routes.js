import express from "express";
import {
  createCounter,
  deleteCounter,
  getCountData,
  updateCounter,
} from "../../../controllers/cms/home/counter.controller.js";

const countRouter = express.Router();

countRouter.post("/create", createCounter);
countRouter.get("/all", getCountData);
countRouter.put("/update/:id", updateCounter);
countRouter.delete("/delete/:id", deleteCounter);

export default countRouter;
