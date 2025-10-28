import express from "express";
import upload from "../../../middlewares/multer.middleware.js";
import {
  createWhatWeDo,
  deleteWhatWeDo,
  getAllDataWhatWeDo,
  getWhatWeDo,
  updateWhatWeDo,
} from "../../../controllers/cms/speecheceu/whatWeDo.controller.js";

const whatWeDoRouter = express.Router();

whatWeDoRouter.post(
  "/create",
  upload.fields([{ name: "whatWeDoImage", maxCount: 1 }, ,]),
  createWhatWeDo
);

whatWeDoRouter.put(
  "/update/:id",
  upload.fields([{ name: "whatWeDoImage", maxCount: 1 }]),
  updateWhatWeDo
);

whatWeDoRouter.get("/all", getWhatWeDo);
whatWeDoRouter.delete("/delete/:id", deleteWhatWeDo);
whatWeDoRouter.get("/all-data", getAllDataWhatWeDo);

export default whatWeDoRouter;
