import { Router } from "express";
import {
  getConversations,
  createConversation,
  getMessages,
  sendMessage,
  deleteMessage,
} from "../controllers/chatController";
import { authenticate } from "../middleware/auth";
import {
  validate,
  messageSchema,
  conversationSchema,
} from "../middleware/validation";

const router = Router();

router.get("/conversations", authenticate, getConversations);
router.post(
  "/conversations",
  authenticate,
  validate(conversationSchema),
  createConversation,
);
router.get(
  "/conversations/:conversationId/messages",
  authenticate,
  getMessages,
);
router.post(
  "/conversations/:conversationId/messages",
  authenticate,
  validate(messageSchema),
  sendMessage,
);
router.delete("/messages/:messageId", authenticate, deleteMessage);

export default router;
