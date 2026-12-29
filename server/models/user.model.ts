import { model, Schema, type Model } from "mongoose";
import bcrypt from "bcrypt";

enum Role {
  ADMIN = "admin",
  MENTOR = "mentor",
  STUDENT = "student",
  LEGACY_USER = "user",
}

interface IUser {
  name: string;
  email: string;
  password: string;
  age: number;
  courseEnrolledIn: string[];
  role: Role;
}

interface IUserMethods {
  isPasswordCorrect(password: string): Promise<boolean>;
}

type UserModel = Model<IUser, {}, IUserMethods>;

const userSchema = new Schema<IUser, UserModel, IUserMethods>(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
    },
    email: {
      type: String,
      required: [true, "Email is required"],
    },
    password: {
      type: String,
      required: true,
      minlength: [8, "Password must be at least 8 characters long"],
      select: false,
    },
    age: {
      type: Number,
    },
    courseEnrolledIn: [
      {
        type: String,
      },
    ],
    role: {
      type: String,
      enum: Object.values(Role),
      default: Role.STUDENT,
    },
  },
  {
    timestamps: true,
  },
);

userSchema.pre("save", async function () {
  if (!this.isModified("password")) return;

  this.password = await bcrypt.hash(this.password, 10);
});

userSchema.methods.isPasswordCorrect = async function (password: string) {
  return await bcrypt.compare(password, this.password);
};

export const User = model<IUser, UserModel>("User", userSchema);
