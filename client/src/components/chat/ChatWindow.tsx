import { useRef, useEffect } from "react";
import { Phone, Video, Search, MoreVertical } from "lucide-react";
import { useChatStore } from "../../stores/chatStore";
import { useAuthStore } from "../../stores/authStore";
import MessageBubble from "./MessageBubble";
import MessageInput from "./MessageInput";
import TypingIndicator from "./TypingIndicator";
import AIToolbar from "../ai/AIToolbar";

export default function ChatWindow() {
  const {
    activeConversation,
    messages,
    typingUsers,
    isLoadingMessages,
    hasMoreMessages,
    currentPage,
    fetchMessages,
  } = useChatStore();
  const { user } = useAuthStore();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const messagesContainerRef = useRef<HTMLDivElement>(null);

  const otherParticipant = activeConversation?.participants.find(
    (p) => p._id !== user?._id,
  );
  const conversationName =
    activeConversation?.type === "group"
      ? activeConversation.name || "Group Chat"
      : otherParticipant?.displayName || "Unknown";

  const typingInConversation = activeConversation
    ? typingUsers[activeConversation._id] || []
    : [];

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleScroll = () => {
    const container = messagesContainerRef.current;
    if (
      container &&
      container.scrollTop === 0 &&
      hasMoreMessages &&
      !isLoadingMessages &&
      activeConversation
    ) {
      fetchMessages(activeConversation._id, currentPage + 1);
    }
  };

  return (
    <div className="flex-1 flex flex-col h-full">
      {/* Chat Header */}
      <div className="px-4 py-3 flex items-center justify-between bg-chat-panel border-b border-chat-border">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gray-600 flex items-center justify-center">
            {otherParticipant?.avatar ? (
              <img
                src={otherParticipant.avatar}
                alt=""
                className="w-10 h-10 rounded-full"
              />
            ) : (
              <span className="font-medium">
                {conversationName.charAt(0).toUpperCase()}
              </span>
            )}
          </div>
          <div>
            <h3 className="text-gray-100 font-medium">{conversationName}</h3>
            <p className="text-xs text-gray-400">
              {otherParticipant?.status === "online"
                ? "online"
                : "last seen recently"}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <button className="p-2 rounded-full hover:bg-chat-hover transition-colors">
            <Video className="w-5 h-5 text-gray-400" />
          </button>
          <button className="p-2 rounded-full hover:bg-chat-hover transition-colors">
            <Phone className="w-5 h-5 text-gray-400" />
          </button>
          <button className="p-2 rounded-full hover:bg-chat-hover transition-colors">
            <Search className="w-5 h-5 text-gray-400" />
          </button>
          <button className="p-2 rounded-full hover:bg-chat-hover transition-colors">
            <MoreVertical className="w-5 h-5 text-gray-400" />
          </button>
        </div>
      </div>

      {/* AI Toolbar */}
      <AIToolbar />

      {/* Messages */}
      <div
        ref={messagesContainerRef}
        onScroll={handleScroll}
        className="flex-1 overflow-y-auto px-16 py-4 space-y-1 bg-chat-bg"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23202c33' fill-opacity='0.4'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
        }}
      >
        {isLoadingMessages && currentPage === 1 && (
          <div className="flex justify-center py-4">
            <div className="w-6 h-6 border-2 border-whatsapp-green border-t-transparent rounded-full animate-spin" />
          </div>
        )}

        {messages.map((message) => (
          <MessageBubble
            key={message._id}
            message={message}
            isOwn={message.sender._id === user?._id}
          />
        ))}

        {typingInConversation.length > 0 && <TypingIndicator />}

        <div ref={messagesEndRef} />
      </div>

      {/* Message Input */}
      <MessageInput />
    </div>
  );
}
