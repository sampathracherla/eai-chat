import { Response } from "express";
import { AuthRequest } from "../middleware/auth";
import { aiService } from "../services/aiService";

export const getSmartReplies = async (
  req: AuthRequest,
  res: Response,
): Promise<void> => {
  try {
    const { messages } = req.body;
    const replies = await aiService.generateSmartReplies(messages);
    res.json({ replies });
  } catch (error) {
    res.status(500).json({ error: "Failed to generate smart replies" });
  }
};

export const summarizeConversation = async (
  req: AuthRequest,
  res: Response,
): Promise<void> => {
  try {
    const { messages } = req.body;
    const summary = await aiService.summarizeConversation(messages);
    res.json({ summary });
  } catch (error) {
    res.status(500).json({ error: "Failed to summarize conversation" });
  }
};

export const translateMessage = async (
  req: AuthRequest,
  res: Response,
): Promise<void> => {
  try {
    const { content, targetLanguage } = req.body;
    const translation = await aiService.translateMessage(
      content,
      targetLanguage,
    );
    res.json({ translation });
  } catch (error) {
    res.status(500).json({ error: "Failed to translate message" });
  }
};

export const analyzeSentiment = async (
  req: AuthRequest,
  res: Response,
): Promise<void> => {
  try {
    const { content } = req.body;
    const sentiment = await aiService.analyzeSentiment(content);
    res.json({ sentiment });
  } catch (error) {
    res.status(500).json({ error: "Failed to analyze sentiment" });
  }
};

export const chatWithAI = async (
  req: AuthRequest,
  res: Response,
): Promise<void> => {
  try {
    const { message, context } = req.body;
    const reply = await aiService.chat(message, context);
    res.json({ reply });
  } catch (error) {
    res.status(500).json({ error: "Failed to get AI response" });
  }
};
