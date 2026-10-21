import { Router } from "express";
import {
  changeUserAvatarUserController,
  followUnfollowUserController,
  getAllUserController,
  getSpecificUserController,
  loginUserController,
  registerUserController,
  updateUserController,
} from "../controllers/userControllers.js";
import authMiddleware from "../middleware/authMiddleware.js";
import {
  getUserBookmarkPostController,
  getUserPostController,
} from "../controllers/postControllers.js";

const userRoutes = Router();

userRoutes

  .route("/register")

  .post(registerUserController);

userRoutes

  .route("/login")

  .post(loginUserController);

userRoutes

  .route("/bookmarks")

  .get(authMiddleware, getUserBookmarkPostController);

userRoutes

  .route("/:id")

  .get(authMiddleware, getSpecificUserController);

userRoutes

  .route("/")

  .get(authMiddleware, getAllUserController);

userRoutes

  .route("/edit")

  .patch(authMiddleware, updateUserController);

userRoutes

  .route("/:id/follow-unfollow")

  .get(authMiddleware, followUnfollowUserController);

userRoutes

  .route("/avatar")

  .post(authMiddleware, changeUserAvatarUserController);

userRoutes

  .route("/:id/posts")

  .get(authMiddleware, getUserPostController);

export default userRoutes;
