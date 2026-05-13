// ─── Core breach record ───────────────────────────────────────────────────────

export type BreachSeverity = "low" | "medium" | "high" | "critical";

export type DataClass =
  | "email_addresses"
  | "passwords"
  | "usernames"
  | "phone_numbers"
  | "physical_addresses"
  | "credit_cards"
  | "social_security_numbers"
  | "ip_addresses"
  | "dates_of_birth"
  | "security_questions"
  | "auth_tokens"
  | "government_ids";

export interface Breach {
  id: string;
  name: string;
  domain: string;
  breachDate: string;         // ISO date string
  disclosedDate: string;      // when the breach became public
  recordCount: number;
  dataClasses: DataClass[];
  severity: BreachSeverity;
  description: string;
  isVerified: boolean;
  isFabricated: boolean;
  logoUrl?: string;
}

// ─── Breach chain (Option 3 core model) ──────────────────────────────────────

/**
 * A directed edge in the breach chain graph.
 * "sourceBreachId exposed dataClasses which likely enabled targetBreachId"
 */
export interface BreachChainEdge {
  sourceBreachId: string;
  targetBreachId: string;
  /** What data from the source enabled the next breach */
  enabledBy: DataClass[];
  /**
   * The type of link between these two breaches:
   *   password_reuse   — same/similar password appeared in a later breach
   *   credential_stuff — automated login attack using prior credentials
   *   data_enrichment  — attacker combined datasets to build a richer profile
   *   phishing         — prior PII used to craft a targeted phishing attack
   */
  linkType: "password_reuse" | "credential_stuff" | "data_enrichment" | "phishing";
  confidenceScore: number;    // 0–1, how confident we are in this link
}

/**
 * A single node in the user's personalised breach timeline.
 * Wraps a Breach with chain metadata and a computed narrative.
 */
export interface BreachTimelineNode {
  breach: Breach;
  /** Position in the ordered timeline (0 = first/oldest) */
  timelineIndex: number;
  /** IDs of breaches this one directly enabled */
  ledTo: string[];
  /** IDs of breaches that made this one worse / enabled it */
  enabledBy: string[];
  /** Human-readable one-line narrative for this node */
  narrative: string;
  /** Compounding risk multiplier at this point in the chain (1.0 = baseline) */
  cumulativeRiskMultiplier: number;
}

/**
 * The complete breach chain for one email address.
 * This is what the timeline page visualises.
 */
export interface BreachChain {
  email: string;
  nodes: BreachTimelineNode[];
  edges: BreachChainEdge[];
  /** Overall compounded risk score 0–100 */
  chainRiskScore: number;
  /** Plain-English summary of the full chain story */
  storySummary: string;
  /** Earliest breach date in chain */
  firstBreachDate: string;
  /** Most recent breach date in chain */
  lastBreachDate: string;
  /** How many years of exposure this chain spans */
  exposureSpanYears: number;
  /** Key inflection point — the breach that caused the most downstream damage */
  pivotBreachId: string | null;
}

// ─── Risk scoring ─────────────────────────────────────────────────────────────

export interface RiskScore {
  overall: number;                // 0–100
  label: BreachSeverity;
  breachExposure: number;         // sub-score
  passwordRisk: number;           // sub-score
  dataClassRisk: number;          // sub-score
  chainAmplification: number;     // multiplier from chain links
  breakdown: RiskBreakdownItem[];
}

export interface RiskBreakdownItem {
  factor: string;
  score: number;
  maxScore: number;
  explanation: string;
}

// ─── Password check ───────────────────────────────────────────────────────────

export interface PasswordCheckResult {
  isPwned: boolean;
  occurrences: number;
  riskLabel: "safe" | "low" | "medium" | "high" | "critical";
  advice: string;
}

// ─── Phishing analysis ────────────────────────────────────────────────────────

export type PhishingSignalType =
  | "urgency"
  | "impersonation"
  | "suspicious_url"
  | "payment_scam"
  | "credential_harvest"
  | "prize_scam"
  | "threat_coercion";

export interface PhishingSignal {
  type: PhishingSignalType;
  matched: string;      // the snippet that triggered this signal
  weight: number;       // contribution to overall phishing score
  explanation: string;
}

export interface PhishingAnalysis {
  score: number;        // 0–100
  label: "safe" | "suspicious" | "likely_phishing" | "definite_phishing";
  signals: PhishingSignal[];
  verdict: string;      // one-sentence human-readable verdict
}

// ─── API response shapes ──────────────────────────────────────────────────────

export interface BreachCheckResponse {
  email: string;
  breaches: Breach[];
  chain: BreachChain;
  riskScore: RiskScore;
  checkedAt: string;    // ISO timestamp
}

export interface PasswordCheckResponse {
  result: PasswordCheckResult;
  checkedAt: string;
}

export interface PhishingCheckResponse {
  result: PhishingAnalysis;
  checkedAt: string;
}