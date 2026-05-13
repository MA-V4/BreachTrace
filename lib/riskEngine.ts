import type {
  Breach,
  BreachChain,
  BreachChainEdge,
  BreachTimelineNode,
  DataClass,
  RiskScore,
  RiskBreakdownItem,
} from "@/types/security";

// ─── Data-class risk weights ──────────────────────────────────────────────────

const DATA_CLASS_WEIGHTS: Record<DataClass, number> = {
  social_security_numbers: 10,
  credit_cards: 9,
  government_ids: 9,
  passwords: 8,
  auth_tokens: 8,
  security_questions: 7,
  dates_of_birth: 6,
  phone_numbers: 5,
  physical_addresses: 5,
  ip_addresses: 3,
  usernames: 3,
  email_addresses: 2,
};

const SEVERITY_BASE: Record<Breach["severity"], number> = {
  critical: 30,
  high: 20,
  medium: 12,
  low: 5,
};

const LINK_TYPE_AMPLIFIERS: Record<BreachChainEdge["linkType"], number> = {
  password_reuse: 1.45,
  credential_stuff: 1.35,
  data_enrichment: 1.2,
  phishing: 1.25,
};

// ─── Individual breach score ──────────────────────────────────────────────────

function scoreOneBreach(breach: Breach): number {
  const base = SEVERITY_BASE[breach.severity];
  const dataScore = breach.dataClasses.reduce(
    (sum, dc) => sum + (DATA_CLASS_WEIGHTS[dc] ?? 2),
    0
  );
  // Normalise data score to 0–30 range
  const normData = Math.min(30, dataScore * 1.5);
  // Recency multiplier: older breaches decay slowly
  const ageYears =
    (Date.now() - new Date(breach.breachDate).getTime()) / (1000 * 60 * 60 * 24 * 365);
  const recencyMultiplier = Math.max(0.5, 1 - ageYears * 0.03);

  return (base + normData) * recencyMultiplier;
}

// ─── Chain traversal (BFS-based compounding) ─────────────────────────────────

/**
 * Walks the directed breach chain graph and assigns a cumulative risk
 * multiplier to each node. A node reached via high-confidence edges from
 * high-severity parents gets a significantly amplified score.
 */
function computeChainMultipliers(
  nodes: BreachTimelineNode[],
  edges: BreachChainEdge[]
): Map<string, number> {
  const multipliers = new Map<string, number>();
  const nodeMap = new Map(nodes.map((n) => [n.breach.id, n]));

  // Process nodes in chronological order (earliest first)
  for (const node of nodes) {
    const id = node.breach.id;
    // Find all edges pointing TO this node
    const incomingEdges = edges.filter((e) => e.targetBreachId === id);

    if (incomingEdges.length === 0) {
      multipliers.set(id, 1.0);
    } else {
      let multiplier = 1.0;
      for (const edge of incomingEdges) {
        const parentMultiplier = multipliers.get(edge.sourceBreachId) ?? 1.0;
        const linkAmp = LINK_TYPE_AMPLIFIERS[edge.linkType];
        // Confidence-weighted amplification from each parent
        multiplier += (linkAmp - 1) * edge.confidenceScore * parentMultiplier;
      }
      multipliers.set(id, Math.min(3.5, multiplier)); // cap at 3.5×
    }
  }

  return multipliers;
}

// ─── Narrative generation ─────────────────────────────────────────────────────

const LINK_NARRATIVES: Record<BreachChainEdge["linkType"], (src: string, tgt: string) => string> = {
  password_reuse: (src, tgt) =>
    `A password exposed in the ${src} breach was likely reused on ${tgt}, giving attackers immediate access.`,
  credential_stuff: (src, tgt) =>
    `Credentials from ${src} were likely fed into automated tools that successfully logged into ${tgt}.`,
  data_enrichment: (src, tgt) =>
    `Profile data from ${src} was combined with other sources, helping attackers target ${tgt} accounts more precisely.`,
  phishing: (src, tgt) =>
    `Personal details from ${src} were used to craft convincing phishing messages that compromised ${tgt} accounts.`,
};

function nodeNarrative(
  breach: Breach,
  incomingEdges: BreachChainEdge[],
  outgoingEdges: BreachChainEdge[],
  allBreaches: Breach[]
): string {
  if (incomingEdges.length === 0 && outgoingEdges.length === 0) {
    return `Your ${breach.name} account was exposed, leaking ${breach.dataClasses.slice(0, 2).join(" and ")}.`;
  }

  if (incomingEdges.length === 0) {
    return `The chain begins here. ${breach.name} exposed your ${breach.dataClasses.includes("passwords") ? "password hash" : "account data"}, which attackers later leveraged.`;
  }

  const sources = incomingEdges
    .map((e) => allBreaches.find((b) => b.id === e.sourceBreachId)?.name ?? e.sourceBreachId)
    .join(" and ");

  if (outgoingEdges.length > 0) {
    return `Data from ${sources} fed into this ${breach.name} breach, and the exposure continued downstream — compounding your risk further.`;
  }

  return `Data from ${sources} ultimately contributed to this ${breach.name} exposure, widening your attack surface.`;
}

// ─── Chain story summary ──────────────────────────────────────────────────────

function buildStorySummary(chain: Omit<BreachChain, "storySummary">): string {
  const { nodes, edges, exposureSpanYears, chainRiskScore } = chain;
  const pivot = nodes.find((n) => n.breach.id === chain.pivotBreachId);

  const riskLabel =
    chainRiskScore >= 75
      ? "critically high"
      : chainRiskScore >= 50
      ? "high"
      : chainRiskScore >= 25
      ? "moderate"
      : "low";

  const pivotLine = pivot
    ? ` The most damaging single event was the ${pivot.breach.name} breach — it created the most downstream exposure in your chain.`
    : "";

  const chainLine =
    edges.length > 0
      ? ` These breaches are linked: attackers can chain the data together to escalate their access over time.`
      : "";

  return `Over ${Math.round(exposureSpanYears)} years, your email appeared in ${nodes.length} data breach${nodes.length !== 1 ? "es" : ""}, resulting in a ${riskLabel} compounded risk score of ${chainRiskScore}/100.${pivotLine}${chainLine}`;
}

// ─── Main exports ─────────────────────────────────────────────────────────────

/**
 * Builds the full BreachChain model from a list of breaches and edges.
 * This is the core Option 3 function — it transforms flat breach data
 * into a richly annotated, narrativised chain.
 */
export function buildBreachChain(
  email: string,
  breaches: Breach[],
  edges: BreachChainEdge[]
): BreachChain {
  // Sort chronologically
  const sorted = [...breaches].sort(
    (a, b) => new Date(a.breachDate).getTime() - new Date(b.breachDate).getTime()
  );

  // Build preliminary nodes
  const prelimNodes: BreachTimelineNode[] = sorted.map((breach, i) => ({
    breach,
    timelineIndex: i,
    ledTo: edges.filter((e) => e.sourceBreachId === breach.id).map((e) => e.targetBreachId),
    enabledBy: edges.filter((e) => e.targetBreachId === breach.id).map((e) => e.sourceBreachId),
    narrative: "",
    cumulativeRiskMultiplier: 1.0,
  }));

  // Compute multipliers via chain traversal
  const multipliers = computeChainMultipliers(prelimNodes, edges);

  // Build final nodes with narratives and multipliers
  const nodes: BreachTimelineNode[] = prelimNodes.map((node) => ({
    ...node,
    cumulativeRiskMultiplier: multipliers.get(node.breach.id) ?? 1.0,
    narrative: nodeNarrative(
      node.breach,
      edges.filter((e) => e.targetBreachId === node.breach.id),
      edges.filter((e) => e.sourceBreachId === node.breach.id),
      breaches
    ),
  }));

  // Overall chain risk score
  const rawScores = nodes.map((n) => scoreOneBreach(n.breach) * n.cumulativeRiskMultiplier);
  const totalRaw = rawScores.reduce((a, b) => a + b, 0);
  const chainRiskScore = Math.min(100, Math.round(totalRaw / Math.max(1, nodes.length) * 1.5));

  // Find pivot breach (highest amplified score)
  const pivotIndex = rawScores.indexOf(Math.max(...rawScores));
  const pivotBreachId = nodes[pivotIndex]?.breach.id ?? null;

  // Date range
  const dates = sorted.map((b) => new Date(b.breachDate).getTime());
  const firstBreachDate = sorted[0]?.breachDate ?? "";
  const lastBreachDate = sorted[sorted.length - 1]?.breachDate ?? "";
  const exposureSpanYears =
    dates.length > 1 ? (Math.max(...dates) - Math.min(...dates)) / (1000 * 60 * 60 * 24 * 365) : 0;

  const partial = {
    email,
    nodes,
    edges,
    chainRiskScore,
    storySummary: "",
    firstBreachDate,
    lastBreachDate,
    exposureSpanYears,
    pivotBreachId,
  };

  return {
    ...partial,
    storySummary: buildStorySummary(partial),
  };
}

/**
 * Computes a detailed risk score breakdown for display in the dashboard.
 */
export function computeRiskScore(chain: BreachChain): RiskScore {
  const { nodes, chainRiskScore } = chain;

  const breachExposure = Math.min(40, nodes.length * 8);
  const passwordRisk = nodes.some((n) => n.breach.dataClasses.includes("passwords")) ? 25 : 0;
  const dataClassRisk = Math.min(
    20,
    nodes.flatMap((n) => n.breach.dataClasses).reduce((sum, dc) => sum + (DATA_CLASS_WEIGHTS[dc] ?? 2), 0) / 4
  );
  const chainAmplification = Math.max(
    1,
    nodes.reduce((max, n) => Math.max(max, n.cumulativeRiskMultiplier), 1)
  );

  const breakdown: RiskBreakdownItem[] = [
    {
      factor: "Breach count",
      score: breachExposure,
      maxScore: 40,
      explanation: `${nodes.length} breach${nodes.length !== 1 ? "es" : ""} found across your email address`,
    },
    {
      factor: "Password exposure",
      score: passwordRisk,
      maxScore: 25,
      explanation: passwordRisk > 0 ? "Password hashes were exposed in at least one breach" : "No password hashes found in your breaches",
    },
    {
      factor: "Data sensitivity",
      score: Math.round(dataClassRisk),
      maxScore: 20,
      explanation: "Weighted score based on the types of data exposed across all breaches",
    },
    {
      factor: "Chain amplification",
      score: Math.round((chainAmplification - 1) * 10),
      maxScore: 15,
      explanation: `Your breaches are linked — exposure compounds by up to ${chainAmplification.toFixed(1)}×`,
    },
  ];

  const overall = chainRiskScore;
  const label =
    overall >= 75 ? "critical" : overall >= 50 ? "high" : overall >= 25 ? "medium" : "low";

  return {
    overall,
    label,
    breachExposure,
    passwordRisk,
    dataClassRisk: Math.round(dataClassRisk),
    chainAmplification,
    breakdown,
  };
}