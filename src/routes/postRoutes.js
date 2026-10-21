import { Router } from "express";
import {
  createBookmarkPostController,
  createPostController,
  deletePostController,
  getAllPostController,
  getFollowingPostController,
  getspecificPostController,
  likeDislikePostController,
  updatePostController,
} from "../controllers/postControllers.js";
import authMiddleware from "../middleware/authMiddleware.js";

const postRoutes = Router();

postRoutes

  .route("/")

  .post(authMiddleware, createPostController);

postRoutes

  .route("/following")

  .get(authMiddleware, getFollowingPostController);

postRoutes

  .route("/:id")

  .get(authMiddleware, getspecificPostController);

postRoutes

  .route("/")

  .get(authMiddleware, getAllPostController);

postRoutes

  .route("/:id")

  .patch(authMiddleware, updatePostController);

postRoutes

  .route("/:id")

  .delete(authMiddleware, deletePostController);

postRoutes

  .route("/:id/like")

  .get(authMiddleware, likeDislikePostController);

postRoutes

  .route("/:id/bookmark")

  .get(authMiddleware, createBookmarkPostController);

export default postRoutes;
