import OpenAI from "openai";

let openaiClient: OpenAI | null = null;

function getOpenAI(): OpenAI {
  if (!openaiClient) {
    if (!process.env.OPENAI_API_KEY) {
      throw new Error("OPENAI_API_KEY environment variable is not set");
    }
    openaiClient = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  }
  return openaiClient;
}

const model = process.env.OPENAI_MODEL || "gpt-4o-mini";

export const aiService = {
  async generateSmartReplies(
    messages: Array<{ role: string; content: string }>,
  ): Promise<string[]> {
    const openai = getOpenAI();
    const response = await openai.chat.completions.create({
      model,
      messages: [
        {
          role: "system",
          content:
            "Generate 3 short, contextually appropriate reply suggestions for the last message in this conversation. Return them as a JSON array of strings.",
        },
        ...messages.map((m) => ({
          role: m.role as "user" | "assistant",
          content: m.content,
        })),
      ],
      max_tokens: 150,
      temperature: 0.7,
    });

    try {
      const content = response.choices[0]?.message?.content || "[]";
      return JSON.parse(content);
    } catch {
      return ["Got it!", "Thanks!", "Let me check."];
    }
  },

  async summarizeConversation(
    messages: Array<{ content: string; sender: string }>,
  ): Promise<string> {
    const openai = getOpenAI();
    const conversationText = messages
      .map((m) => `${m.sender}: ${m.content}`)
      .join("\n");

    const response = await openai.chat.completions.create({
      model,
      messages: [
        {
          role: "system",
          content:
            "Summarize this conversation in 2-3 concise sentences. Focus on key points and decisions made.",
        },
        { role: "user", content: conversationText },
      ],
      max_tokens: 200,
      temperature: 0.3,
    });

    return (
      response.choices[0]?.message?.content || "Unable to generate summary."
    );
  },

  async translateMessage(
    content: string,
    targetLanguage: string,
  ): Promise<string> {
    const openai = getOpenAI();
    const response = await openai.chat.completions.create({
      model,
      messages: [
        {
          role: "system",
          content: `Translate the following message to ${targetLanguage}. Return only the translation, nothing else.`,
        },
        { role: "user", content },
      ],
      max_tokens: 500,
      temperature: 0.1,
    });

    return response.choices[0]?.message?.content || content;
  },

  async analyzeSentiment(
    content: string,
  ): Promise<{ sentiment: string; confidence: number }> {
    const openai = getOpenAI();
    const response = await openai.chat.completions.create({
      model,
      messages: [
        {
          role: "system",
          content:
            'Analyze the sentiment of this message. Return a JSON object with "sentiment" (positive/negative/neutral) and "confidence" (0-1).',
        },
        { role: "user", content },
      ],
      max_tokens: 50,
      temperature: 0.1,
    });

    try {
      return JSON.parse(response.choices[0]?.message?.content || "{}");
    } catch {
      return { sentiment: "neutral", confidence: 0.5 };
    }
  },

  async chat(
    message: string,
    context?: Array<{ role: string; content: string }>,
  ): Promise<string> {
    const openai = getOpenAI();
    const messages: Array<{
      role: "system" | "user" | "assistant";
      content: string;
    }> = [
      {
        role: "system",
        content:
          "You are a helpful AI assistant in a chat application. Be concise, friendly, and helpful.",
      },
      ...(context || []).map((m) => ({
        role: m.role as "user" | "assistant",
        content: m.content,
      })),
      { role: "user", content: message },
    ];

    const response = await openai.chat.completions.create({
      model,
      messages,
      max_tokens: 500,
      temperature: 0.7,
    });

    return (
      response.choices[0]?.message?.content ||
      "I apologize, I could not generate a response."
    );
  },
};
