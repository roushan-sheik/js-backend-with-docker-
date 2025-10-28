import { Router } from "express";
import upload from "../../middlewares/multer.middleware.js";
import { createCategory, createCourse, deleteCourse, getAllCategory, getCourseById, getCourses, updateCourse } from "../../controllers/course/course.controller.js";

const courseRouter = Router();

courseRouter.post("/create/category", createCategory);
courseRouter.get("/get-all/category", getAllCategory);
courseRouter.put("/update/category/:categoryId", getAllCategory);

courseRouter.post("/create", upload.fields([{ name: "thumbnail", maxCount: 1 }, { name: "video", maxCount: 1 }]), createCourse);
courseRouter.put("/update/:id", upload.fields([{ name: "thumbnail", maxCount: 1 }, { name: "video", maxCount: 1 }]), updateCourse);
courseRouter.delete("/delete/:id", deleteCourse);
courseRouter.get("/get-single/:id", getCourseById);
courseRouter.get("/get-all", getCourses);

export default courseRouter;