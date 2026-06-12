import mongoose, { Document, Schema } from "mongoose";

export interface IMessage extends Document {
  _id: mongoose.Types.ObjectId;
  conversationId: mongoose.Types.ObjectId;
  sender: mongoose.Types.ObjectId;
  content: string;
  type: "text" | "image" | "file" | "audio" | "system" | "ai";
  status: "sent" | "delivered" | "read";
  replyTo?: mongoose.Types.ObjectId;
  reactions: Array<{
    userId: mongoose.Types.ObjectId;
    emoji: string;
  }>;
  metadata?: {
    fileName?: string;
    fileSize?: number;
    mimeType?: string;
    duration?: number;
    sentiment?: "positive" | "negative" | "neutral";
    translatedContent?: Record<string, string>;
  };
  deletedFor: mongoose.Types.ObjectId[];
  editedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const messageSchema = new Schema<IMessage>(
  {
    conversationId: {
      type: Schema.Types.ObjectId,
      ref: "Conversation",
      required: true,
      index: true,
    },
    sender: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    content: {
      type: String,
      required: true,
      maxlength: 5000,
    },
    type: {
      type: String,
      enum: ["text", "image", "file", "audio", "system", "ai"],
      default: "text",
    },
    status: {
      type: String,
      enum: ["sent", "delivered", "read"],
      default: "sent",
    },
    replyTo: {
      type: Schema.Types.ObjectId,
      ref: "Message",
    },
    reactions: [
      {
        userId: { type: Schema.Types.ObjectId, ref: "User" },
        emoji: { type: String, maxlength: 4 },
      },
    ],
    metadata: {
      fileName: String,
      fileSize: Number,
      mimeType: String,
      duration: Number,
      sentiment: {
        type: String,
        enum: ["positive", "negative", "neutral"],
      },
      translatedContent: {
        type: Map,
        of: String,
      },
    },
    deletedFor: [
      {
        type: Schema.Types.ObjectId,
        ref: "User",
      },
    ],
    editedAt: Date,
  },
  {
    timestamps: true,
  },
);

messageSchema.index({ conversationId: 1, createdAt: -1 });
messageSchema.index({ sender: 1 });
messageSchema.index({ content: "text" });

export const Message = mongoose.model<IMessage>("Message", messageSchema);
