import { User } from "../models/user.model.js";
export const isAdmin = async (req, res, next, role = "admin") => {
    const userId = req.user;
    if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
    }
    const user = await User.findById(userId);
    if (!user || user.role !== role) {
        return res.status(403).json({ message: "You are not a Admin" });
    }
    next();
};
