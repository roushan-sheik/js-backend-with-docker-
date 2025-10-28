import express from "express";
import upload from "../../../middlewares/multer.middleware.js";
import {
  createStory,
  getAllStories,
  updateStory,
} from "../../../controllers/cms/speecheceu/stories.controller.js";

const storiesRouter = express.Router();

storiesRouter.post(
  "/create",
  upload.fields([{ name: "storyImages", maxCount: 5 }]),
  createStory
);

storiesRouter.put(
  "/update",
  upload.fields([{ name: "storyImages", maxCount: 5 }]),
  updateStory
);

storiesRouter.get("/all", getAllStories);

export default storiesRouter;
