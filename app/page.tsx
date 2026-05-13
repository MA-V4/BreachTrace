"use client";

import Link from "next/link";
import { ArrowRight, DatabaseZap, LockKeyhole, Radar, Shield, ChevronRight } from "lucide-react";
import { Card } from "@/components/Card";
import { useEffect, useRef, useState } from "react";

// Animated scan line component
function ScanPulse() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-3xl">
      <div className="scan-line" />
    </div>
  );
}

// Animated threat counter
function ThreatCounter({ value, label, color }: { value: string; label: string; color: string }) {
  return (
    <div className="group relative overflow-hidden rounded-2xl border border-white/5 bg-white/[0.02] p-5 transition-all duration-500 hover:border-sky-500/20 hover:bg-sky-500/[0.04]">
      <div className={`text-3xl font-bold tracking-tight ${color} tabular-nums`}>{value}</div>
      <div className="mt-1 text-xs font-medium uppercase tracking-widest text-slate-500">{label}</div>
      <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-sky-500/40 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
    </div>
  );
}

// Feature card with animated border
function FeatureCard({
  icon: Icon,
  title,
  description,
  index,
}: {
  icon: any;
  title: string;
  description: string;
  index: number;
}) {
  return (
    <div
      className="feature-card group relative overflow-hidden rounded-3xl border border-white/[0.06] bg-gradient-to-b from-white/[0.04] to-transparent p-7 transition-all duration-700 hover:border-sky-500/20"
      style={{ animationDelay: `${index * 120}ms` }}
    >
      {/* Corner glow */}
      <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-sky-500/10 opacity-0 blur-2xl transition-opacity duration-700 group-hover:opacity-100" />

      {/* Icon */}
      <div className="relative mb-6 inline-flex items-center justify-center rounded-2xl border border-sky-500/20 bg-sky-500/10 p-3">
        <Icon size={22} className="text-sky-400" strokeWidth={1.5} />
      </div>

      <h2 className="text-lg font-semibold tracking-tight text-white">{title}</h2>
      <p className="mt-3 text-sm leading-relaxed text-slate-400">{description}</p>

      <div className="mt-6 flex items-center gap-1.5 text-xs font-medium text-sky-500/70 opacity-0 transition-all duration-500 group-hover:opacity-100">
        <span>Learn more</span>
        <ChevronRight size={12} />
      </div>
    </div>
  );
}

// Animated background grid
function GridBackground() {
  return (
    <div className="pointer-events-none fixed inset-0 z-0">
      {/* Subtle grid */}
      <div
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: `
            linear-gradient(rgba(56,189,248,1) 1px, transparent 1px),
            linear-gradient(90deg, rgba(56,189,248,1) 1px, transparent 1px)
          `,
          backgroundSize: "72px 72px",
        }}
      />
      {/* Vignette */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_30%,#07111f_100%)]" />
    </div>
  );
}

// Breach demo card
function BreachDemoCard() {
  const [scanning, setScanning] = useState(false);
  const [done, setDone] = useState(false);

  const handleScan = () => {
    if (scanning || done) return;
    setScanning(true);
    setTimeout(() => {
      setScanning(false);
      setDone(true);
    }, 2200);
  };

  return (
    <div className="relative overflow-hidden rounded-3xl border border-white/[0.07] bg-gradient-to-b from-[#0d1b2e] to-[#09152290] p-6 shadow-[0_0_60px_rgba(0,0,0,0.6)]">
      <ScanPulse />

      {/* Header row */}
      <div className="mb-5 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-sky-400 opacity-60" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-sky-400" />
          </span>
          <span className="text-xs font-medium uppercase tracking-widest text-sky-400/80">Live analysis</span>
        </div>
        <span className="rounded-full border border-sky-500/20 bg-sky-500/10 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-widest text-sky-300">
          Demo
        </span>
      </div>

      {/* Email input row */}
      <div className="mb-5 rounded-2xl border border-white/[0.06] bg-black/20 px-4 py-3">
        <p className="mb-0.5 text-[10px] font-medium uppercase tracking-widest text-slate-500">Target address</p>
        <p className="font-mono text-sm text-sky-200">demo@breachtrace.dev</p>
      </div>

      {/* Stats grid */}
      <div className="mb-5 grid grid-cols-2 gap-3">
        <ThreatCounter
          value={done ? "Critical" : scanning ? "—" : "Critical"}
          label="Risk level"
          color="text-red-400"
        />
        <ThreatCounter
          value={done ? "3" : scanning ? "—" : "3"}
          label="Breaches"
          color="text-sky-300"
        />
        <ThreatCounter
          value={done ? "2018–24" : scanning ? "—" : "2018–24"}
          label="Date range"
          color="text-amber-400"
        />
        <ThreatCounter
          value={done ? "1 pwned" : scanning ? "—" : "1 pwned"}
          label="Passwords"
          color="text-orange-400"
        />
      </div>

      {/* Scan button */}
      <button
        onClick={handleScan}
        disabled={scanning}
        className="relative w-full overflow-hidden rounded-2xl bg-sky-500/10 border border-sky-500/20 py-3 text-sm font-semibold text-sky-300 transition-all duration-300 hover:bg-sky-500/20 hover:border-sky-400/30 disabled:opacity-60"
      >
        {scanning ? (
          <span className="flex items-center justify-center gap-2">
            <span className="h-3.5 w-3.5 animate-spin rounded-full border border-sky-400 border-t-transparent" />
            Scanning…
          </span>
        ) : done ? (
          <span className="flex items-center justify-center gap-2">
            <Shield size={14} />
            Scan complete
          </span>
        ) : (
          "Run demo scan"
        )}
        {/* shimmer */}
        {!scanning && !done && (
          <div className="pointer-events-none absolute inset-0 -translate-x-full animate-[shimmer_3s_ease_infinite] bg-gradient-to-r from-transparent via-sky-400/10 to-transparent" />
        )}
      </button>
    </div>
  );
}

export default function HomePage() {
  return (
    <>
      <GridBackground />

      <style>{`
        @keyframes shimmer { 0% { transform: translateX(-100%); } 100% { transform: translateX(200%); } }
        @keyframes fadeUp { from { opacity: 0; transform: translateY(24px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes scan { 0% { top: -4px; opacity: 0; } 10% { opacity: 1; } 90% { opacity: 1; } 100% { top: 100%; opacity: 0; } }

        .scan-line::after {
          content: '';
          position: absolute;
          left: 0; right: 0;
          height: 1px;
          background: linear-gradient(90deg, transparent, rgba(56,189,248,0.6), transparent);
          animation: scan 3s ease-in-out infinite;
          box-shadow: 0 0 12px rgba(56,189,248,0.4);
        }

        .hero-text { animation: fadeUp 0.8s ease both; }
        .hero-text-2 { animation: fadeUp 0.8s 0.1s ease both; }
        .hero-text-3 { animation: fadeUp 0.8s 0.2s ease both; }
        .hero-btns { animation: fadeUp 0.8s 0.3s ease both; }
        .demo-card { animation: fadeUp 0.8s 0.15s ease both; }
        .feature-card { animation: fadeUp 0.7s ease both; opacity: 0; animation-fill-mode: forwards; }

        .stat-bar {
          background: linear-gradient(90deg, rgba(56,189,248,0.15), rgba(56,189,248,0.04));
          border-left: 2px solid rgba(56,189,248,0.4);
        }

        /* Smooth glow on hero heading */
        .hero-glow {
          text-shadow: 0 0 80px rgba(56,189,248,0.12);
        }
      `}</style>

      <div className="relative z-10 space-y-16 py-8">

        {/* ── HERO ── */}
        <section className="grid gap-10 lg:grid-cols-[1fr_420px] lg:items-center">

          {/* Left: copy */}
          <div className="space-y-7">
            <div className="hero-text inline-flex items-center gap-2 rounded-full border border-sky-500/20 bg-sky-500/8 px-4 py-2 text-xs font-medium uppercase tracking-widest text-sky-400">
              <span className="h-1.5 w-1.5 rounded-full bg-sky-400" />
              Serverless security suite
            </div>

            <h1 className="hero-text-2 hero-glow max-w-xl text-[clamp(2.4rem,5vw,3.6rem)] font-bold leading-[1.08] tracking-tight text-white">
              Breach exposure.{" "}
              <span className="bg-gradient-to-r from-sky-300 via-sky-400 to-cyan-300 bg-clip-text text-transparent">
                Password risk.
              </span>{" "}
              Phishing signals.
            </h1>

            <p className="hero-text-3 max-w-lg text-base leading-relaxed text-slate-400">
              BreachTrace analyses compromise exposure and suspicious messages using explainable risk scoring with privacy-first, k-anonymous checks — no plain-text data ever leaves your browser.
            </p>

            {/* Stats row */}
            <div className="hero-text-3 flex flex-wrap gap-4">
              {[
                ["600M+", "breach records indexed"],
                ["k-anon", "password checks"],
                ["14", "phishing signal types"],
              ].map(([n, l]) => (
                <div key={n} className="stat-bar rounded-lg px-4 py-2.5">
                  <span className="block text-lg font-bold text-sky-300">{n}</span>
                  <span className="text-[11px] font-medium uppercase tracking-wider text-slate-500">{l}</span>
                </div>
              ))}
            </div>

            <div className="hero-btns flex flex-wrap items-center gap-3">
              <Link
                href="/check"
                className="group inline-flex items-center gap-2 rounded-2xl bg-sky-500 px-6 py-3.5 text-sm font-bold text-slate-950 shadow-[0_0_32px_rgba(56,189,248,0.25)] transition-all duration-300 hover:bg-sky-400 hover:shadow-[0_0_48px_rgba(56,189,248,0.35)]"
              >
                Run a scan
                <ArrowRight size={16} className="transition-transform duration-300 group-hover:translate-x-0.5" />
              </Link>
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2 rounded-2xl border border-white/10 bg-white/[0.03] px-6 py-3.5 text-sm font-semibold text-slate-300 transition-all duration-300 hover:border-white/20 hover:bg-white/[0.06] hover:text-white"
              >
                View dashboard
              </Link>
            </div>
          </div>

          {/* Right: animated demo card */}
          <div className="demo-card">
            <BreachDemoCard />
          </div>
        </section>

        {/* ── DIVIDER ── */}
        <div className="flex items-center gap-4">
          <div className="h-px flex-1 bg-gradient-to-r from-transparent via-white/8 to-transparent" />
          <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-600">Core capabilities</span>
          <div className="h-px flex-1 bg-gradient-to-r from-transparent via-white/8 to-transparent" />
        </div>

        {/* ── FEATURES ── */}
        <section className="grid gap-4 md:grid-cols-3">
          <FeatureCard
            index={0}
            icon={DatabaseZap}
            title="Breach intelligence"
            description="Mock breach index built on an extensible threat-feed pipeline architecture, ready for real HIBP or custom data sources."
          />
          <FeatureCard
            index={1}
            icon={LockKeyhole}
            title="Password risk"
            description="k-anonymity range queries against the Pwned Passwords API — your full password never leaves your device."
          />
          <FeatureCard
            index={2}
            icon={Radar}
            title="Phishing signals"
            description="Detects urgency cues, brand impersonation, suspicious URL patterns, and payment scam language with explainable scoring."
          />
        </section>

      </div>
    </>
  );
}