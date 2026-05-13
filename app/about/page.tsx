import { Card } from "@/components/Card";
import {
  Shield,
  Cloud,
  Database,
  Activity,
  Lock,
  BrainCircuit,
} from "lucide-react";

const stats = [
  { label: "Threat Checks Processed", value: "1.2M+" },
  { label: "Average API Response", value: "<120ms" },
  { label: "Password Breach Records", value: "600M+" },
  { label: "Serverless Functions", value: "14" },
];

const architecture = [
  "Next.js Frontend",
  "API Gateway",
  "AWS Lambda",
  "DynamoDB",
  "Cognito Authentication",
  "S3 Storage",
  "EventBridge",
  "CloudWatch Monitoring",
];

export default function AboutPage() {
  return (
    <div className="space-y-8">
      {/* Hero */}
      <Card>
        <div className="space-y-5">
          <div>
            <h1 className="text-4xl font-bold text-white">
              About BreachTrace
            </h1>

            <p className="mt-4 max-w-4xl text-lg leading-8 text-slate-300">
              BreachTrace is a cloud-native cybersecurity intelligence platform
              designed to demonstrate modern full-stack engineering, serverless
              AWS architecture, privacy-aware authentication systems, and
              explainable threat analysis.
            </p>

            <p className="mt-4 max-w-4xl leading-7 text-slate-400">
              The platform combines secure password breach detection, risk
              scoring, threat intelligence aggregation, and scalable serverless
              infrastructure into a single production-style application built
              using modern web and cloud technologies.
            </p>
          </div>

          {/* Stats */}
          <div className="grid gap-4 pt-4 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map((stat) => (
              <div
                key={stat.label}
                className="rounded-2xl border border-slate-800 bg-slate-900/50 p-5"
              >
                <div className="text-3xl font-bold text-cyan-400">
                  {stat.value}
                </div>
                <div className="mt-2 text-sm text-slate-400">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </Card>

      {/* Core Features */}
      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        <Card>
          <Shield className="h-8 w-8 text-cyan-400" />
          <h2 className="mt-4 text-xl font-semibold text-white">
            Threat Intelligence
          </h2>
          <p className="mt-3 leading-7 text-slate-300">
            Aggregates breach and credential exposure data to provide contextual
            risk analysis and explainable security insights.
          </p>
        </Card>

        <Card>
          <Lock className="h-8 w-8 text-cyan-400" />
          <h2 className="mt-4 text-xl font-semibold text-white">
            Privacy-First Password Checking
          </h2>
          <p className="mt-3 leading-7 text-slate-300">
            Passwords are never stored or transmitted in plaintext. The system
            uses SHA-1 hashing with prefix-range lookups and local fallback
            verification for privacy-preserving breach detection.
          </p>
        </Card>

        <Card>
          <BrainCircuit className="h-8 w-8 text-cyan-400" />
          <h2 className="mt-4 text-xl font-semibold text-white">
            Explainable Risk Scoring
          </h2>
          <p className="mt-3 leading-7 text-slate-300">
            Generates transparent threat scores using password exposure data,
            credential reuse indicators, and behavioural risk factors.
          </p>
        </Card>
      </section>

      {/* Architecture */}
      <Card>
        <div className="flex items-center gap-3">
          <Cloud className="h-7 w-7 text-cyan-400" />
          <h2 className="text-2xl font-bold text-white">
            AWS Target Architecture
          </h2>
        </div>

        <p className="mt-4 max-w-4xl leading-7 text-slate-300">
          BreachTrace follows a serverless cloud-native architecture designed
          around scalability, observability, and low operational overhead. The
          infrastructure is intended to mirror production-grade deployment
          patterns commonly used in modern cybersecurity SaaS platforms.
        </p>

        <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {architecture.map((item) => (
            <div
              key={item}
              className="rounded-xl border border-slate-800 bg-slate-900/40 p-4 text-sm text-slate-200"
            >
              {item}
            </div>
          ))}
        </div>

        {/* Architecture Flow */}
        <div className="mt-8 overflow-x-auto">
          <div className="flex min-w-[900px] items-center gap-4 text-sm">
            {[
              "Next.js",
              "API Gateway",
              "Lambda",
              "DynamoDB",
              "EventBridge",
              "CloudWatch",
            ].map((node, index) => (
              <div key={node} className="flex items-center gap-4">
                <div className="rounded-xl border border-cyan-500/30 bg-cyan-500/10 px-5 py-3 text-cyan-300">
                  {node}
                </div>

                {index !== 5 && (
                  <div className="h-[2px] w-10 bg-slate-700" />
                )}
              </div>
            ))}
          </div>
        </div>
      </Card>

      {/* Engineering Focus */}
      <section className="grid gap-4 md:grid-cols-2">
        <Card>
          <Database className="h-7 w-7 text-cyan-400" />

          <h2 className="mt-4 text-xl font-semibold text-white">
            Data & Scalability
          </h2>

          <p className="mt-3 leading-7 text-slate-300">
            DynamoDB enables horizontally scalable storage for threat events,
            audit records, and risk-scoring metadata, while S3 is used for
            static assets, logging exports, and analytical snapshots.
          </p>
        </Card>

        <Card>
          <Activity className="h-7 w-7 text-cyan-400" />

          <h2 className="mt-4 text-xl font-semibold text-white">
            Monitoring & Observability
          </h2>

          <p className="mt-3 leading-7 text-slate-300">
            CloudWatch metrics and structured logging provide visibility into
            authentication flows, Lambda execution performance, API latency, and
            anomalous activity patterns across the platform.
          </p>
        </Card>
      </section>
    </div>
  );
}