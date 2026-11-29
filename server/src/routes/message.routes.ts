import { Router } from "express";
import {
  createMessage,
  readConversations,
  readMessages,
} from "../controllers/message.controller.js";
import { asyncHandler } from "../utils/errors.js";

const router = Router();

router.get("/conversations", asyncHandler(readConversations));
router.get("/conversations/:conversationId/messages", asyncHandler(readMessages));
router.post("/conversations/:conversationId/messages", asyncHandler(createMessage));

export default router;
