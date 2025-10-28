import express from "express";
import {
  createCopyRights,
  deleteCopyRights,
  getCopyRights,
  getFooterBottom,
  updateCopyRights,
} from "../../../controllers/cms/footer/social.controller.js";

const footerCopyRightsRouters = express.Router();

footerCopyRightsRouters.post("/create", createCopyRights);
footerCopyRightsRouters.get("/all", getCopyRights);
footerCopyRightsRouters.put("/update/:id", updateCopyRights);

footerCopyRightsRouters.delete("/delete/:id", deleteCopyRights);
footerCopyRightsRouters.get("/footer-bottom/all", getFooterBottom);

export default footerCopyRightsRouters;
