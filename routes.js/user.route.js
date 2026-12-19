import express from "express";
import {
  createUser,
  deleteUser,
  getProfile,
  getUserById,
  login,
  logout,
  updateUser,
} from "../controllers.js/user.controller.js";
import { authMiddleWare } from "../middlrewares/middlewares.js";

const userRouter = express.Router();

userRouter.post("/", createUser);
userRouter.post("/login", login);
userRouter.post("/logout", authMiddleWare, logout);
userRouter.get("/me", authMiddleWare, getProfile);
userRouter.patch("/me", authMiddleWare, updateUser);
userRouter.delete("/me", authMiddleWare, deleteUser);
userRouter.get("/:id", authMiddleWare, getUserById);
// userRouter.delete("/:id", authMiddleWare, deleteUser);
// userRouter.post("/admin", admin);

export default userRouter;