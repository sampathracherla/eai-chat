import { formatDistanceToNow, format, isToday, isYesterday } from "date-fns";

export const formatMessageTime = (date: string | Date): string => {
  const d = new Date(date);
  return format(d, "HH:mm");
};

export const formatChatDate = (date: string | Date): string => {
  const d = new Date(date);
  if (isToday(d)) return "Today";
  if (isYesterday(d)) return "Yesterday";
  return format(d, "dd/MM/yyyy");
};

export const formatLastSeen = (date: string | Date): string => {
  return formatDistanceToNow(new Date(date), { addSuffix: true });
};
