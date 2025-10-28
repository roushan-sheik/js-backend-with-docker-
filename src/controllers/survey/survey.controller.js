import prisma from "../../db/db.config.js";
import catchAsync from "../../utils/catch.async.js";


export const createSurvey = catchAsync(async (req, res) => {
    const { courseId, recommendRate, presenterFeedback, courseFeedback } = req.body;

    const survey = await prisma.survey.create({
        data: {
            courseId,
            recommendRate,
            presenterFeedback,
            courseFeedback,
        },
    });

    res.status(201).json({ success: true, data: survey });
});

// 📖 Get Survey by Course ID
export const getSurveyByCourse = catchAsync(async (req, res) => {
    const { courseId } = req.params;

    const survey = await prisma.survey.findUnique({
        where: { courseId },
    });

    if (!survey)
        return res.status(404).json({ success: false, message: "Survey not found" });

    res.json({ success: true, data: survey });
});

// 🗑 Delete Survey
export const deleteSurvey = catchAsync(async (req, res) => {
    const { id } = req.params;

    await prisma.survey.delete({ where: { id } });
    res.json({ success: true, message: "Survey deleted successfully" });
});