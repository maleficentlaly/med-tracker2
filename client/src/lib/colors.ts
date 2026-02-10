export const AVAILABLE_COLORS = [
  { name: "emerald", label: "Green" },
  { name: "blue", label: "Blue" },
  { name: "violet", label: "Purple" },
  { name: "rose", label: "Red" },
  { name: "amber", label: "Amber" },
  { name: "cyan", label: "Cyan" },
  { name: "pink", label: "Pink" },
  { name: "indigo", label: "Indigo" },
] as const;

export type ColorName = typeof AVAILABLE_COLORS[number]["name"];

const colorStyles: Record<string, { bg: string; text: string; ring: string; dot: string; hex: string }> = {
  emerald: { bg: "bg-emerald-500", text: "text-white", ring: "ring-emerald-300", dot: "bg-emerald-500", hex: "#10b981" },
  blue: { bg: "bg-blue-500", text: "text-white", ring: "ring-blue-300", dot: "bg-blue-500", hex: "#3b82f6" },
  violet: { bg: "bg-violet-500", text: "text-white", ring: "ring-violet-300", dot: "bg-violet-500", hex: "#8b5cf6" },
  rose: { bg: "bg-rose-500", text: "text-white", ring: "ring-rose-300", dot: "bg-rose-500", hex: "#f43f5e" },
  amber: { bg: "bg-amber-500", text: "text-white", ring: "ring-amber-300", dot: "bg-amber-500", hex: "#f59e0b" },
  cyan: { bg: "bg-cyan-500", text: "text-white", ring: "ring-cyan-300", dot: "bg-cyan-500", hex: "#06b6d4" },
  pink: { bg: "bg-pink-500", text: "text-white", ring: "ring-pink-300", dot: "bg-pink-500", hex: "#ec4899" },
  indigo: { bg: "bg-indigo-500", text: "text-white", ring: "ring-indigo-300", dot: "bg-indigo-500", hex: "#6366f1" },
};

const fallback = { bg: "bg-gray-500", text: "text-white", ring: "ring-gray-300", dot: "bg-gray-500", hex: "#6b7280" };

export function getColorStyles(color: string) {
  return colorStyles[color] || fallback;
}
