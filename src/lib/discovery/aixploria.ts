import "server-only";
import { createHash } from "node:crypto";
import type { SupabaseClient } from "@supabase/supabase-js";
import { normalizeCanonicalDomain, validateSafePublicUrl } from "@/lib/security/url";
import type { PricingModel } from "@/types/directory";

export const AIXPLORIA_SOURCE_KEY = "aixploria_ultimate_list";
export const AIXPLORIA_SOURCE_NAME = "AIxploria Ultimate AI List";
export const AIXPLORIA_BASE_URL = "https://www.aixploria.com";
export const AIXPLORIA_ULTIMATE_LIST_URL = "https://www.aixploria.com/en/ultimate-list-ai/";

const BOT_USER_AGENT = "VeriStack-DiscoveryBot/1.0 (+https://aitoolsdirectory-three.vercel.app)";

export interface ParsedAixploriaListing {
  externalSourceId: string | null;
  toolName: string;
  normalizedName: string;
  sourceUrl: string;
  officialUrl: string | null;
  canonicalDomain: string;
  sourceCategory: string;
  mappedCategorySlug: string;
  pricingClassification: string;
  mappedPricingModel: PricingModel;
  isSourceVerified: boolean;
  isTrending: boolean;
  isLatest: boolean;
  contentHash: string;
}

export interface OfficialVerificationResult {
  reachable: boolean;
  httpStatus: number | null;
  finalUrl: string | null;
  pageTitle: string | null;
  metaDescription: string | null;
  pricingUrl: string | null;
  error?: string;
}

export interface AixploriaSyncSummary {
  jobRunId?: number;
  status: "succeeded" | "failed";
  totalDiscovered: number;
  newlyDiscovered: number;
  updatedCount: number;
  duplicateCount: number;
  verifiedCount: number;
  failedCount: number;
  inactiveMarkedCount: number;
  pagesFetched: number;
  errorMessage?: string;
}

export function normalizeToolName(name: string): string {
  return name
    .replace(/&amp;/g, "&")
    .replace(/&#039;/g, "'")
    .replace(/&quot;/g, '"')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

export function decodeHtmlEntities(text: string): string {
  return text
    .replace(/&amp;/g, "&")
    .replace(/&#039;/g, "'")
    .replace(/&#8217;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\s+/g, " ")
    .trim();
}

export function mapAixploriaPricing(rawType: string): { label: string; pricingModel: PricingModel } {
  const lower = rawType.toLowerCase();
  if (lower.includes("open-source") || lower.includes("opensource")) {
    return { label: "Open Source", pricingModel: "open_source_byok" };
  }
  if (lower.includes("gratuit") && !lower.includes("essai")) {
    return { label: "Free", pricingModel: "free_forever" };
  }
  if (lower.includes("essai")) {
    return { label: "Free Trial", pricingModel: "free_trial" };
  }
  if (lower.includes("freemium")) {
    return { label: "Freemium", pricingModel: "freemium" };
  }
  if (lower.includes("payant") || lower.includes("paid")) {
    return { label: "Paid", pricingModel: "paid" };
  }
  return { label: rawType || "Freemium", pricingModel: "freemium" };
}

export function mapAixploriaCategoryToCanonical(rawCategory: string): string {
  const c = rawCategory.toLowerCase();
  if (/developer|code|coding|github|sql|api|dev|program|testing|no-code/.test(c)) return "coding-mcp";
  if (/open.?source|local|llm|model|benchmark/.test(c)) return "open-source-local";
  if (/image|art|design|logo|avatar|photo|3d|fashion|interior|face/.test(c)) return "image-design";
  if (/video|animation|film|youtube/.test(c)) return "video-animation";
  if (/audio|voice|music|speech|podcast|transcri/.test(c)) return "audio-voice";
  if (/writ|seo|copy|email|story|blog|text|translat|summariz/.test(c)) return "writing-content";
  if (/agent|automat|workflow|extension|bot/.test(c)) return "automation-agents";
  if (/market|sales|e-commerce|ecommerce|social|ads|growth|business/.test(c)) return "marketing-seo-sales";
  if (/research|data|analytics|search|document|pdf|science/.test(c)) return "research-data";
  if (/support|customer|hr|human resources|chat|assistant/.test(c)) return "customer-support-ops";
  if (/legal|finance|health|med|educat|study|real estate/.test(c)) return "specialized-verticals";
  if (/productiv|spreadsheet|present|meeting|files|life|useful/.test(c)) return "productivity-knowledge";
  return "productivity-knowledge";
}

export function parseRobotsDisallowPaths(robotsTxt: string): string[] {
  const disallowed: string[] = [];
  let inGlobal = false;
  for (const rawLine of robotsTxt.split(/\r?\n/)) {
    const line = rawLine.split("#")[0].trim();
    if (!line) continue;
    const lower = line.toLowerCase();
    if (lower.startsWith("user-agent:")) {
      const ua = line.slice("user-agent:".length).trim();
      inGlobal = ua === "*";
      continue;
    }
    if (inGlobal && lower.startsWith("disallow:")) {
      const path = line.slice("disallow:".length).trim();
      if (path) disallowed.push(path);
    }
  }
  return disallowed;
}

export function isUrlAllowedByRobots(url: string, disallowedPaths: string[]): boolean {
  try {
    const parsed = new URL(url);
    const fullPath = `${parsed.pathname}${parsed.search}`;
    return !disallowedPaths.some((prefix) => fullPath.startsWith(prefix));
  } catch {
    return false;
  }
}

export function parseAixploriaHtmlListings(
  html: string,
  options: {
    defaultCategory?: string;
    markTrending?: boolean;
    markLatest?: boolean;
    verifiedPostIds?: Set<string>;
  } = {}
): ParsedAixploriaListing[] {
  const results: ParsedAixploriaListing[] = [];
  const defaultCat = options.defaultCategory ?? "AI Tools";
  const verifiedSet = options.verifiedPostIds ?? new Set<string>();

  // Track section titles across the document so ultimate-list-ai sections map accurately
  const tokenRegex =
    /<span[^>]+data-title="([^"]+)"[^>]*>|<li([^>]*)>([\s\S]*?)<\/li>/gi;
  let currentCategory = defaultCat;

  for (const match of html.matchAll(tokenRegex)) {
    if (match[1]) {
      const title = decodeHtmlEntities(match[1]);
      if (title && title.toLowerCase() !== "verified" && !title.startsWith("List of Tools")) {
        currentCategory = title;
      }
      continue;
    }

    const liAttrs = match[2] ?? "";
    const liBody = match[3] ?? "";

    const tooltipAnchor = liBody.match(
      /<a[^>]+class="[^"]*hourly-tooltip[^"]*"[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/i
    );
    if (!tooltipAnchor) continue;

    const sourceUrl = tooltipAnchor[1].trim();
    if (!sourceUrl.startsWith("https://www.aixploria.com/")) continue;

    const postIdMatch = liBody.match(/data-postid="(\d+)"/i);
    const externalSourceId = postIdMatch ? postIdMatch[1] : null;

    const nameMatch = liBody.match(/<span[^>]+class="[^"]*stop-wordy[^"]*"[^>]*>([\s\S]*?)<\/span>/i);
    const rawName = decodeHtmlEntities((nameMatch ? nameMatch[1] : tooltipAnchor[2]).replace(/<[^>]+>/g, " "));
    if (!rawName || rawName.length < 2) continue;

    const dataCatsMatch = liAttrs.match(/data-cats="([^"]+)"/i);
    const rawCats = dataCatsMatch ? decodeHtmlEntities(dataCatsMatch[1]).split("|")[0].trim() : currentCategory;
    const sourceCategory = rawCats || defaultCat;

    const pricingMatch = liBody.match(/websites-(?:ground-)?type-([A-Za-z0-9_-]+)/i);
    const { label: pricingClassification, pricingModel: mappedPricingModel } = mapAixploriaPricing(
      pricingMatch ? pricingMatch[1] : "Freemium"
    );

    const extAnchor = liBody.match(/<a[^>]+class="[^"]*site-review2[^"]*"[^>]*href="([^"]*)"/i);
    const rawExtHref = extAnchor ? extAnchor[1].trim() : "";

    let officialUrl: string | null = null;
    if (
      rawExtHref &&
      rawExtHref.startsWith("http") &&
      !rawExtHref.includes("aixploria.com/out/") &&
      !rawExtHref.includes("aixploria.com/")
    ) {
      const safeCheck = validateSafePublicUrl(rawExtHref);
      if (safeCheck.valid) {
        officialUrl = rawExtHref;
      }
    }

    const normalizedName = normalizeToolName(rawName);
    const canonicalDomain = officialUrl
      ? normalizeCanonicalDomain(officialUrl)
      : `pending.${normalizedName.replace(/\s+/g, "-") || "tool"}.aixploria`;

    const isLatest =
      Boolean(options.markLatest) ||
      sourceCategory.toLowerCase().includes("latest") ||
      /last-ai/i.test(sourceUrl);
    const isTrending =
      Boolean(options.markTrending) ||
      liBody.includes("rank-points") ||
      liBody.includes("tools-day");
    const isSourceVerified = Boolean(externalSourceId && verifiedSet.has(externalSourceId));

    const hashInput = JSON.stringify({
      rawName,
      officialUrl,
      sourceCategory,
      pricingClassification,
      isSourceVerified,
      isTrending,
      isLatest,
    });
    const contentHash = createHash("sha256").update(hashInput).digest("hex").slice(0, 24);

    results.push({
      externalSourceId,
      toolName: rawName,
      normalizedName,
      sourceUrl,
      officialUrl,
      canonicalDomain,
      sourceCategory,
      mappedCategorySlug: mapAixploriaCategoryToCanonical(sourceCategory),
      pricingClassification,
      mappedPricingModel,
      isSourceVerified,
      isTrending,
      isLatest,
      contentHash,
    });
  }

  return results;
}

export async function verifyOfficialToolUrl(url: string): Promise<OfficialVerificationResult> {
  const safe = validateSafePublicUrl(url);
  if (!safe.valid) {
    return {
      reachable: false,
      httpStatus: null,
      finalUrl: null,
      pageTitle: null,
      metaDescription: null,
      pricingUrl: null,
      error: safe.reason,
    };
  }

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5500);
    const res = await fetch(url, {
      method: "GET",
      redirect: "follow",
      signal: controller.signal,
      headers: { "User-Agent": BOT_USER_AGENT, Accept: "text/html,application/xhtml+xml" },
    });
    clearTimeout(timer);

    const finalSafe = validateSafePublicUrl(res.url);
    if (!finalSafe.valid) {
      return {
        reachable: false,
        httpStatus: res.status,
        finalUrl: null,
        pageTitle: null,
        metaDescription: null,
        pricingUrl: null,
        error: `Redirect blocked by SSRF check: ${finalSafe.reason}`,
      };
    }

    const html = (await res.text()).slice(0, 60000);
    const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
    const descMatch =
      html.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']+)["']/i) ??
      html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+name=["']description["']/i);
    const pricingLinkMatch = html.match(/<a[^>]+href=["']([^"']*pricing[^"']*)["']/i);

    let pricingUrl: string | null = null;
    if (pricingLinkMatch) {
      try {
        const resolved = new URL(pricingLinkMatch[1], res.url).toString();
        if (validateSafePublicUrl(resolved).valid) pricingUrl = resolved;
      } catch {
        pricingUrl = null;
      }
    }

    return {
      reachable: res.status >= 200 && res.status < 400,
      httpStatus: res.status,
      finalUrl: res.url,
      pageTitle: titleMatch ? decodeHtmlEntities(titleMatch[1]).slice(0, 140) : null,
      metaDescription: descMatch ? decodeHtmlEntities(descMatch[1]).slice(0, 260) : null,
      pricingUrl,
    };
  } catch (err) {
    return {
      reachable: false,
      httpStatus: null,
      finalUrl: null,
      pageTitle: null,
      metaDescription: null,
      pricingUrl: null,
      error: (err as Error).message,
    };
  }
}

function buildOriginalVerificationSummary(
  toolName: string,
  categoryName: string,
  verification: OfficialVerificationResult,
  officialUrl: string
): { tagline: string; summary: string } {
  const domain = normalizeCanonicalDomain(officialUrl);
  const tagline = verification.pageTitle
    ? `${toolName} — ${verification.pageTitle}`.slice(0, 175)
    : `${toolName} AI tool in ${categoryName} (${domain}).`.slice(0, 175);

  const parts = [
    `${toolName} (${domain}) was discovered via AIxploria Ultimate AI List in the ${categoryName} category and independently checked against its official website (${officialUrl}).`,
  ];
  if (verification.metaDescription) {
    parts.push(`Official site focus: ${verification.metaDescription}`);
  }
  if (verification.pricingUrl) {
    parts.push(`Official pricing reference detected at ${verification.pricingUrl}.`);
  }

  return {
    tagline: tagline.length >= 10 ? tagline : `${toolName} verified listing.`,
    summary: parts.join(" ").slice(0, 3900),
  };
}

async function politeFetchHtml(url: string, disallowedPaths: string[]): Promise<string | null> {
  if (!isUrlAllowedByRobots(url, disallowedPaths)) {
    return null;
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12000);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { "User-Agent": BOT_USER_AGENT, Accept: "text/html,application/xhtml+xml" },
    });
    if (!res.ok) return null;
    return await res.text();
  } finally {
    clearTimeout(timer);
  }
}

export async function runAixploriaSync(
  service: SupabaseClient,
  options: { maxVerifyUrls?: number; maxCategoryPages?: number } = {}
): Promise<AixploriaSyncSummary> {
  const maxVerifyUrls = options.maxVerifyUrls ?? 15;
  const maxCategoryPages = options.maxCategoryPages ?? 4;
  const nowIso = new Date().toISOString();
  const idempotencyKey = `aixploria-sync-${nowIso.slice(0, 16)}-${Math.random().toString(36).slice(2, 7)}`;

  const { data: jobRow } = await service
    .from("automation_job_runs")
    .insert({
      job_name: "aixploria_daily_sync",
      idempotency_key: idempotencyKey,
      status: "running",
      started_at: nowIso,
    })
    .select("id")
    .maybeSingle();

  const jobRunId = (jobRow as { id?: number } | null)?.id;

  await service
    .from("discovery_sources")
    .upsert(
      {
        source_key: AIXPLORIA_SOURCE_KEY,
        source_name: AIXPLORIA_SOURCE_NAME,
        source_url: AIXPLORIA_ULTIMATE_LIST_URL,
        last_synced_at: nowIso,
        last_status: "running",
        updated_at: nowIso,
      },
      { onConflict: "source_key" }
    );

  try {
    // 1. Respect robots.txt
    let disallowedPaths = ["/wp-json/", "/?rest_route=", "/out/"];
    try {
      const robotsRes = await fetch(`${AIXPLORIA_BASE_URL}/robots.txt`, {
        headers: { "User-Agent": BOT_USER_AGENT },
      });
      if (robotsRes.ok) {
        const parsedDisallowed = parseRobotsDisallowPaths(await robotsRes.text());
        if (parsedDisallowed.length > 0) disallowedPaths = parsedDisallowed;
      }
    } catch {
      // Fall back to known disallowed prefixes
    }

    // 2. Fetch verified post IDs first so badges are flagged accurately
    let pagesFetched = 0;
    const verifiedPostIds = new Set<string>();
    const verifiedHtml = await politeFetchHtml("https://www.aixploria.com/en/verified-ai-tools/", disallowedPaths);
    if (verifiedHtml) {
      pagesFetched++;
      for (const m of verifiedHtml.matchAll(/data-postid="(\d+)"/gi)) {
        verifiedPostIds.add(m[1]);
      }
    }

    // 3. Fetch main Ultimate List + Top 100 Trending + Latest AI pages
    const mainHtml = await politeFetchHtml(AIXPLORIA_ULTIMATE_LIST_URL, disallowedPaths);
    if (!mainHtml) {
      throw new Error("Failed to fetch https://www.aixploria.com/en/ultimate-list-ai/ within robots.txt policy.");
    }
    pagesFetched++;

    const mergedBySourceUrl = new Map<string, ParsedAixploriaListing>();
    const addParsed = (items: ParsedAixploriaListing[]) => {
      for (const item of items) {
        const prev = mergedBySourceUrl.get(item.sourceUrl);
        if (!prev) {
          mergedBySourceUrl.set(item.sourceUrl, item);
        } else {
          mergedBySourceUrl.set(item.sourceUrl, {
            ...prev,
            officialUrl: prev.officialUrl ?? item.officialUrl,
            canonicalDomain: prev.officialUrl ? prev.canonicalDomain : item.canonicalDomain,
            isSourceVerified: prev.isSourceVerified || item.isSourceVerified,
            isTrending: prev.isTrending || item.isTrending,
            isLatest: prev.isLatest || item.isLatest,
            sourceCategory: prev.sourceCategory === "AI Tools" ? item.sourceCategory : prev.sourceCategory,
          });
        }
      }
    };

    addParsed(parseAixploriaHtmlListings(mainHtml, { verifiedPostIds }));

    const topHtml = await politeFetchHtml("https://www.aixploria.com/en/top-100-ai/", disallowedPaths);
    if (topHtml) {
      pagesFetched++;
      addParsed(parseAixploriaHtmlListings(topHtml, { markTrending: true, verifiedPostIds }));
    }

    // Fetch a polite batch of paginated Latest AI + category pages
    const extraPages = [
      "https://www.aixploria.com/en/last-ai/?paged=1&filter=recent",
      ...Array.from(
        new Set(
          [...mainHtml.matchAll(/href="(https:\/\/www\.aixploria\.com\/en\/category\/[^"]+)"/gi)].map((m) => m[1])
        )
      ).slice(0, maxCategoryPages),
    ];

    for (const pageUrl of extraPages) {
      await new Promise((r) => setTimeout(r, 150));
      const html = await politeFetchHtml(pageUrl, disallowedPaths);
      if (html) {
        pagesFetched++;
        addParsed(
          parseAixploriaHtmlListings(html, {
            markLatest: pageUrl.includes("last-ai"),
            verifiedPostIds,
          })
        );
      }
    }

    const discoveredList = Array.from(mergedBySourceUrl.values());

    // 4. Load existing tools & existing candidates for deduplication and change tracking
    const [{ data: existingTools }, { data: existingCandidates }] = await Promise.all([
      service.from("tools").select("id, canonical_domain, name, status"),
      service
        .from("discovery_candidates")
        .select("id, source_url, content_hash, status, official_url, official_http_status, official_verified_at")
        .eq("source_name", AIXPLORIA_SOURCE_NAME),
    ]);

    const toolByDomain = new Map<string, string>();
    const toolByNormName = new Map<string, string>();
    for (const t of (existingTools ?? []) as Array<{ id: string; canonical_domain: string; name: string }>) {
      toolByDomain.set(t.canonical_domain.toLowerCase(), t.id);
      toolByNormName.set(normalizeToolName(t.name), t.id);
    }

    const existingBySourceUrl = new Map<
      string,
      {
        id: string;
        content_hash: string | null;
        status: string;
        official_url: string | null;
        official_http_status: number | null;
        official_verified_at: string | null;
      }
    >();
    for (const c of (existingCandidates ?? []) as Array<{
      id: string;
      source_url: string;
      content_hash: string | null;
      status: string;
      official_url: string | null;
      official_http_status: number | null;
      official_verified_at: string | null;
    }>) {
      existingBySourceUrl.set(c.source_url, c);
    }

    let newlyDiscovered = 0;
    let updatedCount = 0;
    let duplicateCount = 0;
    let verifiedCount = 0;
    let failedCount = 0;
    let verifyBudget = maxVerifyUrls;

    const upsertRows: Array<Record<string, unknown>> = [];

    for (const item of discoveredList) {
      const prior = existingBySourceUrl.get(item.sourceUrl);
      const isNew = !prior;
      const isChanged = Boolean(prior && prior.content_hash !== item.contentHash);

      if (isNew) newlyDiscovered++;
      else if (isChanged) updatedCount++;

      const duplicateToolId =
        (item.officialUrl ? toolByDomain.get(item.canonicalDomain.toLowerCase()) : undefined) ??
        toolByNormName.get(item.normalizedName) ??
        null;

      if (duplicateToolId) duplicateCount++;

      let officialHttpStatus = prior?.official_http_status ?? null;
      let officialVerifiedAt = prior?.official_verified_at ?? null;
      let status = prior?.status ?? "discovered";
      let verificationNotes: Record<string, unknown> | undefined;

      // Preserve published/rejected decisions; verify eligible new/pending candidates with direct official URLs
      if (status !== "published" && status !== "rejected") {
        if (duplicateToolId) {
          status = "duplicate";
        } else if (item.officialUrl && !officialVerifiedAt && verifyBudget > 0) {
          verifyBudget--;
          const check = await verifyOfficialToolUrl(item.officialUrl);
          officialHttpStatus = check.httpStatus;
          if (check.reachable) {
            officialVerifiedAt = nowIso;
            status = "verified";
            verifiedCount++;
            const originalCopy = buildOriginalVerificationSummary(
              item.toolName,
              item.sourceCategory,
              check,
              check.finalUrl ?? item.officialUrl
            );
            verificationNotes = {
              verifiedUrl: check.finalUrl ?? item.officialUrl,
              pricingUrl: check.pricingUrl,
              generatedTagline: originalCopy.tagline,
              generatedSummary: originalCopy.summary,
            };
          } else {
            status = "pending_verification";
            failedCount++;
            verificationNotes = { verificationError: check.error ?? `HTTP ${check.httpStatus ?? "timeout"}` };
          }
        } else if (item.officialUrl && officialVerifiedAt) {
          status = "verified";
        } else if (item.officialUrl) {
          status = "pending_verification";
        } else {
          status = "discovered";
        }
      }

      upsertRows.push({
        source_name: AIXPLORIA_SOURCE_NAME,
        source_url: item.sourceUrl,
        external_source_id: item.externalSourceId,
        canonical_domain: item.canonicalDomain,
        tool_name: item.toolName,
        normalized_name: item.normalizedName,
        source_category: item.sourceCategory,
        mapped_category_slug: item.mappedCategorySlug,
        pricing_classification: item.pricingClassification,
        is_source_verified: item.isSourceVerified,
        is_trending: item.isTrending,
        is_latest: item.isLatest,
        official_url: item.officialUrl ?? prior?.official_url ?? null,
        official_http_status: officialHttpStatus,
        official_verified_at: officialVerifiedAt,
        is_active_at_source: true,
        content_hash: item.contentHash,
        duplicate_of_tool_id: duplicateToolId,
        status,
        confidence_score: item.officialUrl ? (officialVerifiedAt ? 0.95 : 0.75) : 0.5,
        extracted_payload: {
          pricingModel: item.mappedPricingModel,
          pricingLabel: item.pricingClassification,
          sourceCategory: item.sourceCategory,
          mappedCategorySlug: item.mappedCategorySlug,
          ...(verificationNotes ?? {}),
        },
        evidence_snippets: [
          {
            source: AIXPLORIA_SOURCE_NAME,
            sourceUrl: item.sourceUrl,
            checkedAt: nowIso,
          },
        ],
        last_seen_at: nowIso,
        last_checked_at: nowIso,
      });
    }

    // Batch upsert in chunks of 100
    for (let i = 0; i < upsertRows.length; i += 100) {
      const chunk = upsertRows.slice(i, i + 100);
      const { error: upsertErr } = await service
        .from("discovery_candidates")
        .upsert(chunk, { onConflict: "source_name,source_url" });
      if (upsertErr) {
        throw new Error(`Candidate upsert failed: ${upsertErr.message}`);
      }
    }

    // Track removed/inactive listings that were previously active
    const seenUrls = new Set(discoveredList.map((d) => d.sourceUrl));
    const missingIds = Array.from(existingBySourceUrl.entries())
      .filter(([url, row]) => !seenUrls.has(url) && row.status !== "published" && row.status !== "rejected")
      .map(([, row]) => row.id);

    let inactiveMarkedCount = 0;
    if (missingIds.length > 0) {
      for (let i = 0; i < missingIds.length; i += 100) {
        const chunkIds = missingIds.slice(i, i + 100);
        await service
          .from("discovery_candidates")
          .update({ is_active_at_source: false, status: "inactive", last_checked_at: nowIso })
          .in("id", chunkIds);
      }
      inactiveMarkedCount = missingIds.length;
    }

    const finishedIso = new Date().toISOString();

    await service
      .from("discovery_sources")
      .update({
        last_synced_at: finishedIso,
        last_success_at: finishedIso,
        last_status: "succeeded",
        total_discovered: discoveredList.length,
        newly_discovered: newlyDiscovered,
        updated_count: updatedCount,
        duplicate_count: duplicateCount,
        failed_count: failedCount,
        error_message: null,
        updated_at: finishedIso,
      })
      .eq("source_key", AIXPLORIA_SOURCE_KEY);

    if (jobRunId) {
      await service
        .from("automation_job_runs")
        .update({
          status: "succeeded",
          items_processed: discoveredList.length,
          items_failed: failedCount,
          finished_at: finishedIso,
          run_metrics: {
            pagesFetched,
            newlyDiscovered,
            updatedCount,
            duplicateCount,
            verifiedCount,
            inactiveMarkedCount,
          },
        })
        .eq("id", jobRunId);
    }

    return {
      jobRunId,
      status: "succeeded",
      totalDiscovered: discoveredList.length,
      newlyDiscovered,
      updatedCount,
      duplicateCount,
      verifiedCount,
      failedCount,
      inactiveMarkedCount,
      pagesFetched,
    };
  } catch (err) {
    const message = (err as Error).message;
    const finishedIso = new Date().toISOString();

    await service
      .from("discovery_sources")
      .update({
        last_synced_at: finishedIso,
        last_status: "failed",
        error_message: message,
        updated_at: finishedIso,
      })
      .eq("source_key", AIXPLORIA_SOURCE_KEY);

    if (jobRunId) {
      await service
        .from("automation_job_runs")
        .update({
          status: "failed",
          error_summary: message,
          finished_at: finishedIso,
        })
        .eq("id", jobRunId);
    }

    return {
      jobRunId,
      status: "failed",
      totalDiscovered: 0,
      newlyDiscovered: 0,
      updatedCount: 0,
      duplicateCount: 0,
      verifiedCount: 0,
      failedCount: 1,
      inactiveMarkedCount: 0,
      pagesFetched: 0,
      errorMessage: message,
    };
  }
}
