import express from "express";
import {
  createSolution,
  deleteSolution,
  getSolution,
  updateSolution,
} from "../../../controllers/cms/home/weAreBestSolution.controller.js";

const weAreBestSolutionRouter = express.Router();

weAreBestSolutionRouter.post("/create", createSolution);
weAreBestSolutionRouter.get("/all", getSolution);
weAreBestSolutionRouter.put("/update/:id", updateSolution);
weAreBestSolutionRouter.delete("/delete/:id", deleteSolution);

export default weAreBestSolutionRouter;
