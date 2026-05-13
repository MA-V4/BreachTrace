"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp, Shield, AlertTriangle, Zap } from "lucide-react";
import type { BreachTimelineNode, BreachChainEdge } from "@/types/security";

const SEVERITY_STYLES = {
  critical: {
    dot: "bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.8)]",
    badge: "border-red-500/30 bg-red-500/10 text-red-400",
    glow: "hover:border-red-500/20",
    label: "Critical",
  },
  high: {
    dot: "bg-orange-400 shadow-[0_0_8px_rgba(251,146,60,0.6)]",
    badge: "border-orange-400/30 bg-orange-400/10 text-orange-400",
    glow: "hover:border-orange-400/20",
    label: "High",
  },
  medium: {
    dot: "bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.5)]",
    badge: "border-amber-400/30 bg-amber-400/10 text-amber-300",
    glow: "hover:border-amber-400/20",
    label: "Medium",
  },
  low: {
    dot: "bg-sky-400 shadow-[0_0_6px_rgba(56,189,248,0.5)]",
    badge: "border-sky-400/30 bg-sky-400/10 text-sky-300",
    glow: "hover:border-sky-400/20",
    label: "Low",
  },
};

const DATA_CLASS_LABELS: Record<string, string> = {
  email_addresses: "Emails",
  passwords: "Passwords",
  usernames: "Usernames",
  phone_numbers: "Phone numbers",
  physical_addresses: "Addresses",
  credit_cards: "Credit cards",
  social_security_numbers: "SSNs",
  ip_addresses: "IP addresses",
  dates_of_birth: "Dates of birth",
  security_questions: "Security Q&A",
  auth_tokens: "Auth tokens",
  government_ids: "Gov. IDs",
};

const LINK_TYPE_LABELS: Record<BreachChainEdge["linkType"], { label: string; icon: React.ReactNode; color: string }> = {
  password_reuse: {
    label: "Password reuse",
    icon: <Shield size={11} />,
    color: "text-red-400 border-red-400/20 bg-red-400/8",
  },
  credential_stuff: {
    label: "Credential stuffing",
    icon: <Zap size={11} />,
    color: "text-orange-400 border-orange-400/20 bg-orange-400/8",
  },
  data_enrichment: {
    label: "Data enrichment",
    icon: <Shield size={11} />,
    color: "text-amber-400 border-amber-400/20 bg-amber-400/8",
  },
  phishing: {
    label: "Phishing vector",
    icon: <AlertTriangle size={11} />,
    color: "text-rose-400 border-rose-400/20 bg-rose-400/8",
  },
};

interface ChainNodeProps {
  node: BreachTimelineNode;
  incomingEdges: BreachChainEdge[];
  outgoingEdges: BreachChainEdge[];
  isPivot: boolean;
  isFirst: boolean;
  isLast: boolean;
  /** Animate in with a delay (ms) */
  animDelay?: number;
}

export function ChainNode({
  node,
  incomingEdges,
  outgoingEdges,
  isPivot,
  isFirst,
  isLast,
  animDelay = 0,
}: ChainNodeProps) {
  const [expanded, setExpanded] = useState(false);
  const s = SEVERITY_STYLES[node.breach.severity];

  const year = new Date(node.breach.breachDate).getFullYear();
  const recordsFormatted = new Intl.NumberFormat("en-GB", { notation: "compact" }).format(
    node.breach.recordCount
  );

  const amplified = node.cumulativeRiskMultiplier > 1.15;

  return (
    <div
      className="chain-node-appear flex gap-5"
      style={{ animationDelay: `${animDelay}ms` }}
    >
      {/* ── Timeline spine ── */}
      <div className="flex flex-col items-center">
        {/* Top connector line */}
        <div
          className={`w-px flex-none transition-all duration-500 ${
            isFirst ? "h-4 opacity-0" : "h-4 bg-gradient-to-b from-transparent to-white/10"
          }`}
        />

        {/* Node dot */}
        <div className={`relative flex-none rounded-full ${s.dot} h-3 w-3 ring-2 ring-background`}>
          {isPivot && (
            <span className="absolute -inset-2 animate-ping rounded-full bg-red-500/30" />
          )}
        </div>

        {/* Bottom connector line */}
        <div
          className={`w-px flex-1 transition-all duration-500 ${
            isLast ? "opacity-0" : "bg-gradient-to-b from-white/10 to-transparent min-h-[2rem]"
          }`}
        />
      </div>

      {/* ── Node card ── */}
      <div
        className={`mb-4 flex-1 overflow-hidden rounded-2xl border border-white/[0.06] bg-white/[0.02] transition-all duration-300 ${s.glow} ${
          isPivot ? "border-red-500/15 bg-red-500/[0.03]" : ""
        }`}
      >
        {/* Card header */}
        <button
          onClick={() => setExpanded((e) => !e)}
          className="flex w-full items-start gap-4 p-5 text-left"
          aria-expanded={expanded}
        >
          {/* Year stamp */}
          <div className="flex-none">
            <span className="block text-xs font-bold tabular-nums text-slate-500">{year}</span>
          </div>

          {/* Main info */}
          <div className="flex-1 space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-base font-semibold text-white">{node.breach.name}</span>
              <span
                className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${s.badge}`}
              >
                {s.label}
              </span>
              {isPivot && (
                <span className="inline-flex items-center gap-1 rounded-full border border-red-500/30 bg-red-500/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-red-400">
                  <AlertTriangle size={9} /> Pivot
                </span>
              )}
              {amplified && (
                <span className="inline-flex items-center gap-1 rounded-full border border-orange-400/20 bg-orange-400/8 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-orange-400">
                  <Zap size={9} /> {node.cumulativeRiskMultiplier.toFixed(1)}× amplified
                </span>
              )}
            </div>
            <p className="text-sm leading-relaxed text-slate-400">{node.narrative}</p>
          </div>

          {/* Chevron */}
          <div className="flex-none text-slate-600 transition-transform duration-200">
            {expanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </div>
        </button>

        {/* ── Expanded detail ── */}
        {expanded && (
          <div className="border-t border-white/[0.04] px-5 pb-5 pt-4 space-y-4">
            {/* Stats row */}
            <div className="grid grid-cols-3 gap-3">
              {[
                ["Records exposed", recordsFormatted],
                ["Breach date", new Date(node.breach.breachDate).toLocaleDateString("en-GB", { month: "short", year: "numeric" })],
                ["Disclosed", new Date(node.breach.disclosedDate).toLocaleDateString("en-GB", { month: "short", year: "numeric" })],
              ].map(([label, val]) => (
                <div key={label} className="rounded-xl bg-black/20 p-3">
                  <p className="text-[10px] font-medium uppercase tracking-wider text-slate-500">{label}</p>
                  <p className="mt-0.5 text-sm font-semibold text-slate-200">{val}</p>
                </div>
              ))}
            </div>

            {/* Description */}
            <p className="text-sm leading-relaxed text-slate-400">{node.breach.description}</p>

            {/* Data classes */}
            <div>
              <p className="mb-2 text-[10px] font-semibold uppercase tracking-widest text-slate-500">Data exposed</p>
              <div className="flex flex-wrap gap-1.5">
                {node.breach.dataClasses.map((dc) => (
                  <span
                    key={dc}
                    className={`rounded-full border px-2.5 py-1 text-[11px] font-medium ${
                      dc === "passwords" || dc === "credit_cards" || dc === "social_security_numbers"
                        ? "border-red-500/20 bg-red-500/8 text-red-300"
                        : "border-white/8 bg-white/[0.03] text-slate-300"
                    }`}
                  >
                    {DATA_CLASS_LABELS[dc] ?? dc}
                  </span>
                ))}
              </div>
            </div>

            {/* Chain links */}
            {(incomingEdges.length > 0 || outgoingEdges.length > 0) && (
              <div>
                <p className="mb-2 text-[10px] font-semibold uppercase tracking-widest text-slate-500">
                  Chain links
                </p>
                <div className="space-y-1.5">
                  {incomingEdges.map((e) => {
                    const lt = LINK_TYPE_LABELS[e.linkType];
                    return (
                      <div
                        key={e.sourceBreachId}
                        className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs ${lt.color}`}
                      >
                        {lt.icon}
                        <span>
                          <strong>{e.sourceBreachId.split("-")[0]}</strong> → this breach via{" "}
                          <strong>{lt.label.toLowerCase()}</strong>{" "}
                          <span className="opacity-60">({Math.round(e.confidenceScore * 100)}% confidence)</span>
                        </span>
                      </div>
                    );
                  })}
                  {outgoingEdges.map((e) => {
                    const lt = LINK_TYPE_LABELS[e.linkType];
                    return (
                      <div
                        key={e.targetBreachId}
                        className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs ${lt.color}`}
                      >
                        {lt.icon}
                        <span>
                          This breach → <strong>{e.targetBreachId.split("-")[0]}</strong> via{" "}
                          <strong>{lt.label.toLowerCase()}</strong>
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}