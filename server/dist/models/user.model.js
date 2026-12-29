import { model, Schema } from "mongoose";
import bcrypt from "bcrypt";
var Role;
(function (Role) {
    Role["ADMIN"] = "admin";
    Role["MENTOR"] = "mentor";
    Role["STUDENT"] = "student";
    Role["LEGACY_USER"] = "user";
})(Role || (Role = {}));
const userSchema = new Schema({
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
}, {
    timestamps: true,
});
userSchema.pre("save", async function () {
    if (!this.isModified("password"))
        return;
    this.password = await bcrypt.hash(this.password, 10);
});
userSchema.methods.isPasswordCorrect = async function (password) {
    return await bcrypt.compare(password, this.password);
};
export const User = model("User", userSchema);
