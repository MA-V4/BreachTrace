"use client";

import { AlertTriangle, Clock, Link2, TrendingUp } from "lucide-react";
import type { BreachChain, RiskScore } from "@/types/security";

interface RiskChainSummaryProps {
  chain: BreachChain;
  riskScore: RiskScore;
}

const RISK_STYLES = {
  critical: {
    bar: "bg-red-500",
    glow: "shadow-[0_0_40px_rgba(239,68,68,0.15)]",
    border: "border-red-500/20",
    bg: "bg-red-500/[0.04]",
    label: "text-red-400",
    track: "bg-red-500/10",
  },
  high: {
    bar: "bg-orange-400",
    glow: "shadow-[0_0_40px_rgba(251,146,60,0.12)]",
    border: "border-orange-400/20",
    bg: "bg-orange-400/[0.03]",
    label: "text-orange-400",
    track: "bg-orange-400/10",
  },
  medium: {
    bar: "bg-amber-400",
    glow: "",
    border: "border-amber-400/20",
    bg: "bg-amber-400/[0.03]",
    label: "text-amber-300",
    track: "bg-amber-400/10",
  },
  low: {
    bar: "bg-sky-400",
    glow: "",
    border: "border-sky-400/20",
    bg: "bg-sky-400/[0.03]",
    label: "text-sky-300",
    track: "bg-sky-400/10",
  },
};

export function RiskChainSummary({ chain, riskScore }: RiskChainSummaryProps) {
  const s = RISK_STYLES[riskScore.label];

  return (
    <div
      className={`rounded-3xl border p-6 ${s.border} ${s.bg} ${s.glow} space-y-6`}
    >
      {/* ── Top: score + story ── */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:gap-8">
        {/* Score dial */}
        <div className="flex-none text-center">
          <div className="relative inline-flex items-center justify-center">
            <svg width="88" height="88" viewBox="0 0 88 88" className="-rotate-90">
              {/* Track */}
              <circle
                cx="44" cy="44" r="36"
                fill="none"
                stroke="rgba(255,255,255,0.05)"
                strokeWidth="6"
              />
              {/* Fill */}
              <circle
                cx="44" cy="44" r="36"
                fill="none"
                strokeWidth="6"
                strokeLinecap="round"
                className={`transition-all duration-1000 ${
                  riskScore.label === "critical"
                    ? "stroke-red-500"
                    : riskScore.label === "high"
                    ? "stroke-orange-400"
                    : riskScore.label === "medium"
                    ? "stroke-amber-400"
                    : "stroke-sky-400"
                }`}
                strokeDasharray={`${(riskScore.overall / 100) * 226} 226`}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className={`text-2xl font-bold tabular-nums ${s.label}`}>
                {riskScore.overall}
              </span>
              <span className="text-[9px] font-semibold uppercase tracking-widest text-slate-500">
                / 100
              </span>
            </div>
          </div>
          <p className={`mt-1 text-xs font-bold uppercase tracking-widest ${s.label}`}>
            {riskScore.label}
          </p>
        </div>

        {/* Story text */}
        <div className="flex-1 space-y-3">
          <p className="text-sm leading-relaxed text-slate-300">{chain.storySummary}</p>

          {/* Quick stats */}
          <div className="flex flex-wrap gap-4 pt-1">
            {[
              {
                icon: <Clock size={13} className="text-slate-500" />,
                label: `${Math.round(chain.exposureSpanYears)} yrs of exposure`,
              },
              {
                icon: <Link2 size={13} className="text-slate-500" />,
                label: `${chain.edges.length} chain link${chain.edges.length !== 1 ? "s" : ""}`,
              },
              {
                icon: <TrendingUp size={13} className="text-slate-500" />,
                label: `Up to ${Math.max(...chain.nodes.map((n) => n.cumulativeRiskMultiplier)).toFixed(1)}× amplification`,
              },
              {
                icon: <AlertTriangle size={13} className="text-slate-500" />,
                label: `${chain.nodes.length} breach${chain.nodes.length !== 1 ? "es" : ""} total`,
              },
            ].map(({ icon, label }) => (
              <div key={label} className="flex items-center gap-1.5 text-xs text-slate-400">
                {icon}
                <span>{label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Breakdown bars ── */}
      <div className="space-y-3 border-t border-white/[0.04] pt-4">
        <p className="text-[10px] font-semibold uppercase tracking-widest text-slate-500">
          Risk breakdown
        </p>
        {riskScore.breakdown.map((item) => (
          <div key={item.factor} className="space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-300">{item.factor}</span>
              <span className="text-xs tabular-nums text-slate-500">
                {item.score}/{item.maxScore}
              </span>
            </div>
            {/* Track */}
            <div className={`h-1.5 w-full rounded-full ${s.track}`}>
              <div
                className={`h-full rounded-full transition-all duration-700 ${s.bar}`}
                style={{ width: `${(item.score / item.maxScore) * 100}%` }}
              />
            </div>
            <p className="text-[11px] text-slate-500">{item.explanation}</p>
          </div>
        ))}
      </div>
    </div>
  );
}