import express from "express";
import upload from "../../../middlewares/multer.middleware.js";
import {
  createMission,
  getMissions,
  getMissionById,
  updateMission,
  deleteMission,
} from "../../../controllers/cms/home/mission.controller.js";

const missionRouter = express.Router();

missionRouter.post("/create", upload.array("missionVideos", 5), createMission);
missionRouter.get("/all", getMissions);
missionRouter.get("/:id", getMissionById);
missionRouter.put(
  "/update/:id",
  upload.array("missionVideos", 5),
  updateMission
);
missionRouter.delete("/delete/:id", deleteMission);

export default missionRouter;
