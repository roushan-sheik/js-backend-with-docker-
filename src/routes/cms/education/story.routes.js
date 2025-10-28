import express from "express";

import upload from "../../../middlewares/multer.middleware.js";
import {
  createStory,
  deleteStory,
  getStorys,
  updateStory,
} from "../../../controllers/cms/education/story.controller.js";

const storyRouters = express.Router();

storyRouters.post("/create", upload.single("storyImage"), createStory);
storyRouters.get("/all", getStorys);
storyRouters.put("/update/:id", upload.single("storyImage"), updateStory);

storyRouters.delete("/delete/:id", deleteStory);

export default storyRouters;
