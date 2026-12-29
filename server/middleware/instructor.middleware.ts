import { NextFunction, Request, Response } from "express";
import { User } from "../models/user.model.js";

export const isInstructor = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const userId = req.user;

  if (!userId) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  const user = await User.findById(userId);

  if (!user || (user.role !== "mentor" && user.role !== "admin")) {
    return res
      .status(403)
      .json({ message: "A mentor account is required to manage courses" });
  }

  next();
};
