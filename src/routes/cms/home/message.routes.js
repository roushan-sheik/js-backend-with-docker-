import express from "express";
import {
  deleteMessage,
  getAllMessages,
  getMessageDetails,
  sendMessage,
} from "../../../controllers/cms/home/help.controller.js";

const messageRouter = express.Router();

messageRouter.post("/send-message", sendMessage);

messageRouter.get("/all", getAllMessages);
messageRouter.get("/details/:id", getMessageDetails);

messageRouter.delete("/delete/:id", deleteMessage);

export default messageRouter;
