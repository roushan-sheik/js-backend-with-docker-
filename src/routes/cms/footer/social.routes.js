import express from "express";

import upload from "../../../middlewares/multer.middleware.js";
import {
  createSocial,
  deleteSocial,
  getSocials,
  updateSocial,
} from "../../../controllers/cms/footer/social.controller.js";

const footerSocialRouters = express.Router();

footerSocialRouters.post("/create", upload.single("socialIcon"), createSocial);
footerSocialRouters.get("/all", getSocials);
footerSocialRouters.put(
  "/update/:id",
  upload.single("socialIcon"),
  updateSocial
);

footerSocialRouters.delete("/delete/:id", deleteSocial);

export default footerSocialRouters;
