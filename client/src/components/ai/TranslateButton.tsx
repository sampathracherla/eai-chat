import { useState } from "react";
import { Languages, X } from "lucide-react";
import { aiService } from "../../services/ai";
import toast from "react-hot-toast";

interface TranslateButtonProps {
  text: string;
}

const LANGUAGES = [
  { code: "Spanish", label: "🇪🇸 Spanish" },
  { code: "French", label: "🇫🇷 French" },
  { code: "German", label: "🇩🇪 German" },
  { code: "Japanese", label: "🇯🇵 Japanese" },
  { code: "Chinese", label: "🇨🇳 Chinese" },
  { code: "Arabic", label: "🇸🇦 Arabic" },
  { code: "Hindi", label: "🇮🇳 Hindi" },
  { code: "Portuguese", label: "🇧🇷 Portuguese" },
];

export default function TranslateButton({ text }: TranslateButtonProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [translated, setTranslated] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleTranslate = async (language: string) => {
    setIsLoading(true);
    try {
      const result = await aiService.translateMessage(text, language);
      setTranslated(result);
    } catch {
      toast.error("Translation failed");
    }
    setIsLoading(false);
  };

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="p-1 rounded hover:bg-chat-hover transition-colors"
        title="Translate"
      >
        <Languages className="w-3.5 h-3.5 text-gray-500" />
      </button>

      {isOpen && (
        <div className="absolute bottom-full right-0 mb-1 bg-chat-panel border border-chat-border rounded-lg shadow-xl z-50 min-w-48">
          <div className="px-3 py-2 border-b border-chat-border flex items-center justify-between">
            <span className="text-xs font-medium text-gray-300">
              Translate to
            </span>
            <button
              onClick={() => {
                setIsOpen(false);
                setTranslated("");
              }}
            >
              <X className="w-3.5 h-3.5 text-gray-500" />
            </button>
          </div>

          {translated ? (
            <div className="p-3">
              <p className="text-xs text-gray-300">{translated}</p>
            </div>
          ) : (
            <div className="p-2 grid grid-cols-2 gap-1">
              {LANGUAGES.map((lang) => (
                <button
                  key={lang.code}
                  onClick={() => handleTranslate(lang.code)}
                  disabled={isLoading}
                  className="px-2 py-1.5 text-xs text-gray-300 hover:bg-chat-hover rounded transition-colors text-left"
                >
                  {lang.label}
                </button>
              ))}
            </div>
          )}

          {isLoading && (
            <div className="px-3 py-2 flex items-center gap-2">
              <div className="w-3 h-3 border-2 border-whatsapp-green border-t-transparent rounded-full animate-spin" />
              <span className="text-xs text-gray-400">Translating...</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
