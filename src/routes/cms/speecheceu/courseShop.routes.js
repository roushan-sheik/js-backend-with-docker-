import express from "express";
import {
  createSpeecheceuCorseShopSection,
  deleteSpeecheceuCorseShopSection,
  getSpeecheceuCorseShopSection,
  updateSpeecheceuCorseShopSection,
} from "../../../controllers/cms/speecheceu/courseShop.controller.js";

const courseShopRouter = express.Router();

courseShopRouter.post("/create", createSpeecheceuCorseShopSection);
courseShopRouter.put("/update", getSpeecheceuCorseShopSection);
courseShopRouter.get("/all", updateSpeecheceuCorseShopSection);
courseShopRouter.delete("/delete", deleteSpeecheceuCorseShopSection);

export default courseShopRouter;
