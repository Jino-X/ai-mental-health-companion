import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

export function formatDate(date) {
  return new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(new Date(date));
}

export function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

export function getMoodColor(mood) {
  const colors = {
    happy: "bg-green-500",
    calm: "bg-blue-500",
    anxious: "bg-yellow-500",
    sad: "bg-indigo-500",
    angry: "bg-red-500",
    neutral: "bg-gray-500",
  };
  return colors[mood] || colors.neutral;
}

export function getMoodEmoji(mood) {
  const emojis = {
    happy: "😊",
    calm: "😌",
    anxious: "😰",
    sad: "😢",
    angry: "😠",
    neutral: "😐",
  };
  return emojis[mood] || emojis.neutral;
}
