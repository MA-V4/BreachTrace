import { cn } from "@/lib/utils";

export function Card({ className, children }: { className?: string; children: React.ReactNode }) {
  return <section className={cn("rounded-3xl border border-white/10 bg-panel/80 p-6 shadow-glow", className)}>{children}</section>;
}
