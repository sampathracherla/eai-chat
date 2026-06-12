import { Router } from "express";
import {
  getSmartReplies,
  summarizeConversation,
  translateMessage,
  analyzeSentiment,
  chatWithAI,
} from "../controllers/aiController";
import { authenticate } from "../middleware/auth";
import { aiLimiter } from "../middleware/rateLimit";

const router = Router();

router.post("/smart-replies", authenticate, aiLimiter, getSmartReplies);
router.post("/summarize", authenticate, aiLimiter, summarizeConversation);
router.post("/translate", authenticate, aiLimiter, translateMessage);
router.post("/sentiment", authenticate, aiLimiter, analyzeSentiment);
router.post("/chat", authenticate, aiLimiter, chatWithAI);

export default router;
