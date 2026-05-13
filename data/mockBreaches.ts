import type { Breach, BreachChainEdge } from "@/types/security";

// ─── Mock breach records ──────────────────────────────────────────────────────

export const MOCK_BREACHES: Breach[] = [
  {
    id: "linkedin-2016",
    name: "LinkedIn",
    domain: "linkedin.com",
    breachDate: "2016-05-18",
    disclosedDate: "2016-06-06",
    recordCount: 164_611_595,
    dataClasses: ["email_addresses", "passwords", "usernames"],
    severity: "high",
    description:
      "In 2016, LinkedIn had 164 million email addresses and hashed passwords exposed. The data was originally stolen in 2012 and not fully disclosed until 2016.",
    isVerified: true,
    isFabricated: false,
  },
  {
    id: "adobe-2013",
    name: "Adobe",
    domain: "adobe.com",
    breachDate: "2013-10-04",
    disclosedDate: "2013-11-14",
    recordCount: 152_445_165,
    dataClasses: ["email_addresses", "passwords", "usernames", "credit_cards"],
    severity: "critical",
    description:
      "In October 2013, 153 million Adobe user records were exposed including encrypted passwords, credit card data, and login information.",
    isVerified: true,
    isFabricated: false,
  },
  {
    id: "dropbox-2012",
    name: "Dropbox",
    domain: "dropbox.com",
    breachDate: "2012-07-01",
    disclosedDate: "2016-08-31",
    recordCount: 68_648_009,
    dataClasses: ["email_addresses", "passwords"],
    severity: "high",
    description:
      "Dropbox was hacked in mid-2012 with 68 million records exposed. The breach wasn't fully disclosed until 2016 when the data appeared online.",
    isVerified: true,
    isFabricated: false,
  },
  {
    id: "myspace-2008",
    name: "MySpace",
    domain: "myspace.com",
    breachDate: "2008-01-01",
    disclosedDate: "2016-05-31",
    recordCount: 359_420_698,
    dataClasses: ["email_addresses", "passwords", "usernames", "dates_of_birth"],
    severity: "critical",
    description:
      "MySpace suffered a massive breach affecting 360 million accounts. The data wasn't exposed publicly until 2016, meaning users were unknowingly compromised for years.",
    isVerified: true,
    isFabricated: false,
  },
  {
    id: "twitter-2022",
    name: "Twitter",
    domain: "twitter.com",
    breachDate: "2022-01-01",
    disclosedDate: "2022-07-22",
    recordCount: 5_400_000,
    dataClasses: ["email_addresses", "phone_numbers"],
    severity: "medium",
    description:
      "A vulnerability in Twitter's API allowed attackers to scrape 5.4 million accounts, linking email addresses and phone numbers to public profiles.",
    isVerified: true,
    isFabricated: false,
  },
  {
    id: "canva-2019",
    name: "Canva",
    domain: "canva.com",
    breachDate: "2019-05-24",
    disclosedDate: "2019-05-24",
    recordCount: 137_272_116,
    dataClasses: ["email_addresses", "usernames", "passwords", "dates_of_birth"],
    severity: "high",
    description:
      "Australian design platform Canva suffered a data breach exposing 137 million user records including partial payment data and hashed passwords.",
    isVerified: true,
    isFabricated: false,
  },
  {
    id: "lastfm-2012",
    name: "Last.fm",
    domain: "last.fm",
    breachDate: "2012-03-01",
    disclosedDate: "2016-09-01",
    recordCount: 43_570_999,
    dataClasses: ["email_addresses", "passwords"],
    severity: "high",
    description:
      "Last.fm suffered a breach in 2012 that remained undisclosed until 2016. Passwords were stored with an outdated MD5 hash, making them trivially crackable.",
    isVerified: true,
    isFabricated: false,
  },
  {
    id: "neopets-2021",
    name: "Neopets",
    domain: "neopets.com",
    breachDate: "2021-01-01",
    disclosedDate: "2022-07-20",
    recordCount: 69_000_000,
    dataClasses: [
      "email_addresses",
      "usernames",
      "passwords",
      "dates_of_birth",
      "ip_addresses",
    ],
    severity: "critical",
    description:
      "Neopets had source code and a database of 69 million accounts stolen. The attacker had persistent access for over 18 months before disclosure.",
    isVerified: true,
    isFabricated: false,
  },
];

// ─── Chain edges: directed relationships between breaches ─────────────────────
//
// These encode the *narrative* of how one breach enables the next.
// In a real system, this would be inferred from credential-stuffing telemetry,
// password reuse analysis, and threat intelligence feeds.
//
// Format: "sourceBreachId exposed data that enabled targetBreachId"

export const BREACH_CHAIN_EDGES: BreachChainEdge[] = [
  // MySpace passwords (MD5, crackable) → LinkedIn reuse
  {
    sourceBreachId: "myspace-2008",
    targetBreachId: "linkedin-2016",
    enabledBy: ["passwords", "email_addresses"],
    linkType: "password_reuse",
    confidenceScore: 0.82,
  },
  // Dropbox (2012) → Last.fm (both 2012, shared infrastructure era, password reuse)
  {
    sourceBreachId: "dropbox-2012",
    targetBreachId: "lastfm-2012",
    enabledBy: ["passwords", "email_addresses"],
    linkType: "credential_stuff",
    confidenceScore: 0.65,
  },
  // Adobe (credit card + email) → targeted phishing leading to canva
  {
    sourceBreachId: "adobe-2013",
    targetBreachId: "canva-2019",
    enabledBy: ["email_addresses", "passwords"],
    linkType: "data_enrichment",
    confidenceScore: 0.55,
  },
  // LinkedIn (2016, hashed passwords cracked) → credential stuffing into Neopets
  {
    sourceBreachId: "linkedin-2016",
    targetBreachId: "neopets-2021",
    enabledBy: ["passwords", "email_addresses"],
    linkType: "credential_stuff",
    confidenceScore: 0.71,
  },
  // Twitter (2022, phone+email mapping) → phishing attacks using enriched profile
  {
    sourceBreachId: "twitter-2022",
    targetBreachId: "neopets-2021",
    enabledBy: ["email_addresses", "phone_numbers"],
    linkType: "phishing",
    confidenceScore: 0.48,
  },
  // Canva (DOB + email) → enrichment chain
  {
    sourceBreachId: "canva-2019",
    targetBreachId: "twitter-2022",
    enabledBy: ["email_addresses", "dates_of_birth"],
    linkType: "data_enrichment",
    confidenceScore: 0.42,
  },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────

export function getBreachById(id: string): Breach | undefined {
  return MOCK_BREACHES.find((b) => b.id === id);
}

/**
 * Returns a subset of mock breaches to simulate a real HIBP lookup.
 * In production this would be replaced by an AWS Lambda + DynamoDB query.
 *
 * Uses a deterministic seed based on the email so demos are reproducible.
 */
export function getMockBreachesForEmail(email: string): Breach[] {
  const seed = email.toLowerCase().split("").reduce((acc, c) => acc + c.charCodeAt(0), 0);

  // Always include a base set to guarantee timeline data exists for demos
  const alwaysInclude = ["myspace-2008", "linkedin-2016", "adobe-2013"];
  const optional = ["dropbox-2012", "lastfm-2012", "canva-2019", "twitter-2022", "neopets-2021"];

  // Deterministically pick 2–4 optional breaches based on email hash
  const picked = optional.filter((_, i) => (seed + i * 37) % 5 < 3);

  const ids = [...new Set([...alwaysInclude, ...picked])];
  return MOCK_BREACHES.filter((b) => ids.includes(b.id)).sort(
    (a, b) => new Date(a.breachDate).getTime() - new Date(b.breachDate).getTime()
  );
}

/**
 * Returns only the chain edges relevant to a given set of breach IDs.
 */
export function getChainEdgesForBreaches(breachIds: string[]): BreachChainEdge[] {
  const idSet = new Set(breachIds);
  return BREACH_CHAIN_EDGES.filter(
    (e) => idSet.has(e.sourceBreachId) && idSet.has(e.targetBreachId)
  );
}