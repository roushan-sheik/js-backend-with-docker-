import { Router } from "express";
import { createExamQuestion, deleteExamQuestion, getExamQuestions, submitExam } from "../../controllers/examQuestion/examQuestion.controller.js";

const examQuestionRouter = Router();

examQuestionRouter.post("/", createExamQuestion);
examQuestionRouter.get("/:courseId", getExamQuestions);
examQuestionRouter.delete("/:id", deleteExamQuestion);
examQuestionRouter.post("/submit", submitExam);

export default examQuestionRouter;