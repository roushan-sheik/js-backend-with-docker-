import express from "express";
import upload from "../../../middlewares/multer.middleware.js";
import {
  createHelpSection,
  deleteHelpSection,
  deleteMessage,
  getAllMessages,
  getHelpSection,
  getMessageDetails,
  sendMessage,
  updateHelpSection,
} from "../../../controllers/cms/home/help.controller.js";

const helpRouter = express.Router();

helpRouter.post(
  "/create",
  upload.fields([
    { name: "icon1", maxCount: 1 },
    { name: "icon2", maxCount: 1 },
  ]),
  createHelpSection
);

helpRouter.get("/all", getHelpSection);
helpRouter.put(
  "/update/:id",
  upload.fields([
    { name: "icon1", maxCount: 1 },
    { name: "icon2", maxCount: 1 },
  ]),
  updateHelpSection
);
helpRouter.delete("/delete/:id", deleteHelpSection);

// Message Section Start

helpRouter.post("/send-message", sendMessage);

helpRouter.get("/all", getAllMessages);
helpRouter.get("/details/:id", getMessageDetails);

helpRouter.delete("/delete/:id", deleteMessage);

export default helpRouter;
