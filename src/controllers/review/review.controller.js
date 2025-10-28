/* eslint-disable no-undef */
/* eslint-disable no-console */
/**
 * Top rated courses (highest rating)
 * @param {number} limit - Number of courses
 * @returns {Promise<Array>} - Top rated courses
 */
/**
 * সব reviews নিয়ে আসা (pagination এবং filtering সহ)
 * @param {object} query - { page, limit, rating, courseId, sortBy, sortOrder }
 * @returns {Promise<object>} - { reviews, pagination }
 */
/**
 * নতুন review তৈরি করা
 * @param {object} data - { courseId, message, rating }
 * @returns {Promise<object>} - Created review
 */
/**
 * একটা specific review নিয়ে আসা
 * @param {string} reviewId - Review ID
 * @returns {Promise<object>} - Review
 */
/**
 * Review update করা
 * @param {string} reviewId - Review ID
 * @param {object} data - { message?, rating? }
 * @returns {Promise<object>} - Updated review
 */
/**
 * Course এর review নিয়ে আসা
 * @param {string} courseId - Course ID
 * @returns {Promise<object>} - Review or null
 */
/**
 * Review delete করা
 * @param {string} reviewId - Review ID
 * @returns {Promise<object>} - Deleted review
 */
/**
 * Rating statistics নিয়ে আসা
 * @returns {Promise<object>} - Statistics
 */

import prisma from "../../db/db.config.js";
import catchAsync from "../../utils/catch.async.js";


export const createReview = catchAsync(async (req, res) => {
    const { userId, courseId, message, rating } = req.body;
    if (!userId || !courseId) throw new Error("userId and courseId are required.");

    const course = await prisma.course.findUnique({ where: { id: courseId }, });
    if (!course) throw new Error("Course not found");

    const existingReview = await prisma.review.findFirst({ where: { courseId, reviewerId: userId } });
    if (existingReview) throw new Error("You have already reviewed this course. Please update instead.");

    const response = await prisma.review.create({
        data: {
            courseId,
            reviewerId: userId,
            review: message,
            rating: Number(rating),
        },
        include: {
            course: {
                select: {
                    id: true,
                    title: true,
                    slug: true,
                    image: true,
                },
            },
        },
    });

    res.status(201).json({
        success: true,
        message: "Review created successfully",
        data: response,
    });
});

export const updateReview = catchAsync(async (req, res) => {
    const { reviewId } = req.params;
    const { userId, message, rating } = req.body;
    if (!reviewId || !userId) throw new Error("reviewId and userId are required.");

    const existingReview = await prisma.review.findUnique({ where: { id: reviewId } });
    if (!existingReview) throw new Error("Review not found!");
    if (existingReview.reviewerId !== userId) throw new Error("You are not authorized to update this review!");

    const response = await prisma.review.update({
        where: { id: reviewId },
        data: { review: message ?? existingReview.review, rating: rating !== undefined ? parseInt(rating, 10) : existingReview.rating },
    });

    res.status(200).json({
        success: true,
        message: "Review updated successfully!",
        data: response,
    });
});

export const deleteReview = catchAsync(async (req, res) => {
    const { userId, reviewId } = req.body;

    const existingReview = await prisma.review.findUnique({ where: { id: reviewId } });
    if (!existingReview) throw new Error("Review not found!");
    if (existingReview.reviewerId !== userId) throw new Error("You are not authorized to delete this review!");

    await prisma.review.delete({ where: { id: reviewId } });

    res.status(200).json({
        success: true,
        message: "Review deleted successfully!",
    });
});

export const getCourseReviews = catchAsync(async (req, res) => {
    const { courseId } = req.params;

    const reviews = await prisma.review.findMany({
        where: { courseId },
        include: {
            reviewer: {
                select: {
                    id: true,
                    userName: true,
                    email: true,
                    profile: {
                        select: {
                            avatar: true,
                        },
                    },
                },
            },

        },
        orderBy: { createdAt: "desc" },
    });

    res.status(200).json({
        success: true,
        message: "Course reviews fetched successfully!",
        data: reviews,
    });
});