import { Router } from "express";
import { getConversationsController } from "../controllers/messageControllers.js";
import authMiddleware from "../middleware/authMiddleware.js";

const conversationRoutes = Router();

conversationRoutes

  .route("/")

  .get(authMiddleware, getConversationsController);

export default conversationRoutes;
