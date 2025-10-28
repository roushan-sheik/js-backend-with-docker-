import express from "express";
import {
  createTestimonialSection,
  getTestimonialSection,
  getTestimonialSectionAllDAta,
  updateTestimonialSection,
} from "../../../controllers/cms/home/testimonialSection.controller.js";

const testimonialsRouoter = express.Router();

testimonialsRouoter.post("/create", createTestimonialSection);
testimonialsRouoter.get("/all", getTestimonialSection);
testimonialsRouoter.put("/update/:id", updateTestimonialSection);
testimonialsRouoter.get("/all-data", getTestimonialSectionAllDAta);

export default testimonialsRouoter;
