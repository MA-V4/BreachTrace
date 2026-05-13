import crypto from "crypto";

export type PasswordCheckResult = {
  compromised: boolean;
  breachCount: number;
  prefix: string;
  privacyModel: string;
};

export async function checkPasswordLive(
  password: string
): Promise<PasswordCheckResult> {
  const sha1 = crypto
    .createHash("sha1")
    .update(password)
    .digest("hex")
    .toUpperCase();

  const prefix = sha1.slice(0, 5);
  const suffix = sha1.slice(5);

  const response = await fetch(`https://api.pwnedpasswords.com/range/${prefix}`, {
    headers: {
      "User-Agent": process.env.APP_NAME || "BreachTrace",
    },
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error("Failed to check password.");
  }

  const text = await response.text();

  const match = text
    .split("\n")
    .map((line) => line.trim().split(":"))
    .find(([returnedSuffix]) => returnedSuffix === suffix);

  return {
    compromised: Boolean(match),
    breachCount: match ? Number(match[1]) : 0,
    prefix,
    privacyModel:
      "Only the first five characters of the SHA-1 hash are sent to the API.",
  };
}