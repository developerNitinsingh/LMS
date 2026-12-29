import { User } from "../models/user.model.js";
import jwt from "jsonwebtoken";
// User registration
export const createUser = async (req, res) => {
    try {
        const { name, email, password, role = "student" } = req.body;
        if (!name || !email || !password) {
            return res
                .status(400)
                .json({ message: "Please provide all required fields" });
        }
        if (role !== "student" && role !== "mentor") {
            return res.status(400).json({ message: "Please select a valid role" });
        }
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res
                .status(400)
                .json({ message: "User with this email already exists" });
        }
        const newUser = await User.create({
            name,
            email,
            password,
            role,
        });
        return res
            .status(201)
            .json({ message: "User created successfully", user: newUser });
    }
    catch (error) {
        console.log(error);
        return res.status(500).json({ message: "User creation error", error });
    }
};
// Login user
export const login = async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res
                .status(400)
                .json({ message: "Please provide email and password" });
        }
        const user = await User.findOne({ email }).select("+password");
        if (!user) {
            return res
                .status(400)
                .json({ message: "User with this email does not exist" });
        }
        const isPasswordValid = await user.isPasswordCorrect(password);
        if (!isPasswordValid) {
            return res.status(400).json({ message: "Invalid password" });
        }
        const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: "1h" });
        res.cookie("token", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
        });
        return res.status(200).json({ message: "Login successful", user });
    }
    catch (error) {
        console.log(error);
        return res
            .status(500)
            .json({ message: "Login Failed ", err: error.message });
    }
};
// User logout
export const logout = async (req, res) => {
    try {
        const token = req.cookies?.token;
        if (!token) {
            return res.status(400).json({ message: "No token found, Login First" });
        }
        res.clearCookie("token", {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
        });
        return res.status(200).json({ message: "Logout successful" });
    }
    catch (error) {
        console.log(error);
        return res.status(500).json({ message: "Logout Failed", error });
    }
};
// User profile retrieval
export const me = async (req, res) => {
    try {
        const userId = req.user;
        if (!userId) {
            return res.status(401).json({ message: "Unauthorized" });
        }
        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }
        return res.status(200).json({ user });
    }
    catch (error) {
        console.log(error);
        return res.status(500).json({ message: "me route error", error });
    }
};
// User update
export const updateUser = async (req, res) => {
    try {
        const userId = req.user;
        if (!userId) {
            return res.status(401).json({ message: "Unauthorized" });
        }
        const { name, password } = req.body;
        const hasName = name !== undefined;
        const hasPassword = password !== undefined && password !== "";
        if (!hasName && !hasPassword) {
            return res.status(400).json({ message: "No profile changes provided" });
        }
        if (hasName && (typeof name !== "string" || !name.trim())) {
            return res.status(400).json({ message: "Name cannot be empty" });
        }
        if (hasPassword && (typeof password !== "string" || password.length < 8)) {
            return res
                .status(400)
                .json({ message: "Password must be at least 8 characters long" });
        }
        const updatedUser = await User.findById(userId);
        if (!updatedUser) {
            return res.status(404).json({ message: "User not found" });
        }
        if (typeof name === "string")
            updatedUser.name = name.trim();
        if (typeof password === "string" && password) {
            updatedUser.password = password;
        }
        await updatedUser.save();
        return res
            .status(200)
            .json({ message: "User updated successfully", user: updatedUser });
    }
    catch (error) {
        console.log(error);
        return res.status(500).json({ message: "Update user error", error });
    }
};
