import { Router } from "express";
import {
  createCommentController,
  deleteCommentController,
  getPostCommentController,
} from "../controllers/commentControllers.js";
import authMiddleware from "../middleware/authMiddleware.js";

const commentRoutes = Router();

commentRoutes

  .route("/:postId")

  .post(authMiddleware, createCommentController);

commentRoutes

  .route("/:postId")

  .get(authMiddleware, getPostCommentController);

commentRoutes

  .route("/:commentId")

  .delete(authMiddleware, deleteCommentController);

export default commentRoutes;
