import express from "express";

import {
  createProblem,
  deleteProblem,
  getProblems,
  updateProblem,
} from "../../../controllers/cms/home/weAreBestProblem.controller.js";

const weAreBestProblemRouter = express.Router();

weAreBestProblemRouter.post("/create", createProblem);
weAreBestProblemRouter.get("/all", getProblems);
weAreBestProblemRouter.put("/update/:id", updateProblem);
weAreBestProblemRouter.delete("/delete/:id", deleteProblem);

export default weAreBestProblemRouter;
