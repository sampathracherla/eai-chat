import { useState, useRef, useCallback } from "react";
import { Send, Smile, Paperclip, Mic } from "lucide-react";
import { useChatStore } from "../../stores/chatStore";
import SmartReplyBar from "../ai/SmartReplyBar";

export default function MessageInput() {
  const [message, setMessage] = useState("");
  const { activeConversation, sendMessage, setTyping } = useChatStore();
  const typingTimeoutRef = useRef<NodeJS.Timeout>();
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const handleTyping = useCallback(() => {
    if (!activeConversation) return;
    setTyping(activeConversation._id, true);

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    typingTimeoutRef.current = setTimeout(() => {
      setTyping(activeConversation._id, false);
    }, 2000);
  }, [activeConversation, setTyping]);

  const handleSend = () => {
    if (!message.trim() || !activeConversation) return;

    sendMessage(activeConversation._id, message.trim());
    setMessage("");
    setTyping(activeConversation._id, false);

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    // Focus back on input
    inputRef.current?.focus();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleSmartReply = (reply: string) => {
    setMessage(reply);
    inputRef.current?.focus();
  };

  return (
    <div className="bg-chat-panel border-t border-chat-border">
      {/* Smart Reply Suggestions */}
      <SmartReplyBar onSelect={handleSmartReply} />

      {/* Input Area */}
      <div className="px-4 py-3 flex items-end gap-3">
        <button className="p-2 rounded-full hover:bg-chat-hover transition-colors flex-shrink-0">
          <Smile className="w-6 h-6 text-gray-400" />
        </button>
        <button className="p-2 rounded-full hover:bg-chat-hover transition-colors flex-shrink-0">
          <Paperclip className="w-6 h-6 text-gray-400" />
        </button>

        <div className="flex-1">
          <textarea
            ref={inputRef}
            value={message}
            onChange={(e) => {
              setMessage(e.target.value);
              handleTyping();
            }}
            onKeyDown={handleKeyDown}
            rows={1}
            className="w-full px-4 py-2.5 bg-chat-input rounded-lg text-sm text-gray-100 placeholder-gray-500 focus:outline-none resize-none max-h-32 overflow-y-auto"
            placeholder="Type a message"
            style={{ minHeight: "40px" }}
          />
        </div>

        {message.trim() ? (
          <button
            onClick={handleSend}
            className="p-2 rounded-full bg-whatsapp-green hover:bg-whatsapp-dark transition-colors flex-shrink-0"
          >
            <Send className="w-5 h-5 text-white" />
          </button>
        ) : (
          <button className="p-2 rounded-full hover:bg-chat-hover transition-colors flex-shrink-0">
            <Mic className="w-6 h-6 text-gray-400" />
          </button>
        )}
      </div>
    </div>
  );
}
