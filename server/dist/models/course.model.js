import mongoose, { model, Schema } from "mongoose";
const lectureSchema = new Schema({
    thumbnailUrl: {
        type: String,
    },
    title: {
        type: String,
    },
    description: {
        type: String,
    },
    videoUrl: {
        type: String,
    },
}, { timestamps: true });
const courseSchema = new Schema({
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },
    title: {
        type: String,
        required: true,
    },
    description: {
        type: String,
    },
    instructor: {
        type: String,
    },
    duration: {
        type: Number,
    },
    price: {
        type: Number,
    },
    category: {
        type: String,
    },
    imageUrl: {
        type: String,
    },
    lectures: [lectureSchema],
}, { timestamps: true });
export const Course = model("Course", courseSchema);
