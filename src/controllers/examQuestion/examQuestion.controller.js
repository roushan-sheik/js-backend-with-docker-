import prisma from "../../db/db.config.js";
import ApiError from "../../utils/api.error.js";
import catchAsync from "../../utils/catch.async.js";


export const createExamQuestion = catchAsync(async (req, res) => {
    const { courseId, question, options, correctAns } = req.body;

    const course = await prisma.course.findUnique({ where: { id: courseId } });
    if (!course) {
        return res.json({
            success: true,
            message: "No exam questions found for this course",
            data: [],
        });
    }

    const response = await prisma.examQuestion.create({ data: { courseId, question, options, correctAns } });

    res.status(201).json({
        success: true,
        message: "Exam question created successfully",
        data: response,
    });
});

export const getExamQuestions = catchAsync(async (req, res) => {
    const { courseId } = req.params;

    const response = await prisma.examQuestion.findMany({ where: { courseId }, orderBy: { createdAt: "desc" } });
    if (!response.length) {
        return res.json({
            success: true,
            message: "No exam questions found for this course",
            data: [],
        });
    }

    res.json({
        success: true,
        message: "Exam questions fetched successfully",
        data: response,
    });
});

export const deleteExamQuestion = catchAsync(async (req, res) => {
    const { id } = req.params;

    const question = await prisma.examQuestion.findUnique({ where: { id } });
    if (!question) throw new ApiError(400, "Exam question not found!");

    await prisma.examQuestion.delete({ where: { id } });

    res.json({
        success: true,
        message: "Exam question deleted successfully",
        data: null,
    });
});

export const submitExam = catchAsync(async (req, res) => {
    const { courseId, answers } = req.body;
    const questions = await prisma.examQuestion.findMany({ where: { courseId }, });

    let correctCount = 0;
    questions.forEach((q) => {
        const userAnswer = answers.find(a => a.questionId === q.id);
        if (userAnswer && userAnswer.selected === q.correctAns) correctCount++;
    });

    res.json({
        success: true,
        message: "Exam results calculated successfully",
        data: {
            totalQuestions: questions.length,
            correctAnswers: correctCount,
            score: ((correctCount / questions.length) * 100).toFixed(2),
        }
    });
});