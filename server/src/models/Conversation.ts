import mongoose, { Document, Schema } from "mongoose";

export interface IConversation extends Document {
  _id: mongoose.Types.ObjectId;
  type: "private" | "group";
  participants: mongoose.Types.ObjectId[];
  admins: mongoose.Types.ObjectId[];
  name?: string;
  avatar?: string;
  description?: string;
  lastMessage?: mongoose.Types.ObjectId;
  lastMessageAt: Date;
  unreadCount: Map<string, number>;
  pinnedMessages: mongoose.Types.ObjectId[];
  isArchived: Map<string, boolean>;
  createdBy: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const conversationSchema = new Schema<IConversation>(
  {
    type: {
      type: String,
      enum: ["private", "group"],
      default: "private",
    },
    participants: [
      {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: true,
      },
    ],
    admins: [
      {
        type: Schema.Types.ObjectId,
        ref: "User",
      },
    ],
    name: {
      type: String,
      trim: true,
      maxlength: 100,
    },
    avatar: String,
    description: {
      type: String,
      maxlength: 500,
    },
    lastMessage: {
      type: Schema.Types.ObjectId,
      ref: "Message",
    },
    lastMessageAt: {
      type: Date,
      default: Date.now,
    },
    unreadCount: {
      type: Map,
      of: Number,
      default: new Map(),
    },
    pinnedMessages: [
      {
        type: Schema.Types.ObjectId,
        ref: "Message",
      },
    ],
    isArchived: {
      type: Map,
      of: Boolean,
      default: new Map(),
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  {
    timestamps: true,
  },
);

conversationSchema.index({ participants: 1 });
conversationSchema.index({ lastMessageAt: -1 });

export const Conversation = mongoose.model<IConversation>(
  "Conversation",
  conversationSchema,
);
