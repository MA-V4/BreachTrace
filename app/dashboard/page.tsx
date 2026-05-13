"use client";

import { useState } from "react";
import { Card } from "@/components/Card";

type BreachResponse = {
  success: boolean;
  disabled?: boolean;
  found?: boolean;
  breachCount?: number;
  breaches?: any[];
  message?: string;
  error?: string;
  chain?: {
    nodes?: any[];
    summary?: any;
  };
};

export default function DashboardPage() {
  const [email, setEmail] = useState("");
  const [data, setData] = useState<BreachResponse | null>(null);
  const [loading, setLoading] = useState(false);

  const nodes = data?.chain?.nodes ?? [];
  const selectedNode = null;

  async function runSearch(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setData(null);

    try {
      const res = await fetch("/api/check-breach", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email }),
      });

      const json = await res.json();
      setData(json);
    } catch {
      setData({
        success: false,
        error: "Unable to run dashboard trace.",
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <h1 className="text-3xl font-bold text-white">
          BreachTrace Dashboard
        </h1>

        <p className="mt-3 max-w-3xl text-slate-300">
          Run a security trace against available free checks. Email breach lookup
          is currently disabled because the Have I Been Pwned account breach API
          requires a paid API key.
        </p>

        <form onSubmit={runSearch} className="mt-6 flex max-w-2xl gap-3">
          <input
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter email address"
            className="flex-1 rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none placeholder:text-slate-500 focus:border-cyan-400"
          />

          <button
            type="submit"
            disabled={loading || !email}
            className="rounded-xl bg-cyan-500 px-5 py-3 font-semibold text-slate-950 transition hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? "Tracing..." : "Run Trace"}
          </button>
        </form>
      </Card>

      {data?.error && (
        <Card>
          <h2 className="text-xl font-semibold text-red-400">Trace Error</h2>
          <p className="mt-2 text-slate-300">{data.error}</p>
        </Card>
      )}

      {data?.disabled && (
        <Card>
          <h2 className="text-xl font-semibold text-yellow-300">
            Email Breach Lookup Disabled
          </h2>

          <p className="mt-3 text-slate-300">
            {data.message ||
              "Email breach lookups are disabled in the free version of BreachTrace."}
          </p>

          <div className="mt-5 rounded-xl border border-slate-800 bg-slate-950 p-4">
            <h3 className="font-semibold text-white">
              Free checks still available
            </h3>

            <ul className="mt-3 list-disc space-y-2 pl-5 text-slate-300">
              <li>Password exposure checking using the free HIBP range API.</li>
              <li>Unsafe URL scanning using Google Safe Browsing.</li>
              <li>Local phishing heuristics and risk scoring.</li>
            </ul>
          </div>
        </Card>
      )}

      {!data?.disabled && data?.success && (
        <section className="grid gap-4 md:grid-cols-3">
          <Card>
            <p className="text-sm text-slate-400">Breaches Found</p>
            <p className="mt-2 text-3xl font-bold text-white">
              {data.breachCount ?? 0}
            </p>
          </Card>

          <Card>
            <p className="text-sm text-slate-400">Chain Nodes</p>
            <p className="mt-2 text-3xl font-bold text-white">
              {nodes.length}
            </p>
          </Card>

          <Card>
            <p className="text-sm text-slate-400">Status</p>
            <p className="mt-2 text-3xl font-bold text-white">
              {data.found ? "Exposed" : "Clear"}
            </p>
          </Card>
        </section>
      )}

      {nodes.length > 0 && (
        <Card>
          <h2 className="text-xl font-semibold text-white">Risk Chain</h2>

          <div className="mt-4 space-y-3">
            {nodes.map((node: any, index: number) => (
              <div
                key={node?.breach?.id ?? index}
                className="rounded-xl border border-slate-800 bg-slate-950 p-4"
              >
                <h3 className="font-semibold text-white">
                  {node?.breach?.name ?? "Unknown Breach"}
                </h3>

                <p className="mt-2 text-sm text-slate-400">
                  {node?.breach?.description ??
                    "No description available for this breach."}
                </p>
              </div>
            ))}
          </div>
        </Card>
      )}

      {data && !data.disabled && nodes.length === 0 && !data.error && (
        <Card>
          <h2 className="text-xl font-semibold text-white">
            No Risk Chain Available
          </h2>

          <p className="mt-2 text-slate-300">
            No breach chain data was returned. This is expected if the free
            version is being used without paid email breach lookup access.
          </p>
        </Card>
      )}
    </div>
  );
}