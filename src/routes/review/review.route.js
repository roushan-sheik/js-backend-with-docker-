import { Router } from "express";
import { createReview, deleteReview, getCourseReviews, updateReview } from "../../controllers/review/review.controller.js";

const reviewRouter = Router();

reviewRouter.post('/', createReview);
reviewRouter.put('/:reviewId', updateReview);
reviewRouter.get('/course/reviews/:courseId', getCourseReviews);
reviewRouter.delete('/delete', deleteReview);
// reviewRouter.get('/', getAllReviews);
// reviewRouter.get('/:reviewId', getReviewById);

export default reviewRouter;