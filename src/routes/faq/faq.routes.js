import express from "express";
import {
  createFaqSection,
  deleteFaqSection,
  getAllFAQData,
  getAllFaqSections,
  getFaqSectionById,
  updateFaqSection,
} from "../../controllers/faq/faqSection.controller.js";
import {
  createFaq,
  deleteFaq,
  getAllFaqs,
  getFaqById,
  updateFaq,
} from "../../controllers/faq/faq.controller.js";

const faqRouter = express.Router();

// FAQ Section routes
faqRouter.post("/section/create", createFaqSection);
faqRouter.get("/section/all", getAllFaqSections);
faqRouter.put("/section/update", updateFaqSection);
faqRouter.delete("/section/delete", deleteFaqSection);
faqRouter.get("/section/all-data", getAllFAQData);

// FAQ routes
faqRouter.post("/create", createFaq);
faqRouter.get("/all", getAllFaqs);
faqRouter.get("/:id", getFaqById);
faqRouter.put("/update/:id", updateFaq);
faqRouter.delete("/delete/:id", deleteFaq);

export default faqRouter;
