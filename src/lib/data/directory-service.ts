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

interface DbCategoryRow {
  id: string;
  parent_id: string | null;
  slug: string;
  name: string;
}

interface ResolvedTaxonomy {
  categorySlug: string;
  categoryName: string;
  subcategorySlug: string | null;
  subcategoryName: string | null;
}

function sanitizePostgrestLike(input: string): string {
  return input.replace(/[%_(),]/g, " ").trim();
}

async function resolveToolTaxonomyMaps(
  supabase: NonNullable<ReturnType<typeof getPublicSupabaseClient>>,
  toolIds: string[]
): Promise<Map<string, ResolvedTaxonomy>> {
  const result = new Map<string, ResolvedTaxonomy>();
  if (toolIds.length === 0) return result;

  const [{ data: links }, { data: cats }] = await Promise.all([
    supabase.from("tool_categories").select("tool_id, category_id, is_primary").in("tool_id", toolIds),
    supabase.from("categories").select("id, parent_id, slug, name"),
  ]);

  if (!links || !cats) return result;

  const catById = new Map<string, DbCategoryRow>();
  for (const cat of cats as DbCategoryRow[]) {
    catById.set(cat.id, cat);
  }

  for (const link of links as Array<{ tool_id: string; category_id: string; is_primary: boolean }>) {
    const cat = catById.get(link.category_id);
    if (!cat) continue;

    const current = result.get(link.tool_id) ?? {
      categorySlug: "coding-mcp",
      categoryName: "AI Tools",
      subcategorySlug: null,
      subcategoryName: null,
    };

    if (cat.parent_id === null || link.is_primary) {
      const parent = cat.parent_id ? catById.get(cat.parent_id) : cat;
      if (parent) {
        current.categorySlug = parent.slug;
        current.categoryName = parent.name;
      }
      if (cat.parent_id !== null) {
        current.subcategorySlug = cat.slug;
        current.subcategoryName = cat.name;
      }
    } else {
      current.subcategorySlug = cat.slug;
      current.subcategoryName = cat.name;
      const parent = catById.get(cat.parent_id);
      if (parent && current.categoryName === "AI Tools") {
        current.categorySlug = parent.slug;
        current.categoryName = parent.name;
      }
    }

    result.set(link.tool_id, current);
  }

  return result;
}

function mapToolSummary(row: DbToolRow, taxonomy?: ResolvedTaxonomy): ToolSummary {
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
    categorySlug: taxonomy?.categorySlug ?? "coding-mcp",
    categoryName: taxonomy?.categoryName ?? "AI Tools",
    subcategorySlug: taxonomy?.subcategorySlug ?? null,
    subcategoryName: taxonomy?.subcategoryName ?? null,
    pricingModel: row.pricing_model,
    startingPriceUsd: row.starting_price_usd !== null ? Number(row.starting_price_usd) : null,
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

  let categoryToolIds: string[] | null = null;
  if (query.subcategory || query.category) {
    const targetSlug = query.subcategory ?? query.category!;
    const { data: catRows, error: catErr } = await supabase.from("categories").select("id, parent_id, slug");
    if (catErr) {
      return {
        items: [],
        total: 0,
        page,
        limit,
        dataSource: "error",
        errorMessage: `Category lookup failed: ${catErr.message}`,
      };
    }

    const allCats = (catRows ?? []) as Array<{ id: string; parent_id: string | null; slug: string }>;
    const matched = allCats.find((c) => c.slug.toLowerCase() === targetSlug.toLowerCase());
    if (!matched) {
      return { items: [], total: 0, page, limit, dataSource: "supabase" };
    }

    const matchingCatIds = query.subcategory
      ? [matched.id]
      : [matched.id, ...allCats.filter((c) => c.parent_id === matched.id).map((c) => c.id)];

    const { data: catLinks, error: linkErr } = await supabase
      .from("tool_categories")
      .select("tool_id")
      .in("category_id", matchingCatIds);

    if (linkErr) {
      return {
        items: [],
        total: 0,
        page,
        limit,
        dataSource: "error",
        errorMessage: `Category relation query failed: ${linkErr.message}`,
      };
    }

    categoryToolIds = Array.from(new Set((catLinks ?? []).map((l) => (l as { tool_id: string }).tool_id)));
    if (categoryToolIds.length === 0) {
      return { items: [], total: 0, page, limit, dataSource: "supabase" };
    }
  }

  let builder = supabase
    .from("tools")
    .select("*", { count: "exact" })
    .eq("status", "published");

  if (query.verifiedOnly) {
    builder = builder.eq("verification_status", "verified");
  }
  if (categoryToolIds) {
    builder = builder.in("id", categoryToolIds);
  }
  if (query.q) {
    const safeQ = sanitizePostgrestLike(query.q);
    if (safeQ) {
      builder = builder.or(`name.ilike.%${safeQ}%,tagline.ilike.%${safeQ}%,summary.ilike.%${safeQ}%`);
    }
  }
  if (query.pricing?.length) {
    builder = builder.in("pricing_model", query.pricing);
  }
  if (query.openSource) builder = builder.eq("is_open_source", true);
  if (query.hasApi) builder = builder.eq("has_api", true);
  if (query.mcpCompatible) builder = builder.eq("mcp_compatible", true);
  if (query.noTraining) builder = builder.eq("no_training_claim", true);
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
    return {
      items: [],
      total: 0,
      page,
      limit,
      dataSource: "error",
      errorMessage: error?.message ?? "Unknown PostgreSQL query failure.",
    };
  }

  const rows = data as DbToolRow[];
  const taxonomyMap = await resolveToolTaxonomyMaps(
    supabase,
    rows.map((r) => r.id)
  );

  return {
    items: rows.map((row) => mapToolSummary(row, taxonomyMap.get(row.id))),
    total: count ?? rows.length,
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
  const [taxonomyMap, { data: tiers }, { data: media }, { data: tagLinks }] = await Promise.all([
    resolveToolTaxonomyMaps(supabase, [row.id]),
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
    supabase.from("tool_tags").select("tag_id, tags(name)").eq("tool_id", row.id),
  ]);

  const base = mapToolSummary(row, taxonomyMap.get(row.id));
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;

  const tags = (tagLinks ?? [])
    .map((item) => {
      const joined = (item as { tags?: { name?: string } | Array<{ name?: string }> | null }).tags;
      if (Array.isArray(joined)) return joined[0]?.name;
      return joined?.name;
    })
    .filter((name): name is string => Boolean(name));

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
      priceAmount: t.price_amount !== null ? Number(t.price_amount) : null,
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
    tags,
  };
}

export async function getCompareTools(slugs: string[]): Promise<ToolDetail[]> {
  const unique = Array.from(new Set(slugs.map((s) => s.trim().toLowerCase()).filter(Boolean))).slice(0, 4);
  const results = await Promise.all(unique.map((s) => getToolBySlug(s)));
  return results.filter((t): t is ToolDetail => t !== null);
}

export async function getCategoriesWithCounts(): Promise<CategoryNode[]> {
  const supabase = getPublicSupabaseClient();
  if (!supabase) {
    return CANONICAL_CATEGORIES.map((c) => ({ ...c, toolCount: 0 }));
  }

  const [{ data: cats }, { data: links }, { data: publishedTools }] = await Promise.all([
    supabase.from("categories").select("id, parent_id, slug, name, description, icon_name").eq("is_active", true).order("sort_order", { ascending: true }),
    supabase.from("tool_categories").select("tool_id, category_id"),
    supabase.from("tools").select("id").eq("status", "published"),
  ]);

  if (!cats || !links || !publishedTools) {
    return CANONICAL_CATEGORIES.map((c) => ({ ...c, toolCount: 0 }));
  }

  const publishedSet = new Set((publishedTools as Array<{ id: string }>).map((t) => t.id));
  const catById = new Map<string, { id: string; parent_id: string | null; slug: string }>();
  for (const c of cats as Array<{ id: string; parent_id: string | null; slug: string }>) {
    catById.set(c.id, c);
  }

  const toolsPerParentSlug = new Map<string, Set<string>>();
  for (const link of links as Array<{ tool_id: string; category_id: string }>) {
    if (!publishedSet.has(link.tool_id)) continue;
    const cat = catById.get(link.category_id);
    if (!cat) continue;
    const parent = cat.parent_id ? catById.get(cat.parent_id) : cat;
    if (!parent) continue;
    if (!toolsPerParentSlug.has(parent.slug)) {
      toolsPerParentSlug.set(parent.slug, new Set());
    }
    toolsPerParentSlug.get(parent.slug)!.add(link.tool_id);
  }

  return CANONICAL_CATEGORIES.map((c) => ({
    ...c,
    toolCount: toolsPerParentSlug.get(c.slug)?.size ?? 0,
  }));
}

export function getBackendReadiness() {
  return {
    supabaseConfigured: isSupabaseConfigured(),
    typesenseConfigured: Boolean(process.env.TYPESENSE_HOST && process.env.TYPESENSE_ADMIN_KEY),
    redisConfigured: Boolean(process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN),
  };
}
