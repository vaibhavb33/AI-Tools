const PRIVATE_IP_PATTERNS = [
  /^localhost$/i,
  /^127\./,
  /^10\./,
  /^192\.168\./,
  /^172\.(1[6-9]|2\d|3[0-1])\./,
  /^169\.254\./,
  /^100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\./,
  /^0\.0\.0\.0$/,
  /^::1$/,
  /^fc00:/i,
  /^fe80:/i,
];

/**
 * Validates that a user-submitted external URL uses http(s) and does not target local/private SSRF ranges.
 */
export function validateSafePublicUrl(rawUrl: string): { valid: true; url: URL } | { valid: false; reason: string } {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl.trim());
  } catch {
    return { valid: false, reason: "Invalid URL format." };
  }

  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    return { valid: false, reason: "Only http and https URLs are allowed." };
  }

  const host = parsed.hostname.replace(/^\[|\]$/g, "");
  if (!host || !host.includes(".")) {
    return { valid: false, reason: "Hostname must be a valid public domain." };
  }

  if (PRIVATE_IP_PATTERNS.some((rx) => rx.test(host))) {
    return { valid: false, reason: "Private or local network addresses are not allowed." };
  }

  return { valid: true, url: parsed };
}

/**
 * Normalizes a URL into a canonical domain key to prevent duplicate submissions (e.g., www.app.com/?ref=x -> app.com).
 */
export function normalizeCanonicalDomain(rawUrl: string): string {
  const parsed = new URL(rawUrl.trim());
  return parsed.hostname.toLowerCase().replace(/^www\./, "");
}

/**
 * Normalizes a comparison slug pair alphabetically so a-vs-b and b-vs-a share one canonical URL.
 */
export function normalizeComparePair(slugA: string, slugB: string): [string, string] {
  const a = slugA.trim().toLowerCase();
  const b = slugB.trim().toLowerCase();
  return a <= b ? [a, b] : [b, a];
}
