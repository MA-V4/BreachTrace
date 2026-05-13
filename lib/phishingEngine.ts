export type PhishingResult = {
  unsafe: boolean;
  riskScore: number;
  reasons: string[];
  googleSafeBrowsing: {
    enabled: boolean;
    unsafe: boolean;
    matches: unknown[];
  };
};

function localUrlHeuristics(url: string) {
  const reasons: string[] = [];
  let score = 0;

  let parsed: URL;

  try {
    parsed = new URL(url);
  } catch {
    return {
      score: 80,
      reasons: ["Invalid or malformed URL."],
    };
  }

  const hostname = parsed.hostname.toLowerCase();
  const fullUrl = url.toLowerCase();

  if (parsed.protocol !== "https:") {
    score += 15;
    reasons.push("URL does not use HTTPS.");
  }

  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(hostname)) {
    score += 25;
    reasons.push("URL uses an IP address instead of a domain name.");
  }

  if (hostname.includes("xn--")) {
    score += 20;
    reasons.push("Domain uses punycode, which may indicate spoofing.");
  }

  if (url.includes("@")) {
    score += 20;
    reasons.push("URL contains '@', often used in phishing links.");
  }

  const subdomainCount = hostname.split(".").length - 2;
  if (subdomainCount >= 3) {
    score += 15;
    reasons.push("URL contains excessive subdomains.");
  }

  const suspiciousWords = [
    "verify",
    "login",
    "secure",
    "account",
    "update",
    "reset",
    "wallet",
    "bank",
    "confirm",
    "password",
  ];

  const matchedWords = suspiciousWords.filter((word) => fullUrl.includes(word));

  if (matchedWords.length > 0) {
    score += matchedWords.length * 5;
    reasons.push(
      `Suspicious keywords detected: ${matchedWords.join(", ")}.`
    );
  }

  return {
    score: Math.min(score, 100),
    reasons,
  };
}

async function checkGoogleSafeBrowsing(url: string) {
  const apiKey = process.env.GOOGLE_SAFE_BROWSING_API_KEY;

  if (!apiKey) {
    return {
      enabled: false,
      unsafe: false,
      matches: [],
    };
  }

  const response = await fetch(
    `https://safebrowsing.googleapis.com/v4/threatMatches:find?key=${apiKey}`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        client: {
          clientId: "breachtrace",
          clientVersion: "1.0.0",
        },
        threatInfo: {
          threatTypes: [
            "MALWARE",
            "SOCIAL_ENGINEERING",
            "UNWANTED_SOFTWARE",
            "POTENTIALLY_HARMFUL_APPLICATION",
          ],
          platformTypes: ["ANY_PLATFORM"],
          threatEntryTypes: ["URL"],
          threatEntries: [{ url }],
        },
      }),
      cache: "no-store",
    }
  );

  if (!response.ok) {
    throw new Error("Google Safe Browsing request failed.");
  }

  const data = await response.json();

  return {
    enabled: true,
    unsafe: Boolean(data.matches?.length),
    matches: data.matches || [],
  };
}

export async function checkPhishingUrl(url: string): Promise<PhishingResult> {
  const local = localUrlHeuristics(url);
  const google = await checkGoogleSafeBrowsing(url);

  let riskScore = local.score;
  const reasons = [...local.reasons];

  if (google.unsafe) {
    riskScore = 100;
    reasons.push("Google Safe Browsing flagged this URL as unsafe.");
  }

  if (reasons.length === 0) {
    reasons.push("No obvious phishing indicators detected.");
  }

  return {
    unsafe: google.unsafe || riskScore >= 60,
    riskScore,
    reasons,
    googleSafeBrowsing: google,
  };
}