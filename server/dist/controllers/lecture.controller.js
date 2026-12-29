import { Types } from "mongoose";
import { Course } from "../models/course.model.js";
import { User } from "../models/user.model.js";
async function canAccessCourse(courseId, userId, createdBy) {
    if (createdBy.toString() === userId)
        return true;
    return Boolean(await User.exists({ _id: userId, courseEnrolledIn: courseId }));
}
export const createLecture = async (req, res) => {
    try {
        const { courseId } = req.params;
        const userId = req.user;
        const { title, description, videoUrl, thumbnailUrl } = req.body;
        if (!userId) {
            return res.status(401).json({ message: "Unauthorized" });
        }
        if (typeof courseId !== "string" || !Types.ObjectId.isValid(courseId)) {
            return res.status(400).json({ message: "Invalid course ID" });
        }
        if (typeof title !== "string" ||
            !title.trim() ||
            typeof videoUrl !== "string" ||
            !videoUrl.trim()) {
            return res
                .status(400)
                .json({ message: "A lecture title and video URL are required" });
        }
        const newLecture = {
            title: title.trim(),
            description: typeof description === "string" ? description.trim() : "",
            videoUrl: videoUrl.trim(),
            thumbnailUrl: typeof thumbnailUrl === "string" ? thumbnailUrl.trim() : "",
        };
        const course = await Course.findOneAndUpdate({ _id: courseId, createdBy: userId }, { $push: { lectures: newLecture } }, {
            new: true,
            runValidators: true,
            projection: { lectures: { $slice: -1 } }, // returns only the newly added lecture
        });
        if (!course) {
            // Optional: distinguish between 404 (not found) and 403 (not the owner)
            const exists = await Course.exists({ _id: courseId });
            if (!exists) {
                return res.status(404).json({ message: "Course not found" });
            }
            return res
                .status(403)
                .json({ message: "Only the course mentor can add lectures" });
        }
        const createdLecture = course.lectures[0];
        return res.status(201).json({
            message: "Lecture created successfully",
            lecture: createdLecture,
        });
    }
    catch (error) {
        console.error("Create lecture error:", error);
        return res.status(500).json({ message: "Create lecture error", error });
    }
};
export const getLectures = async (req, res) => {
    try {
        const { courseId } = req.params;
        const userId = req.user;
        if (!userId) {
            return res.status(401).json({ message: "Unauthorized" });
        }
        if (typeof courseId !== "string" || !Types.ObjectId.isValid(courseId)) {
            return res.status(400).json({ message: "Invalid course ID" });
        }
        const course = await Course.findById(courseId);
        if (!course) {
            return res.status(404).json({ message: "Course not found" });
        }
        if (!(await canAccessCourse(courseId, userId, course.createdBy))) {
            return res
                .status(403)
                .json({ message: "Enroll in the course to access its lectures" });
        }
        return res.status(200).json({ lectures: course.lectures });
    }
    catch (error) {
        console.error("Get lectures error:", error);
        return res.status(500).json({ message: "Get lectures error", error });
    }
};
export const getLectureById = async (req, res) => {
    try {
        const { courseId, lectureId } = req.params;
        const userId = req.user;
        if (!userId) {
            return res.status(401).json({ message: "Unauthorized" });
        }
        if (typeof courseId !== "string" ||
            typeof lectureId !== "string" ||
            !Types.ObjectId.isValid(courseId) ||
            !Types.ObjectId.isValid(lectureId)) {
            return res.status(400).json({ message: "Invalid course or lecture ID" });
        }
        const course = await Course.findById(courseId);
        if (!course) {
            return res.status(404).json({ message: "Course not found" });
        }
        if (!(await canAccessCourse(courseId, userId, course.createdBy))) {
            return res
                .status(403)
                .json({ message: "Enroll in the course to access its lectures" });
        }
        const lecture = course.lectures.id(lectureId);
        if (!lecture) {
            return res.status(404).json({ message: "Lecture not found" });
        }
        return res.status(200).json({ lecture });
    }
    catch (error) {
        console.error("Get lecture by ID error:", error);
        return res.status(500).json({ message: "Get lecture by ID error", error });
    }
};
