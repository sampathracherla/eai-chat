import api from "./api";

export const aiService = {
  getSmartReplies: async (conversationId: string): Promise<string[]> => {
    const { data } = await api.get(`/ai/smart-replies/${conversationId}`);
    return data.replies;
  },

  summarizeChat: async (conversationId: string): Promise<string> => {
    const { data } = await api.get(`/ai/summarize/${conversationId}`);
    return data.summary;
  },

  translateMessage: async (
    text: string,
    targetLanguage: string,
  ): Promise<string> => {
    const { data } = await api.post("/ai/translate", { text, targetLanguage });
    return data.translated;
  },

  analyzeSentiment: async (
    text: string,
  ): Promise<{ sentiment: string; confidence: number }> => {
    const { data } = await api.post("/ai/sentiment", { text });
    return data;
  },

  chatWithAI: async (
    messages: Array<{ role: string; content: string }>,
  ): Promise<string> => {
    const { data } = await api.post("/ai/chatbot", { messages });
    return data.reply;
  },
};
