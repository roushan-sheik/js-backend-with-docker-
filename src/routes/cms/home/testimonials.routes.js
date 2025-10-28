import express from "express";
import {
  createTestimonials,
  deleteTestimonials,
  getAlltimonials,
  updateTestimonials,
} from "../../../controllers/cms/home/testimonials.controller.js";

import upload from "../../../middlewares/multer.middleware.js";
const testimonialRouter = express.Router();

testimonialRouter.post(
  "/create",
  upload.single("clientAvatar"),
  createTestimonials
);
testimonialRouter.get("/all", getAlltimonials);
testimonialRouter.put(
  "/update/:id",
  upload.single("clientAvatar"),
  updateTestimonials
);

testimonialRouter.delete("/delete/:id", deleteTestimonials);

export default testimonialRouter;
