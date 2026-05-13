"use client";

import { useState } from "react";
import { Card } from "@/components/Card";

type BreachResult = {
  success?: boolean;
  disabled?: boolean;
  message?: string;
  breaches?: any[];
  breachCount?: number;
  error?: string;
};

type PasswordResult = {
  success?: boolean;
  compromised?: boolean;
  breachCount?: number;
  privacyModel?: string;
  error?: string;
};

type PhishingResult = {
  success?: boolean;
  url?: string;
  submittedText?: string;
  extractedUrl?: string;
  unsafe?: boolean;
  riskScore?: number;
  reasons?: string[];
  googleSafeBrowsing?: {
    enabled?: boolean;
    unsafe?: boolean;
    matches?: any[];
  };
  error?: string;
};

function riskBadgeClass(score?: number) {
  const value = score ?? 0;

  if (value >= 80) return "border-red-500/40 bg-red-500/10 text-red-300";
  if (value >= 50) return "border-yellow-500/40 bg-yellow-500/10 text-yellow-300";
  return "border-emerald-500/40 bg-emerald-500/10 text-emerald-300";
}

function riskLabel(score?: number) {
  const value = score ?? 0;

  if (value >= 80) return "Critical";
  if (value >= 50) return "High";
  if (value >= 25) return "Medium";
  return "Low";
}

export default function CheckPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");

  const [breach, setBreach] = useState<BreachResult | null>(null);
  const [passwordResult, setPasswordResult] = useState<PasswordResult | null>(
    null
  );
  const [phishing, setPhishing] = useState<PhishingResult | null>(null);

  const [loading, setLoading] = useState(false);

  async function runSecurityCheck(e: React.FormEvent) {
    e.preventDefault();

    setLoading(true);
    setBreach(null);
    setPasswordResult(null);
    setPhishing(null);

    try {
      if (email) {
        const breachRes = await fetch("/api/check-breach", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ email }),
        });

        const breachJson = await breachRes.json();
        setBreach(breachJson);
      }

      if (password) {
        const passwordRes = await fetch("/api/check-password", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ password }),
        });

        const passwordJson = await passwordRes.json();
        setPasswordResult(passwordJson);
      }

      if (message) {
        const phishingRes = await fetch("/api/phishing", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ message }),
        });

        const phishingJson = await phishingRes.json();
        setPhishing(phishingJson);
      }
    } catch (error) {
      console.error(error);
      setBreach({
        success: false,
        error: "Unable to complete security check.",
      });
    } finally {
      setLoading(false);
    }
  }

  const breachItems = breach?.breaches ?? [];
  const breachRecommendations = breach?.disabled
    ? [
        "Email breach lookup is disabled in the free version.",
        "Use password exposure checking and phishing checks instead.",
      ]
    : [];

  const phishingReasons = phishing?.reasons ?? [];

  return (
    <div className="space-y-6">
      <Card>
        <h1 className="text-3xl font-bold text-white">Run security check</h1>

        <p className="mt-3 max-w-3xl text-slate-300">
          Check password compromise and phishing indicators using free live-data
          services. Email breach exposure is disabled because the HIBP breached
          account API requires a paid key.
        </p>

        <form onSubmit={runSecurityCheck} className="mt-6 space-y-5">
          <div>
            <label className="text-sm font-medium text-slate-300">
              Email address
            </label>
            <input
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="alex@example.com"
              className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none placeholder:text-slate-500 focus:border-cyan-400"
            />
          </div>

          <div>
            <label className="text-sm font-medium text-slate-300">
              Password check optional
            </label>
            <input
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              type="password"
              placeholder="Enter a password to check"
              className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none placeholder:text-slate-500 focus:border-cyan-400"
            />
          </div>

          <div>
            <label className="text-sm font-medium text-slate-300">
              Suspicious message / URL
            </label>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Paste a suspicious message or URL"
              rows={4}
              className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none placeholder:text-slate-500 focus:border-cyan-400"
            />
          </div>

          <button
            type="submit"
            disabled={loading || (!email && !password && !message)}
            className="rounded-xl bg-cyan-500 px-5 py-3 font-semibold text-slate-950 transition hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? "Running checks..." : "Run security check"}
          </button>
        </form>
      </Card>

      <div className="space-y-6">
        {breach && (
          <Card>
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="text-2xl font-bold text-white">
                  Breach Exposure
                </h2>
                <p className="text-slate-400">{email}</p>
              </div>

              <span className="rounded-full border border-slate-700 bg-slate-900 px-4 py-2 text-sm font-semibold text-slate-300">
                Free mode
              </span>
            </div>

            {breach.error && (
              <p className="mt-4 text-red-300">{breach.error}</p>
            )}

            {breach.disabled && (
              <div className="mt-5 rounded-2xl border border-yellow-500/30 bg-yellow-500/10 p-4">
                <p className="font-semibold text-yellow-200">
                  Email breach lookup disabled
                </p>
                <p className="mt-2 text-sm text-slate-300">
                  {breach.message}
                </p>
              </div>
            )}

            {breachItems.length > 0 && (
              <div className="mt-5 grid gap-3 md:grid-cols-2">
                {breachItems.map((item: any, index: number) => (
                  <div
                    key={item.id ?? item.Name ?? index}
                    className="rounded-2xl bg-white/5 p-4"
                  >
                    <p className="font-semibold text-white">
                      {item.name ?? item.Name ?? "Unknown breach"}
                    </p>
                    <p className="text-sm text-slate-400">
                      {item.breachDate ?? item.BreachDate ?? "Unknown date"}
                    </p>
                  </div>
                ))}
              </div>
            )}

            {breachRecommendations.length > 0 && (
              <ul className="mt-5 list-disc space-y-2 pl-5 text-sm text-slate-300">
                {breachRecommendations.map((rec) => (
                  <li key={rec}>{rec}</li>
                ))}
              </ul>
            )}
          </Card>
        )}

        {passwordResult && (
          <Card>
            <div className="flex items-center justify-between gap-4">
              <h2 className="text-2xl font-bold text-white">
                Password Exposure
              </h2>

              <span
                className={`rounded-full border px-4 py-2 text-sm font-semibold ${
                  passwordResult.compromised
                    ? "border-red-500/40 bg-red-500/10 text-red-300"
                    : "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
                }`}
              >
                {passwordResult.compromised ? "Compromised" : "Not Found"}
              </span>
            </div>

            {passwordResult.error ? (
              <p className="mt-3 text-red-300">{passwordResult.error}</p>
            ) : (
              <>
                <p className="mt-3 text-slate-300">
                  {passwordResult.compromised
                    ? `This password appears in ${
                        passwordResult.breachCount ?? 0
                      } known breach records.`
                    : "This password was not found in the checked breach corpus."}
                </p>

                <p className="mt-3 text-sm text-slate-400">
                  {passwordResult.privacyModel}
                </p>
              </>
            )}
          </Card>
        )}

        {phishing && (
          <Card>
            <div className="flex items-center justify-between gap-4">
              <h2 className="text-2xl font-bold text-white">
                Phishing Analysis
              </h2>

              <span
                className={`rounded-full border px-4 py-2 text-sm font-semibold ${riskBadgeClass(
                  phishing.riskScore
                )}`}
              >
                {riskLabel(phishing.riskScore)} · {phishing.riskScore ?? 0}/100
              </span>
            </div>

            {phishing.error ? (
              <p className="mt-3 text-red-300">{phishing.error}</p>
            ) : (
              <>
                <div className="mt-4 rounded-2xl bg-white/5 p-4">
                  <p className="text-sm text-slate-400">Extracted URL</p>
                  <p className="mt-1 break-all font-mono text-sm text-cyan-300">
                    {phishing.extractedUrl ?? phishing.url ?? "No URL detected"}
                  </p>
                </div>

                <div className="mt-5 space-y-3">
                  {phishingReasons.map((reason) => (
                    <div
                      key={reason}
                      className="rounded-2xl bg-white/5 p-4"
                    >
                      <p className="font-semibold text-white">
                        Detection signal
                      </p>
                      <p className="mt-1 text-sm text-slate-400">{reason}</p>
                    </div>
                  ))}
                </div>

                <div className="mt-5 rounded-2xl border border-slate-800 bg-slate-950 p-4">
                  <p className="font-semibold text-white">
                    Google Safe Browsing
                  </p>
                  <p className="mt-2 text-sm text-slate-300">
                    {phishing.googleSafeBrowsing?.enabled
                      ? phishing.googleSafeBrowsing.unsafe
                        ? "Google Safe Browsing flagged this URL as unsafe."
                        : "Google Safe Browsing did not flag this URL."
                      : "Google Safe Browsing is not enabled."}
                  </p>
                </div>
              </>
            )}
          </Card>
        )}

        {!breach && !passwordResult && !phishing && (
          <Card>
            <p className="text-slate-300">
              Run a scan to generate the exposure report.
            </p>
          </Card>
        )}
      </div>
    </div>
  );
}