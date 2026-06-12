import { useEffect } from "react";
import { useChatStore } from "../stores/chatStore";
import ChatSidebar from "../components/chat/ChatSidebar";
import ChatWindow from "../components/chat/ChatWindow";
import EmptyState from "../components/chat/EmptyState";

export default function ChatPage() {
  const { activeConversation, fetchConversations } = useChatStore();

  useEffect(() => {
    fetchConversations();
  }, [fetchConversations]);

  return (
    <div className="h-screen flex overflow-hidden">
      {/* Sidebar */}
      <ChatSidebar />

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col">
        {activeConversation ? <ChatWindow /> : <EmptyState />}
      </div>
    </div>
  );
}
