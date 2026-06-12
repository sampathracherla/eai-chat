import { format } from "date-fns";
import { Check, CheckCheck } from "lucide-react";
import { Message } from "../../types";
import SentimentBadge from "../ai/SentimentBadge";

interface MessageBubbleProps {
  message: Message;
  isOwn: boolean;
}

export default function MessageBubble({ message, isOwn }: MessageBubbleProps) {
  const time = format(new Date(message.createdAt), "HH:mm");

  return (
    <div className={`flex ${isOwn ? "justify-end" : "justify-start"} mb-1`}>
      <div
        className={`relative max-w-[65%] ${
          isOwn
            ? "chat-bubble-outgoing message-tail-outgoing"
            : "chat-bubble-incoming message-tail-incoming"
        }`}
      >
        {/* Sender name for group chats */}
        {!isOwn && message.sender.displayName && (
          <p className="text-xs text-whatsapp-green font-medium mb-1">
            {message.sender.displayName}
          </p>
        )}

        {/* Message content */}
        <div className="flex items-end gap-2">
          <p className="text-sm text-gray-100 whitespace-pre-wrap break-words">
            {message.content}
          </p>
          <div className="flex items-center gap-1 flex-shrink-0 -mb-0.5">
            {message.metadata?.sentiment && (
              <SentimentBadge sentiment={message.metadata.sentiment} />
            )}
            <span className="text-[11px] text-gray-400">{time}</span>
            {isOwn && (
              <span className="text-gray-400">
                {message.status === "read" ? (
                  <CheckCheck className="w-4 h-4 text-blue-400" />
                ) : message.status === "delivered" ? (
                  <CheckCheck className="w-4 h-4" />
                ) : (
                  <Check className="w-4 h-4" />
                )}
              </span>
            )}
          </div>
        </div>

        {/* Reactions */}
        {message.reactions && message.reactions.length > 0 && (
          <div className="flex gap-1 mt-1 -mb-1">
            {message.reactions.map((reaction, idx) => (
              <span
                key={idx}
                className="text-xs bg-chat-bg/50 px-1.5 py-0.5 rounded-full"
              >
                {reaction.emoji}
              </span>
            ))}
          </div>
        )}

        {/* Reply context */}
        {message.replyTo && (
          <div className="bg-black/20 rounded px-2 py-1 mb-1 border-l-2 border-whatsapp-green">
            <p className="text-xs text-whatsapp-green">
              {message.replyTo.sender?.displayName}
            </p>
            <p className="text-xs text-gray-400 truncate">
              {message.replyTo.content}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
