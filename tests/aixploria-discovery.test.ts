import { describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import {
  isUrlAllowedByRobots,
  mapAixploriaCategoryToCanonical,
  parseAixploriaHtmlListings,
  parseRobotsDisallowPaths,
} from "@/lib/discovery/aixploria";

vi.mock("server-only", () => ({}));

describe("AIxploria discovery parser and robots compliance", () => {
  it("parses robots.txt Disallow rules and blocks /out/ and /wp-json/", () => {
    const robots = `
      User-agent: *
      Disallow: /wp-json/
      Disallow: /?rest_route=
      Disallow: /out/
    `;
    const disallowed = parseRobotsDisallowPaths(robots);
    expect(isUrlAllowedByRobots("https://www.aixploria.com/en/ultimate-list-ai/", disallowed)).toBe(true);
    expect(isUrlAllowedByRobots("https://www.aixploria.com/out/Qwen4Max", disallowed)).toBe(false);
    expect(isUrlAllowedByRobots("https://www.aixploria.com/wp-json/wp/v2/posts", disallowed)).toBe(false);
  });

  it("extracts AIxploria listings, skips /out/ redirects, and flags verified/trending tools", () => {
    const sampleHtml = `
      <span data-title="Developer Tools">Developer Tools</span>
      <ol>
        <li>
          <a class="hourly-tooltip" data-tooltip="Desc" id="websites-ground-type-Freemium" href="https://www.aixploria.com/en/aeo-action-ai/">
            <span class="stop-wordy-pop" data-postid="52175"> AEO Action</span>
          </a>
          <a class="site-review2" href="https://www.aeoaction.com/"></a>
        </li>
        <li>
          <a class="hourly-tooltip" data-tooltip="Desc2" id="websites-ground-type-Gratuit" href="https://www.aixploria.com/en/qwen4-max/">
            <span class="stop-wordy-pop" data-postid="52181"> Qwen4 Max</span>
          </a>
          <span class="rank-points">+500</span>
          <a class="site-review2" href="https://www.aixploria.com/out/Qwen4Max"></a>
        </li>
      </ol>
    `;

    const items = parseAixploriaHtmlListings(sampleHtml, {
      verifiedPostIds: new Set(["52175"]),
    });

    expect(items).toHaveLength(2);
    expect(items[0]).toMatchObject({
      toolName: "AEO Action",
      officialUrl: "https://www.aeoaction.com/",
      canonicalDomain: "aeoaction.com",
      mappedCategorySlug: "coding-mcp",
      mappedPricingModel: "freemium",
      isSourceVerified: true,
    });
    expect(items[1]).toMatchObject({
      toolName: "Qwen4 Max",
      officialUrl: null,
      mappedPricingModel: "free_forever",
      isTrending: true,
      isSourceVerified: false,
    });
  });

  it("maps AIxploria categories cleanly to VeriStack canonical taxonomy", () => {
    expect(mapAixploriaCategoryToCanonical("Image Generators")).toBe("image-design");
    expect(mapAixploriaCategoryToCanonical("Video editing")).toBe("video-animation");
    expect(mapAixploriaCategoryToCanonical("AI Agents")).toBe("automation-agents");
  });

  it("rejects unauthorized cron invocations with 401", async () => {
    const { GET } = await import("@/app/api/v1/cron/aixploria-sync/route");
    const res = await GET(new NextRequest("http://localhost:3000/api/v1/cron/aixploria-sync"));
    expect(res.status).toBe(401);
  });
});
