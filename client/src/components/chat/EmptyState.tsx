import { Lock, MessageCircle } from "lucide-react";

export default function EmptyState() {
  return (
    <div className="flex-1 flex flex-col items-center justify-center bg-chat-bg text-center px-8">
      <div className="w-64 h-64 mb-8 rounded-full bg-chat-panel flex items-center justify-center">
        <MessageCircle className="w-24 h-24 text-gray-600" />
      </div>
      <h2 className="text-3xl font-light text-gray-300 mb-4">EAI Chat</h2>
      <p className="text-gray-500 max-w-md">
        Enterprise AI-powered messaging. Smart replies, conversation
        summarization, real-time translation, sentiment analysis, and more.
      </p>
      <div className="flex items-center gap-2 mt-8 text-gray-600 text-sm">
        <Lock className="w-4 h-4" />
        <span>End-to-end encrypted</span>
      </div>
    </div>
  );
}
