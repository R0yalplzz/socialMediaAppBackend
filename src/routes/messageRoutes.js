import { Router } from "express";
import {
  createMessageController,
  getConversationsController,
  getMessageController,
} from "../controllers/messageControllers.js";
import authMiddleware from "../middleware/authMiddleware.js";

const messageRoutes = Router();

messageRoutes

  .route("/:receiverId")

  .post(authMiddleware, createMessageController);
messageRoutes

  .route("/:receiverId")

  .get(authMiddleware, getMessageController);

export default messageRoutes;
