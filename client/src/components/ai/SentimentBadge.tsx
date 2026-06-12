interface SentimentBadgeProps {
  sentiment: "positive" | "negative" | "neutral";
}

export default function SentimentBadge({ sentiment }: SentimentBadgeProps) {
  const config = {
    positive: { emoji: "😊", color: "text-green-400" },
    negative: { emoji: "😔", color: "text-red-400" },
    neutral: { emoji: "😐", color: "text-gray-400" },
  };

  const { emoji } = config[sentiment];

  return (
    <span className="text-xs" title={`Sentiment: ${sentiment}`}>
      {emoji}
    </span>
  );
}
