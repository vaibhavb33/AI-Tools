import { describe, expect, it } from "vitest";
import { normalizeCanonicalDomain, normalizeComparePair, validateSafePublicUrl } from "@/lib/security/url";
import { CANONICAL_CATEGORIES, findCategoryBySlug, findSubcategoryBySlug } from "@/lib/taxonomy";

describe("URL security and normalization", () => {
  it("normalizes canonical domains without www or protocol", () => {
    expect(normalizeCanonicalDomain("https://www.ExampleTool.com/pricing?ref=1")).toBe("exampletool.com");
    expect(normalizeCanonicalDomain("http://app.example.io/")).toBe("app.example.io");
  });

  it("blocks SSRF private/loopback URLs and non-http schemes", () => {
    expect(validateSafePublicUrl("http://127.0.0.1:3000").valid).toBe(false);
    expect(validateSafePublicUrl("http://169.254.169.254/latest/meta-data/").valid).toBe(false);
    expect(validateSafePublicUrl("http://10.0.0.5").valid).toBe(false);
    expect(validateSafePublicUrl("file:///etc/passwd").valid).toBe(false);
    expect(validateSafePublicUrl("https://example.com/pricing").valid).toBe(true);
  });

  it("sorts comparison slug pairs alphabetically", () => {
    expect(normalizeComparePair("zebra-ai", "alpha-ai")).toEqual(["alpha-ai", "zebra-ai"]);
    expect(normalizeComparePair("Alpha-AI", "beta-ai")).toEqual(["alpha-ai", "beta-ai"]);
  });
});

describe("Canonical taxonomy", () => {
  it("defines 12 canonical parent categories", () => {
    expect(CANONICAL_CATEGORIES.length).toBe(12);
  });

  it("resolves category and subcategory slugs cleanly", () => {
    expect(findCategoryBySlug("coding-mcp")?.name).toBe("Coding, DevTools & MCP");
    expect(findSubcategoryBySlug("coding-mcp", "mcp-servers")?.sub.name).toBe("MCP Servers");
    expect(findSubcategoryBySlug("coding-mcp", "nonexistent")).toBeUndefined();
  });
});
