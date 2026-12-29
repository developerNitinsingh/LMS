import express, { Router } from "express";
import {
  createCourse,
  deleteCourse,
  enrollInCourse,
  getAllCourses,
  getCourseByUserId,
  getEnrolledUsers,
  updateCourse,
} from "../controllers/course.controller.js";
import {
  createLecture,
  getLectureById,
  getLectures,
} from "../controllers/lecture.controller.js";
import { authMiddleware } from "../middleware/auth.middleware.js";
import { upload } from "../middleware/multer.middleware.js";
import { isInstructor } from "../middleware/instructor.middleware.js";

const courseRouter = Router();

courseRouter.route("/").get(getAllCourses);
courseRouter.route("/get").get(authMiddleware, isInstructor, getCourseByUserId);
// lectures
courseRouter
  .route("/:courseId/lectures")
  .get(authMiddleware, getLectures)
  .post(authMiddleware, isInstructor, createLecture);
courseRouter
  .route("/:courseId/lectures/:lectureId")
  .get(authMiddleware, getLectureById);

courseRouter
  .route("/:courseId/enrolled-users")
  .get(authMiddleware, isInstructor, getEnrolledUsers);

courseRouter.route("/:courseId/enroll").post(authMiddleware, enrollInCourse);

courseRouter
  .route("/create")
  .post(
    authMiddleware,
    isInstructor,
    upload.fields([{ name: "imageUrl", maxCount: 1 }]),
    createCourse,
  );

courseRouter
  .route("/:courseId")
  .put(authMiddleware, isInstructor, updateCourse)
  .delete(authMiddleware, isInstructor, deleteCourse);

export default courseRouter;
