import { Response } from "express";
import { AuthRequest } from "../middleware/auth";
import { Conversation } from "../models/Conversation";
import { Message } from "../models/Message";

export const getConversations = async (
  req: AuthRequest,
  res: Response,
): Promise<void> => {
  try {
    const conversations = await Conversation.find({
      participants: req.user!._id,
    })
      .populate("participants", "displayName avatar status lastSeen")
      .populate("lastMessage")
      .sort({ lastMessageAt: -1 });

    res.json({ conversations });
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch conversations" });
  }
};

export const createConversation = async (
  req: AuthRequest,
  res: Response,
): Promise<void> => {
  try {
    const { type, participants, name } = req.body;
    const allParticipants = [
      ...new Set([...participants, req.user!._id.toString()]),
    ];

    if (type === "private") {
      const existing = await Conversation.findOne({
        type: "private",
        participants: { $all: allParticipants, $size: 2 },
      }).populate("participants", "displayName avatar status lastSeen");

      if (existing) {
        res.json({ conversation: existing });
        return;
      }
    }

    const conversation = new Conversation({
      type,
      participants: allParticipants,
      admins: [req.user!._id],
      name: type === "group" ? name : undefined,
      createdBy: req.user!._id,
    });

    await conversation.save();
    await conversation.populate(
      "participants",
      "displayName avatar status lastSeen",
    );

    res.status(201).json({ conversation });
  } catch (error) {
    res.status(500).json({ error: "Failed to create conversation" });
  }
};

export const getMessages = async (
  req: AuthRequest,
  res: Response,
): Promise<void> => {
  try {
    const { conversationId } = req.params;
    const { page = 1, limit = 50 } = req.query;

    const conversation = await Conversation.findOne({
      _id: conversationId,
      participants: req.user!._id,
    });

    if (!conversation) {
      res.status(404).json({ error: "Conversation not found" });
      return;
    }

    const messages = await Message.find({
      conversationId,
      deletedFor: { $ne: req.user!._id },
    })
      .populate("sender", "displayName avatar")
      .populate("replyTo")
      .sort({ createdAt: -1 })
      .skip((Number(page) - 1) * Number(limit))
      .limit(Number(limit));

    res.json({ messages: messages.reverse() });
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch messages" });
  }
};

export const sendMessage = async (
  req: AuthRequest,
  res: Response,
): Promise<void> => {
  try {
    const { conversationId } = req.params;
    const { content, type = "text", replyTo } = req.body;

    const conversation = await Conversation.findOne({
      _id: conversationId,
      participants: req.user!._id,
    });

    if (!conversation) {
      res.status(404).json({ error: "Conversation not found" });
      return;
    }

    const message = new Message({
      conversationId,
      sender: req.user!._id,
      content,
      type,
      replyTo,
    });

    await message.save();
    await message.populate("sender", "displayName avatar");

    conversation.lastMessage = message._id;
    conversation.lastMessageAt = new Date();
    await conversation.save();

    res.status(201).json({ message });
  } catch (error) {
    res.status(500).json({ error: "Failed to send message" });
  }
};

export const deleteMessage = async (
  req: AuthRequest,
  res: Response,
): Promise<void> => {
  try {
    const { messageId } = req.params;

    const message = await Message.findById(messageId);
    if (!message) {
      res.status(404).json({ error: "Message not found" });
      return;
    }

    if (message.sender.toString() === req.user!._id.toString()) {
      await Message.findByIdAndDelete(messageId);
    } else {
      message.deletedFor.push(req.user!._id);
      await message.save();
    }

    res.json({ message: "Message deleted" });
  } catch (error) {
    res.status(500).json({ error: "Failed to delete message" });
  }
};
