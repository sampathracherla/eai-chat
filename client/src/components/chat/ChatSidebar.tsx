import { useState } from "react";
import { Search, MessageSquarePlus, LogOut, Settings } from "lucide-react";
import { useAuthStore } from "../../stores/authStore";
import { useChatStore } from "../../stores/chatStore";
import { Conversation, User } from "../../types";
import { formatDistanceToNow } from "date-fns";
import api from "../../services/api";
import toast from "react-hot-toast";

export default function ChatSidebar() {
  const { user, logout } = useAuthStore();
  const {
    conversations,
    activeConversation,
    setActiveConversation,
    onlineUsers,
    createConversation,
  } = useChatStore();
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<User[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  const handleSearch = async (query: string) => {
    setSearchQuery(query);
    if (query.length < 2) {
      setSearchResults([]);
      setIsSearching(false);
      return;
    }
    setIsSearching(true);
    try {
      const { data } = await api.get(
        `/chat/users/search?q=${encodeURIComponent(query)}`,
      );
      setSearchResults(data.users);
    } catch {
      setSearchResults([]);
    }
  };

  const handleStartChat = async (targetUser: User) => {
    try {
      const conversation = await createConversation(targetUser._id);
      setActiveConversation(conversation);
      setSearchQuery("");
      setSearchResults([]);
      setIsSearching(false);
    } catch {
      toast.error("Failed to start conversation");
    }
  };

  const getConversationName = (conv: Conversation) => {
    if (conv.type === "group") return conv.name || "Group Chat";
    const otherParticipant = conv.participants.find((p) => p._id !== user?._id);
    return otherParticipant?.displayName || "Unknown";
  };

  const getConversationAvatar = (conv: Conversation) => {
    if (conv.type === "group") return conv.avatar;
    const otherParticipant = conv.participants.find((p) => p._id !== user?._id);
    return otherParticipant?.avatar;
  };

  const isOnline = (conv: Conversation) => {
    if (conv.type === "group") return false;
    const otherParticipant = conv.participants.find((p) => p._id !== user?._id);
    return otherParticipant ? onlineUsers.has(otherParticipant._id) : false;
  };

  return (
    <div className="w-[400px] border-r border-chat-border flex flex-col bg-chat-sidebar h-full">
      {/* Header */}
      <div className="px-4 py-3 flex items-center justify-between bg-chat-panel">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-whatsapp-green/20 flex items-center justify-center">
            <span className="text-whatsapp-green font-semibold">
              {user?.displayName?.charAt(0).toUpperCase()}
            </span>
          </div>
          <span className="text-gray-100 font-medium">{user?.displayName}</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            className="p-2 rounded-full hover:bg-chat-hover transition-colors"
            title="New Chat"
          >
            <MessageSquarePlus className="w-5 h-5 text-gray-400" />
          </button>
          <button
            onClick={() => logout()}
            className="p-2 rounded-full hover:bg-chat-hover transition-colors"
            title="Logout"
          >
            <LogOut className="w-5 h-5 text-gray-400" />
          </button>
        </div>
      </div>

      {/* Search */}
      <div className="px-3 py-2">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => handleSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-chat-input border border-chat-border rounded-lg text-sm text-gray-100 placeholder-gray-500 focus:outline-none focus:border-whatsapp-green transition-colors"
            placeholder="Search or start new chat"
          />
        </div>
      </div>

      {/* Search Results */}
      {isSearching && (
        <div className="px-3 py-2 border-b border-chat-border">
          <p className="text-xs text-gray-500 mb-2 px-2">USERS</p>
          {searchResults.length === 0 ? (
            <p className="text-sm text-gray-500 px-2 py-2">No users found</p>
          ) : (
            searchResults.map((u) => (
              <button
                key={u._id}
                onClick={() => handleStartChat(u)}
                className="w-full flex items-center gap-3 px-2 py-2 rounded-lg hover:bg-chat-hover transition-colors"
              >
                <div className="w-10 h-10 rounded-full bg-gray-600 flex items-center justify-center">
                  {u.avatar ? (
                    <img
                      src={u.avatar}
                      alt=""
                      className="w-10 h-10 rounded-full"
                    />
                  ) : (
                    <span className="text-sm font-medium">
                      {u.displayName.charAt(0)}
                    </span>
                  )}
                </div>
                <div className="text-left">
                  <p className="text-sm text-gray-100">{u.displayName}</p>
                  <p className="text-xs text-gray-500">{u.email}</p>
                </div>
              </button>
            ))
          )}
        </div>
      )}

      {/* Conversations List */}
      <div className="flex-1 overflow-y-auto">
        {conversations.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-gray-500">
            <MessageSquarePlus className="w-12 h-12 mb-3 opacity-50" />
            <p className="text-sm">No conversations yet</p>
            <p className="text-xs mt-1">Search for users to start chatting</p>
          </div>
        ) : (
          conversations.map((conv) => (
            <button
              key={conv._id}
              onClick={() => setActiveConversation(conv)}
              className={`w-full flex items-center gap-3 px-4 py-3 hover:bg-chat-hover transition-colors border-b border-chat-border/50 ${
                activeConversation?._id === conv._id ? "bg-chat-hover" : ""
              }`}
            >
              {/* Avatar */}
              <div className="relative">
                <div className="w-12 h-12 rounded-full bg-gray-600 flex items-center justify-center">
                  {getConversationAvatar(conv) ? (
                    <img
                      src={getConversationAvatar(conv)}
                      alt=""
                      className="w-12 h-12 rounded-full"
                    />
                  ) : (
                    <span className="text-lg font-medium">
                      {getConversationName(conv).charAt(0).toUpperCase()}
                    </span>
                  )}
                </div>
                {isOnline(conv) && (
                  <div className="absolute bottom-0 right-0 w-3 h-3 bg-whatsapp-green rounded-full border-2 border-chat-sidebar" />
                )}
              </div>

              {/* Content */}
              <div className="flex-1 text-left min-w-0">
                <div className="flex justify-between items-center">
                  <span className="text-gray-100 font-medium truncate">
                    {getConversationName(conv)}
                  </span>
                  <span className="text-xs text-gray-500 flex-shrink-0">
                    {formatDistanceToNow(new Date(conv.lastMessageAt), {
                      addSuffix: false,
                    })}
                  </span>
                </div>
                <div className="flex justify-between items-center mt-1">
                  <p className="text-sm text-gray-400 truncate">
                    {conv.lastMessage
                      ? (conv.lastMessage as any).content || "Attachment"
                      : "No messages yet"}
                  </p>
                  {conv.unreadCount &&
                    conv.unreadCount[user?._id || ""] > 0 && (
                      <span className="ml-2 px-1.5 py-0.5 text-xs bg-whatsapp-green rounded-full text-white flex-shrink-0">
                        {conv.unreadCount[user?._id || ""]}
                      </span>
                    )}
                </div>
              </div>
            </button>
          ))
        )}
      </div>
    </div>
  );
}
