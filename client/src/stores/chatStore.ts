import { create } from "zustand";
import api from "../services/api";
import { Conversation, Message } from "../types";
import { getSocket } from "../services/socket";

interface ChatStore {
  conversations: Conversation[];
  activeConversation: Conversation | null;
  messages: Message[];
  typingUsers: Record<string, string[]>;
  onlineUsers: Set<string>;
  isLoadingConversations: boolean;
  isLoadingMessages: boolean;
  hasMoreMessages: boolean;
  currentPage: number;

  fetchConversations: () => Promise<void>;
  setActiveConversation: (conversation: Conversation | null) => void;
  fetchMessages: (conversationId: string, page?: number) => Promise<void>;
  sendMessage: (
    conversationId: string,
    content: string,
    type?: string,
    replyTo?: string,
  ) => void;
  addMessage: (message: Message) => void;
  createConversation: (participantId: string) => Promise<Conversation>;
  createGroupConversation: (
    participants: string[],
    name: string,
  ) => Promise<Conversation>;
  markAsRead: (conversationId: string) => void;
  setTyping: (conversationId: string, isTyping: boolean) => void;
  addTypingUser: (conversationId: string, userId: string) => void;
  removeTypingUser: (conversationId: string, userId: string) => void;
  setUserOnline: (userId: string) => void;
  setUserOffline: (userId: string) => void;
  updateMessageReactions: (
    messageId: string,
    reactions: Array<{ userId: string; emoji: string }>,
  ) => void;
}

export const useChatStore = create<ChatStore>((set, get) => ({
  conversations: [],
  activeConversation: null,
  messages: [],
  typingUsers: {},
  onlineUsers: new Set(),
  isLoadingConversations: false,
  isLoadingMessages: false,
  hasMoreMessages: true,
  currentPage: 1,

  fetchConversations: async () => {
    set({ isLoadingConversations: true });
    try {
      const { data } = await api.get("/chat/conversations");
      set({ conversations: data.conversations, isLoadingConversations: false });
    } catch (error) {
      console.error("Failed to fetch conversations:", error);
      set({ isLoadingConversations: false });
    }
  },

  setActiveConversation: (conversation) => {
    set({
      activeConversation: conversation,
      messages: [],
      currentPage: 1,
      hasMoreMessages: true,
    });
    if (conversation) {
      get().fetchMessages(conversation._id);
      get().markAsRead(conversation._id);
    }
  },

  fetchMessages: async (conversationId, page = 1) => {
    set({ isLoadingMessages: true });
    try {
      const { data } = await api.get(
        `/chat/conversations/${conversationId}/messages`,
        {
          params: { page, limit: 50 },
        },
      );
      if (page === 1) {
        set({
          messages: data.messages,
          hasMoreMessages: data.pagination.hasMore,
          currentPage: 1,
        });
      } else {
        set((state) => ({
          messages: [...data.messages, ...state.messages],
          hasMoreMessages: data.pagination.hasMore,
          currentPage: page,
        }));
      }
    } catch (error) {
      console.error("Failed to fetch messages:", error);
    }
    set({ isLoadingMessages: false });
  },

  sendMessage: (conversationId, content, type = "text", replyTo) => {
    const socket = getSocket();
    if (socket) {
      socket.emit("message:send", { conversationId, content, type, replyTo });
    }
  },

  addMessage: (message) => {
    set((state) => {
      const messages = [...state.messages, message];
      const conversations = state.conversations.map((conv) => {
        if (conv._id === message.conversationId) {
          return {
            ...conv,
            lastMessage: message,
            lastMessageAt: message.createdAt,
          };
        }
        return conv;
      });
      // Sort conversations by last message time
      conversations.sort(
        (a, b) =>
          new Date(b.lastMessageAt).getTime() -
          new Date(a.lastMessageAt).getTime(),
      );
      return { messages, conversations };
    });
  },

  createConversation: async (participantId) => {
    const { data } = await api.post("/chat/conversations", {
      participantId,
      type: "private",
    });
    set((state) => ({
      conversations: [data.conversation, ...state.conversations],
    }));
    return data.conversation;
  },

  createGroupConversation: async (participants, name) => {
    const { data } = await api.post("/chat/conversations", {
      participants,
      type: "group",
      name,
    });
    set((state) => ({
      conversations: [data.conversation, ...state.conversations],
    }));
    return data.conversation;
  },

  markAsRead: (conversationId) => {
    const socket = getSocket();
    if (socket) {
      socket.emit("message:read", { conversationId });
    }
    set((state) => ({
      conversations: state.conversations.map((conv) =>
        conv._id === conversationId
          ? { ...conv, unreadCount: { ...conv.unreadCount } }
          : conv,
      ),
    }));
  },

  setTyping: (conversationId, isTyping) => {
    const socket = getSocket();
    if (socket) {
      socket.emit(isTyping ? "typing:start" : "typing:stop", {
        conversationId,
      });
    }
  },

  addTypingUser: (conversationId, userId) => {
    set((state) => ({
      typingUsers: {
        ...state.typingUsers,
        [conversationId]: [
          ...(state.typingUsers[conversationId] || []).filter(
            (id) => id !== userId,
          ),
          userId,
        ],
      },
    }));
  },

  removeTypingUser: (conversationId, userId) => {
    set((state) => ({
      typingUsers: {
        ...state.typingUsers,
        [conversationId]: (state.typingUsers[conversationId] || []).filter(
          (id) => id !== userId,
        ),
      },
    }));
  },

  setUserOnline: (userId) => {
    set((state) => {
      const onlineUsers = new Set(state.onlineUsers);
      onlineUsers.add(userId);
      return { onlineUsers };
    });
  },

  setUserOffline: (userId) => {
    set((state) => {
      const onlineUsers = new Set(state.onlineUsers);
      onlineUsers.delete(userId);
      return { onlineUsers };
    });
  },

  updateMessageReactions: (messageId, reactions) => {
    set((state) => ({
      messages: state.messages.map((msg) =>
        msg._id === messageId ? { ...msg, reactions } : msg,
      ),
    }));
  },
}));
