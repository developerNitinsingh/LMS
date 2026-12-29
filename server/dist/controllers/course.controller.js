import { Types } from "mongoose";
import { Course } from "../models/course.model.js";
import { User } from "../models/user.model.js";
import { uploadOnCloudinary } from "../utils/cloudinary.js";
export const getAllCourses = async (req, res) => {
    try {
        const courses = await Course.find().select("-lectures.videoUrl");
        if (!courses || courses.length === 0) {
            return res.status(404).json({ message: "No courses found" });
        }
        return res.status(200).json({ courses });
    }
    catch (error) {
        console.log(error);
        return res.status(500).json({ message: "Error fetching courses", error });
    }
};
export const getCourseByUserId = async (req, res) => {
    try {
        const userId = req.user;
        if (!userId) {
            return res.status(401).json({ message: "Unauthorized" });
        }
        const courses = await Course.find({ createdBy: userId });
        if (!courses || courses.length === 0) {
            return res
                .status(404)
                .json({ message: "No courses found for this user" });
        }
        return res.status(200).json({ courses });
    }
    catch (error) {
        console.log(error);
        return res.status(500).json({ message: "Error fetching courses", error });
    }
};
// by copilot
export const getEnrolledUsers = async (req, res) => {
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
        if (course.createdBy.toString() !== userId) {
            return res.status(403).json({ message: "Forbidden" });
        }
        const users = await User.find({ courseEnrolledIn: courseId }).select("name email age");
        return res.status(200).json({ users });
    }
    catch (error) {
        console.log(error);
        return res
            .status(500)
            .json({ message: "Error fetching enrolled users", error });
    }
};
export const enrollInCourse = async (req, res) => {
    try {
        const { courseId } = req.params;
        const userId = req.user;
        if (!userId) {
            return res.status(401).json({ message: "Unauthorized" });
        }
        if (typeof courseId !== "string" || !Types.ObjectId.isValid(courseId)) {
            return res.status(400).json({ message: "Invalid course ID" });
        }
        const courseExists = await Course.exists({ _id: courseId });
        if (!courseExists) {
            return res.status(404).json({ message: "Course not found" });
        }
        const user = await User.findByIdAndUpdate(userId, { $addToSet: { courseEnrolledIn: courseId } }, { new: true });
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }
        return res.status(200).json({
            message: "Enrolled in course",
            courseId,
        });
    }
    catch (error) {
        console.log(error);
        return res
            .status(500)
            .json({ message: "Error enrolling in course", error });
    }
};
export const createCourse = async (req, res) => {
    try {
        const { title, description } = req.body;
        const userId = req.user;
        if (!userId) {
            return res.status(401).json({ message: "Unauthorized" });
        }
        const imageFile = !Array.isArray(req.files)
            ? req.files?.imageUrl?.[0].path
            : undefined;
        console.log(imageFile);
        const thumbnailUrl = imageFile ? await uploadOnCloudinary(imageFile) : null;
        const newCourse = await Course.create({
            title,
            description,
            createdBy: userId,
            imageUrl: thumbnailUrl?.url || "",
        });
        return res
            .status(201)
            .json({ message: "Course created", course: newCourse });
    }
    catch (error) {
        console.log(error);
        return res.status(500).json({ message: "Error creating course", error });
    }
};
export const deleteCourse = async (req, res) => {
    try {
        const courseId = req.params.courseId;
        const userId = req.user;
        if (!userId) {
            return res.status(401).json({ message: "Unauthorized" });
        }
        const course = await Course.findById(courseId);
        if (!course) {
            return res.status(404).json({ message: "Course not found" });
        }
        if (course.createdBy.toString() !== userId) {
            return res.status(403).json({ message: "Forbidden" });
        }
        await Course.findByIdAndDelete(courseId);
        return res.status(200).json({ message: "Course deleted" });
    }
    catch (error) {
        console.log(error);
        return res.status(500).json({ message: "Error deleting course", error });
    }
};
export const updateCourse = async (req, res) => {
    try {
        const courseId = req.params.courseId;
        const userId = req.user;
        if (!userId) {
            return res.status(401).json({ message: "Unauthorized" });
        }
        const course = await Course.findById(courseId);
        if (!course) {
            return res.status(404).json({ message: "Course not found" });
        }
        if (course.createdBy.toString() !== userId) {
            return res.status(403).json({ message: "Forbidden" });
        }
        const { title, description, instructor, duration, price, category, imageUrl, } = req.body;
        if (title !== undefined)
            course.title = title;
        if (description !== undefined)
            course.description = description;
        if (instructor !== undefined)
            course.instructor = instructor;
        if (duration !== undefined)
            course.duration = duration;
        if (price !== undefined)
            course.price = price;
        if (category !== undefined)
            course.category = category;
        if (imageUrl !== undefined)
            course.imageUrl = imageUrl;
        await course.save();
        return res.status(200).json({ message: "Course updated", course });
    }
    catch (error) {
        console.log(error);
        return res.status(500).json({ message: "Error updating course", error });
    }
};
