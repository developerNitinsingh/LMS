import mongoose, { model, Schema, Types } from "mongoose";

export interface ILecture {
  thumbnailUrl: string;
  title: string;
  description: string;
  videoUrl: string;
}

interface ICourse {
  createdBy: mongoose.Types.ObjectId;
  title: string;
  description: string;
  instructor: string;
  duration: number;
  price: number;
  category: string;
  imageUrl: string;
  lectures: Types.DocumentArray<ILecture>;
}

const lectureSchema = new Schema<ILecture>(
  {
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
  },
  { timestamps: true },
);

const courseSchema = new Schema<ICourse>(
  {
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
  },
  { timestamps: true },
);

export const Course = model<ICourse>("Course", courseSchema);
