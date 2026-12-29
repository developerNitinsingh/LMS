import express, { Router } from "express";
import {
  createUser,
  login,
  logout,
  me,
  updateUser,
} from "../controllers/user.controller.js";
import { authMiddleware } from "../middleware/auth.middleware.js";

const userRouter = Router();

userRouter.route("/").post(createUser);
userRouter.route("/login").post(login);
userRouter.route("/me").get(authMiddleware, me);
userRouter.route("/logout").get(logout);
userRouter.route("/update").put(authMiddleware, updateUser);

export default userRouter;
