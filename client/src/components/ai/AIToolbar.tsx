import { useState } from "react";
import { Sparkles, Languages, FileText, Bot } from "lucide-react";
import { useChatStore } from "../../stores/chatStore";
import { aiService } from "../../services/ai";
import toast from "react-hot-toast";

export default function AIToolbar() {
  const { activeConversation } = useChatStore();
  const [showSummary, setShowSummary] = useState(false);
  const [summary, setSummary] = useState("");
  const [isSummarizing, setIsSummarizing] = useState(false);
  const [showChatbot, setShowChatbot] = useState(false);

  const handleSummarize = async () => {
    if (!activeConversation) return;
    setIsSummarizing(true);
    setShowSummary(true);
    try {
      const result = await aiService.summarizeChat(activeConversation._id);
      setSummary(result);
    } catch {
      toast.error("Failed to summarize conversation");
      setShowSummary(false);
    }
    setIsSummarizing(false);
  };

  return (
    <>
      <div className="px-4 py-1.5 bg-chat-panel/50 border-b border-chat-border flex items-center gap-2">
        <Sparkles className="w-4 h-4 text-whatsapp-green" />
        <span className="text-xs text-gray-400 mr-2">AI</span>

        <button
          onClick={handleSummarize}
          className="px-2.5 py-1 text-xs bg-chat-input hover:bg-chat-hover rounded-full text-gray-300 transition-colors flex items-center gap-1.5"
        >
          <FileText className="w-3 h-3" />
          Summarize
        </button>

        <button
          onClick={() => setShowChatbot(!showChatbot)}
          className="px-2.5 py-1 text-xs bg-chat-input hover:bg-chat-hover rounded-full text-gray-300 transition-colors flex items-center gap-1.5"
        >
          <Bot className="w-3 h-3" />
          AI Chat
        </button>

        <button
          className="px-2.5 py-1 text-xs bg-chat-input hover:bg-chat-hover rounded-full text-gray-300 transition-colors flex items-center gap-1.5"
          title="Translation available on hover"
        >
          <Languages className="w-3 h-3" />
          Translate
        </button>
      </div>

      {/* Summary Panel */}
      {showSummary && (
        <div className="px-4 py-3 bg-chat-panel border-b border-chat-border">
          <div className="flex items-center justify-between mb-2">
            <h4 className="text-sm font-medium text-whatsapp-green flex items-center gap-2">
              <FileText className="w-4 h-4" />
              Conversation Summary
            </h4>
            <button
              onClick={() => setShowSummary(false)}
              className="text-xs text-gray-500 hover:text-gray-300"
            >
              Close
            </button>
          </div>
          {isSummarizing ? (
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 border-2 border-whatsapp-green border-t-transparent rounded-full animate-spin" />
              <span className="text-sm text-gray-400">
                Generating summary...
              </span>
            </div>
          ) : (
            <p className="text-sm text-gray-300 leading-relaxed">{summary}</p>
          )}
        </div>
      )}

      {/* AI Chatbot Panel */}
      {showChatbot && <AIChatbotPanel onClose={() => setShowChatbot(false)} />}
    </>
  );
}

function AIChatbotPanel({ onClose }: { onClose: () => void }) {
  const [messages, setMessages] = useState<
    Array<{ role: "user" | "assistant"; content: string }>
  >([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage = { role: "user" as const, content: input.trim() };
    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    setInput("");
    setIsLoading(true);

    try {
      const reply = await aiService.chatWithAI(updatedMessages);
      setMessages([...updatedMessages, { role: "assistant", content: reply }]);
    } catch {
      toast.error("AI chatbot failed");
    }
    setIsLoading(false);
  };

  return (
    <div className="border-b border-chat-border bg-chat-panel">
      <div className="px-4 py-2 flex items-center justify-between border-b border-chat-border/50">
        <h4 className="text-sm font-medium text-whatsapp-green flex items-center gap-2">
          <Bot className="w-4 h-4" />
          AI Assistant
        </h4>
        <button
          onClick={onClose}
          className="text-xs text-gray-500 hover:text-gray-300"
        >
          Close
        </button>
      </div>
      <div className="max-h-48 overflow-y-auto p-3 space-y-2">
        {messages.length === 0 && (
          <p className="text-xs text-gray-500 text-center py-2">
            Ask me anything!
          </p>
        )}
        {messages.map((msg, idx) => (
          <div
            key={idx}
            className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`max-w-[80%] px-3 py-1.5 rounded-lg text-xs ${
                msg.role === "user"
                  ? "bg-chat-outgoing text-gray-100"
                  : "bg-chat-input text-gray-200"
              }`}
            >
              {msg.content}
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-chat-input px-3 py-1.5 rounded-lg">
              <div className="flex gap-1">
                <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" />
                <span
                  className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce"
                  style={{ animationDelay: "0.1s" }}
                />
                <span
                  className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce"
                  style={{ animationDelay: "0.2s" }}
                />
              </div>
            </div>
          </div>
        )}
      </div>
      <div className="px-3 py-2 flex gap-2">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSend()}
          className="flex-1 px-3 py-1.5 text-xs bg-chat-input rounded-lg text-gray-100 placeholder-gray-500 focus:outline-none"
          placeholder="Ask AI..."
        />
        <button
          onClick={handleSend}
          disabled={!input.trim() || isLoading}
          className="px-3 py-1.5 text-xs bg-whatsapp-green rounded-lg text-white disabled:opacity-50"
        >
          Send
        </button>
      </div>
    </div>
  );
}
