import { Server, Socket } from "socket.io";
import jwt from "jsonwebtoken";
import { User } from "../models/User";
import { Message } from "../models/Message";
import { Conversation } from "../models/Conversation";

interface AuthenticatedSocket extends Socket {
  userId?: string;
}

export const setupSocketHandlers = (io: Server): void => {
  io.use(async (socket: AuthenticatedSocket, next) => {
    try {
      const token =
        socket.handshake.auth.token ||
        socket.handshake.headers.authorization?.replace("Bearer ", "");

      if (!token) {
        return next(new Error("Authentication required"));
      }

      const decoded = jwt.verify(
        token,
        process.env.JWT_SECRET || "default-secret",
      ) as { userId: string };
      socket.userId = decoded.userId;
      next();
    } catch (error) {
      next(new Error("Invalid token"));
    }
  });

  io.on("connection", async (socket: AuthenticatedSocket) => {
    const userId = socket.userId!;
    console.log(`User connected: ${userId}`);

    await User.findByIdAndUpdate(userId, {
      status: "online",
      lastSeen: new Date(),
    });

    const conversations = await Conversation.find({ participants: userId });
    conversations.forEach((conv) => {
      socket.join(conv._id.toString());
    });

    socket.broadcast.emit("user:online", { userId });

    socket.on(
      "message:send",
      async (data: {
        conversationId: string;
        content: string;
        type?: string;
        replyTo?: string;
      }) => {
        try {
          const message = new Message({
            conversationId: data.conversationId,
            sender: userId,
            content: data.content,
            type: data.type || "text",
            replyTo: data.replyTo,
          });

          await message.save();
          await message.populate("sender", "displayName avatar");

          await Conversation.findByIdAndUpdate(data.conversationId, {
            lastMessage: message._id,
            lastMessageAt: new Date(),
          });

          io.to(data.conversationId).emit("message:new", message);
        } catch (error) {
          socket.emit("error", { message: "Failed to send message" });
        }
      },
    );

    socket.on(
      "message:read",
      async (data: { conversationId: string; messageIds: string[] }) => {
        try {
          await Message.updateMany(
            { _id: { $in: data.messageIds }, sender: { $ne: userId } },
            { status: "read" },
          );
          socket
            .to(data.conversationId)
            .emit("message:read", { userId, messageIds: data.messageIds });
        } catch (error) {
          socket.emit("error", { message: "Failed to mark messages as read" });
        }
      },
    );

    socket.on("typing:start", (data: { conversationId: string }) => {
      socket
        .to(data.conversationId)
        .emit("typing:start", { userId, conversationId: data.conversationId });
    });

    socket.on("typing:stop", (data: { conversationId: string }) => {
      socket
        .to(data.conversationId)
        .emit("typing:stop", { userId, conversationId: data.conversationId });
    });

    socket.on("disconnect", async () => {
      await User.findByIdAndUpdate(userId, {
        status: "offline",
        lastSeen: new Date(),
      });
      socket.broadcast.emit("user:offline", { userId });
      console.log(`User disconnected: ${userId}`);
    });
  });
};
