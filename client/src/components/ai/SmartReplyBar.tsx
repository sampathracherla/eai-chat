import { useState, useEffect } from "react";
import { Sparkles } from "lucide-react";
import { useChatStore } from "../../stores/chatStore";
import { aiService } from "../../services/ai";

interface SmartReplyBarProps {
  onSelect: (reply: string) => void;
}

export default function SmartReplyBar({ onSelect }: SmartReplyBarProps) {
  const { activeConversation, messages } = useChatStore();
  const [replies, setReplies] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    // Fetch smart replies when new messages arrive from others
    const lastMessage = messages[messages.length - 1];
    if (!lastMessage || !activeConversation) return;

    const fetchReplies = async () => {
      setIsLoading(true);
      try {
        const suggestions = await aiService.getSmartReplies(
          activeConversation._id,
        );
        setReplies(suggestions);
      } catch {
        setReplies([]);
      }
      setIsLoading(false);
    };

    // Only fetch if the last message was from someone else
    const timer = setTimeout(fetchReplies, 500);
    return () => clearTimeout(timer);
  }, [messages.length, activeConversation]);

  if (replies.length === 0 && !isLoading) return null;

  return (
    <div className="px-4 py-2 border-b border-chat-border/50 flex items-center gap-2 overflow-x-auto">
      <Sparkles className="w-3.5 h-3.5 text-whatsapp-green flex-shrink-0" />
      {isLoading ? (
        <span className="text-xs text-gray-500">Thinking...</span>
      ) : (
        replies.map((reply, idx) => (
          <button
            key={idx}
            onClick={() => onSelect(reply)}
            className="px-3 py-1.5 text-xs bg-chat-input hover:bg-chat-hover border border-chat-border rounded-full text-gray-300 whitespace-nowrap transition-colors"
          >
            {reply}
          </button>
        ))
      )}
    </div>
  );
}
