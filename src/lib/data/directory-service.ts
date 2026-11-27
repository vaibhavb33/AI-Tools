import "server-only";
import { getPublicSupabaseClient, isSupabaseConfigured } from "@/lib/supabase/server";
import { getTypesenseClient } from "@/lib/search/typesense";
import { CANONICAL_CATEGORIES } from "@/lib/taxonomy";
import type {
  CategoryNode,
  DeploymentType,
  DirectoryQuery,
  DirectoryResult,
  PricingModel,
  ToolDetail,
  ToolSummary,
} from "@/types/directory";

interface DbToolRow {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  summary: string;
  limitations: string | null;
  website_url: string;
  canonical_domain: string;
  pricing_url: string | null;
  privacy_policy_url: string | null;
  docs_url: string | null;
  repo_url: string | null;
  logo_storage_path: string | null;
  pricing_model: PricingModel;
  starting_price_usd: number | null;
  free_tier_summary: string | null;
  requires_card_for_free: boolean | null;
  requires_signup: boolean | null;
  is_open_source: boolean;
  open_source_license: string | null;
  has_api: boolean;
  mcp_compatible: boolean;
  no_training_claim: boolean;
  deployments: DeploymentType[];
  verification_status: "unverified" | "auto_checked" | "verified";
  last_verified_at: string | null;
  bookmarks_count: number;
  upvotes_count: number;
  published_at: string | null;
  updated_at: string;
}

function mapToolSummary(row: DbToolRow, categorySlug = "uncategorized", categoryName = "AI Tools"): ToolSummary {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const logoUrl =
    row.logo_storage_path && supabaseUrl
      ? `${supabaseUrl}/storage/v1/object/public/tool-assets/${row.logo_storage_path}`
      : null;

  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    tagline: row.tagline,
    websiteUrl: row.website_url,
    canonicalDomain: row.canonical_domain,
    pricingUrl: row.pricing_url,
    logoUrl,
    categorySlug,
    categoryName,
    subcategorySlug: null,
    subcategoryName: null,
    pricingModel: row.pricing_model,
    startingPriceUsd: row.starting_price_usd,
    freeTierSummary: row.free_tier_summary,
    requiresCardForFree: row.requires_card_for_free,
    isOpenSource: row.is_open_source,
    openSourceLicense: row.open_source_license,
    hasApi: row.has_api,
    mcpCompatible: row.mcp_compatible,
    noTrainingClaim: row.no_training_claim,
    deployments: row.deployments ?? ["web"],
    verificationStatus: row.verification_status,
    lastVerifiedAt: row.last_verified_at,
    bookmarksCount: row.bookmarks_count ?? 0,
    upvotesCount: row.upvotes_count ?? 0,
    publishedAt: row.published_at,
    updatedAt: row.updated_at,
  };
}

export async function getDirectoryTools(query: DirectoryQuery = {}): Promise<DirectoryResult> {
  const page = Math.max(1, query.page ?? 1);
  const limit = Math.min(48, Math.max(1, query.limit ?? 24));

  const ts = getTypesenseClient();
  if (ts && query.q) {
    try {
      const filters: string[] = ["status:=published"];
      if (query.category) filters.push(`category_slugs:=${query.category}`);
      if (query.pricing?.length) filters.push(`pricing_model:[${query.pricing.join(",")}]`);
      if (query.openSource) filters.push("is_open_source:=true");
      if (query.hasApi) filters.push("has_api:=true");
      if (query.mcpCompatible) filters.push("mcp_compatible:=true");
      if (query.noTraining) filters.push("no_training_claim:=true");
      if (query.verifiedOnly) filters.push("verification_status:=verified");

      const res = await ts.collections("tools_active").documents().search({
        q: query.q,
        query_by: "name,tagline,summary,tags",
        filter_by: filters.join(" && "),
        page,
        per_page: limit,
      });

      const hits = (res.hits ?? []).map((h) => {
        const doc = h.document as unknown as ToolSummary;
        return doc;
      });
      return { items: hits, total: res.found ?? hits.length, page, limit, dataSource: "typesense" };
    } catch {
      // Fallback cleanly to PostgreSQL if Typesense collection is unavailable
    }
  }

  const supabase = getPublicSupabaseClient();
  if (!supabase) {
    return { items: [], total: 0, page, limit, dataSource: "unconfigured" };
  }

  let builder = supabase
    .from("tools")
    .select("*", { count: "exact" })
    .eq("status", "published");

  if (query.q) {
    builder = builder.or(`name.ilike.%${query.q}%,tagline.ilike.%${query.q}%`);
  }
  if (query.pricing?.length) {
    builder = builder.in("pricing_model", query.pricing);
  }
  if (query.openSource) builder = builder.eq("is_open_source", true);
  if (query.hasApi) builder = builder.eq("has_api", true);
  if (query.mcpCompatible) builder = builder.eq("mcp_compatible", true);
  if (query.noTraining) builder = builder.eq("no_training_claim", true);
  if (query.verifiedOnly) builder = builder.eq("verification_status", "verified");
  if (query.deployments?.length) {
    builder = builder.overlaps("deployments", query.deployments);
  }

  switch (query.sort) {
    case "newest":
      builder = builder.order("published_at", { ascending: false, nullsFirst: false });
      break;
    case "most_saved":
      builder = builder.order("bookmarks_count", { ascending: false });
      break;
    case "most_upvoted":
      builder = builder.order("upvotes_count", { ascending: false });
      break;
    default:
      builder = builder.order("trending_score", { ascending: false });
  }

  const from = (page - 1) * limit;
  const to = from + limit - 1;
  const { data, count, error } = await builder.range(from, to);

  if (error || !data) {
    return { items: [], total: 0, page, limit, dataSource: "supabase" };
  }

  return {
    items: (data as DbToolRow[]).map((row) => mapToolSummary(row)),
    total: count ?? data.length,
    page,
    limit,
    dataSource: "supabase",
  };
}

export async function getToolBySlug(slug: string): Promise<ToolDetail | null> {
  const supabase = getPublicSupabaseClient();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from("tools")
    .select("*")
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle();

  if (error || !data) return null;

  const row = data as DbToolRow;
  const base = mapToolSummary(row);

  const [{ data: tiers }, { data: media }] = await Promise.all([
    supabase
      .from("tool_pricing_tiers")
      .select("*")
      .eq("tool_id", row.id)
      .order("sort_order", { ascending: true }),
    supabase
      .from("tool_media")
      .select("*")
      .eq("tool_id", row.id)
      .order("sort_order", { ascending: true }),
  ]);

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;

  return {
    ...base,
    summary: row.summary,
    limitations: row.limitations,
    privacyPolicyUrl: row.privacy_policy_url,
    docsUrl: row.docs_url,
    repoUrl: row.repo_url,
    requiresSignup: row.requires_signup,
    pricingTiers: (tiers ?? []).map((t) => ({
      id: t.id,
      planName: t.plan_name,
      billingPeriod: t.billing_period,
      priceAmount: t.price_amount,
      currency: t.currency,
      limitsSummary: t.limits_summary,
      sourceUrl: t.source_url,
      verifiedAt: t.verified_at,
    })),
    media: (media ?? []).map((m) => ({
      id: m.id,
      mediaType: m.media_type,
      url:
        m.storage_path && supabaseUrl
          ? `${supabaseUrl}/storage/v1/object/public/tool-assets/${m.storage_path}`
          : m.external_url,
      altText: m.alt_text,
    })),
    tags: [],
  };
}

export async function getCompareTools(slugs: string[]): Promise<ToolDetail[]> {
  const unique = Array.from(new Set(slugs.map((s) => s.trim().toLowerCase()).filter(Boolean))).slice(0, 4);
  const results = await Promise.all(unique.map((s) => getToolBySlug(s)));
  return results.filter((t): t is ToolDetail => t !== null);
}

export async function getCategoriesWithCounts(): Promise<CategoryNode[]> {
  return CANONICAL_CATEGORIES.map((c) => ({
    ...c,
    toolCount: 0,
  }));
}

export function getBackendReadiness() {
  return {
    supabaseConfigured: isSupabaseConfigured(),
    typesenseConfigured: Boolean(process.env.TYPESENSE_HOST && process.env.TYPESENSE_ADMIN_KEY),
    redisConfigured: Boolean(process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN),
  };
}
