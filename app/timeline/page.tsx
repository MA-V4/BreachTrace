"use client";

import { useState } from "react";
import { ArrowLeft, Search, Shield } from "lucide-react";
import Link from "next/link";
import { BreachTimeline } from "@/components/BreachTimeline";
import { RiskChainSummary } from "@/components/RiskChainSummary";
import type { BreachCheckResponse } from "@/types/security";

type PageState = "idle" | "loading" | "done" | "error";

export default function TimelinePage() {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<PageState>("idle");
  const [data, setData] = useState<BreachCheckResponse | null>(null);
  const [errorMsg, setErrorMsg] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;

    setState("loading");
    setData(null);
    setErrorMsg("");

    try {
      const res = await fetch("/api/check-breach", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error ?? "Something went wrong");
      }

      const json: BreachCheckResponse = await res.json();
      setData(json);
      setState("done");
    } catch (err: any) {
      setErrorMsg(err.message ?? "Unknown error");
      setState("error");
    }
  }

  return (
    <div className="mx-auto max-w-2xl space-y-8 py-8">

      {/* ── Back link ── */}
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-sm text-slate-500 transition-colors hover:text-slate-300"
      >
        <ArrowLeft size={14} />
        Back home
      </Link>

      {/* ── Page header ── */}
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight text-white">
          Breach chain timeline
        </h1>
        <p className="text-slate-400">
          Enter an email address to trace how your exposures connect over time — and how each breach amplifies the risk of the next.
        </p>
      </div>

      {/* ── Search form ── */}
      <form onSubmit={handleSubmit} className="flex gap-3">
        <div className="relative flex-1">
          <Search
            size={16}
            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
          />
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            autoComplete="email"
            className="h-12 w-full rounded-2xl border border-white/8 bg-white/[0.03] pl-10 pr-4 text-sm text-slate-200 placeholder:text-slate-600 focus:border-sky-500/40 focus:outline-none focus:ring-2 focus:ring-sky-500/10"
          />
        </div>
        <button
          type="submit"
          disabled={state === "loading" || !email.trim()}
          className="inline-flex h-12 items-center gap-2 rounded-2xl bg-sky-500 px-6 text-sm font-bold text-slate-950 shadow-[0_0_24px_rgba(56,189,248,0.2)] transition-all hover:bg-sky-400 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {state === "loading" ? (
            <>
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-slate-950 border-t-transparent" />
              Tracing…
            </>
          ) : (
            <>
              <Shield size={15} />
              Trace chain
            </>
          )}
        </button>
      </form>

      {/* ── Error ── */}
      {state === "error" && (
        <div className="rounded-2xl border border-red-500/20 bg-red-500/8 px-5 py-4 text-sm text-red-300">
          {errorMsg}
        </div>
      )}

      {/* ── Loading skeleton ── */}
      {state === "loading" && (
        <div className="space-y-4 animate-pulse">
          <div className="h-48 rounded-3xl bg-white/[0.03]" />
          <div className="h-32 rounded-2xl bg-white/[0.02]" />
          <div className="h-24 rounded-2xl bg-white/[0.02]" />
        </div>
      )}

      {/* ── Results ── */}
      {state === "done" && data && (
        <div className="space-y-8">
          {/* Zero breaches */}
          {data.breaches.length === 0 ? (
            <div className="rounded-3xl border border-green-500/20 bg-green-500/[0.04] px-6 py-8 text-center">
              <Shield size={32} className="mx-auto mb-3 text-green-400" />
              <p className="text-lg font-semibold text-green-300">No breaches found</p>
              <p className="mt-1 text-sm text-slate-400">
                {data.email} doesn't appear in our mock breach index.
              </p>
            </div>
          ) : (
            <>
              {/* Narrative summary card */}
              <RiskChainSummary chain={data.chain} riskScore={data.riskScore} />

              {/* Timeline section header */}
              <div className="flex items-center gap-4">
                <div className="h-px flex-1 bg-gradient-to-r from-transparent via-white/8 to-transparent" />
                <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-600">
                  Breach chain · oldest → newest
                </span>
                <div className="h-px flex-1 bg-gradient-to-r from-transparent via-white/8 to-transparent" />
              </div>

              {/* The timeline itself */}
              <BreachTimeline chain={data.chain} />

              {/* Footer note */}
              <p className="text-center text-xs text-slate-600">
                Chain links are inferred from temporal correlation, password reuse patterns,
                and threat-feed data. Confidence scores indicate the strength of each link.
              </p>
            </>
          )}
        </div>
      )}
    </div>
  );
}