import express from "express";
import {
  createPostContinueEducation,
  deletePostContinueEducation,
  getAllPostContinueEducation,
} from "../../../controllers/cms/pricing/postContinueEducation.controller.js";

const postContinueEducationRouter = express.Router();

postContinueEducationRouter.post("/create", createPostContinueEducation);
postContinueEducationRouter.get("/all", getAllPostContinueEducation);
postContinueEducationRouter.delete("/delete/:id", deletePostContinueEducation);

export default postContinueEducationRouter;
