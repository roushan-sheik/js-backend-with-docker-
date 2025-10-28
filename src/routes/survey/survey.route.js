import { Router } from "express";
import { createSurvey, deleteSurvey, getSurveyByCourse } from "../../controllers/survey/survey.controller.js";

const surveyRouter = Router();

surveyRouter.post("/", createSurvey);
surveyRouter.get("/:courseId", getSurveyByCourse);
surveyRouter.delete("/:id", deleteSurvey);

export default surveyRouter;
