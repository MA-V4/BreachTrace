import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function riskBadgeClass(level: string) {
  switch (level) {
    case "Critical": return "bg-danger/15 text-red-300 border-danger/30";
    case "High": return "bg-orange-500/15 text-orange-300 border-orange-500/30";
    case "Medium": return "bg-warning/15 text-yellow-300 border-warning/30";
    default: return "bg-success/15 text-green-300 border-success/30";
  }
}
