export interface User {
  _id: string;
  email: string;
  displayName: string;
  avatar?: string;
  status: "online" | "offline" | "away";
  lastSeen: string;
  bio?: string;
  provider: "local" | "google" | "github";
}

export interface Message {
  _id: string;
  conversationId: string;
  sender: {
    _id: string;
    displayName: string;
    avatar?: string;
  };
  content: string;
  type: "text" | "image" | "file" | "audio" | "system" | "ai";
  status: "sent" | "delivered" | "read";
  replyTo?: {
    _id: string;
    content: string;
    sender: { displayName: string };
  };
  reactions: Array<{ userId: string; emoji: string }>;
  metadata?: {
    sentiment?: "positive" | "negative" | "neutral";
    translatedContent?: Record<string, string>;
  };
  createdAt: string;
  updatedAt: string;
}

export interface Conversation {
  _id: string;
  type: "private" | "group";
  participants: User[];
  admins: string[];
  name?: string;
  avatar?: string;
  description?: string;
  lastMessage?: Message;
  lastMessageAt: string;
  unreadCount: Record<string, number>;
  createdAt: string;
}

export interface AuthState {
  user: User | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

export interface ChatState {
  conversations: Conversation[];
  activeConversation: Conversation | null;
  messages: Message[];
  typingUsers: Record<string, string[]>;
  onlineUsers: Set<string>;
}
