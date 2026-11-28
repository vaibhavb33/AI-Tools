import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireStaffActor } from "@/lib/auth/admin-guard";
import { normalizeCanonicalDomain, validateSafePublicUrl } from "@/lib/security/url";

const createToolSchema = z.object({
  name: z.string().trim().min(2).max(100),
  slug: z.string().trim().regex(/^[a-z0-9-]+$/).min(2).max(80).optional(),
  tagline: z.string().trim().min(10).max(180),
  summary: z.string().trim().min(20).max(4000),
  limitations: z.string().trim().max(1000).optional().nullable(),
  websiteUrl: z.string().trim().url().max(300),
  pricingUrl: z.string().trim().url().max(300).optional().or(z.literal("")),
  docsUrl: z.string().trim().url().max(300).optional().or(z.literal("")),
  repoUrl: z.string().trim().url().max(300).optional().or(z.literal("")),
  pricingModel: z.enum([
    "free_forever",
    "free_no_card",
    "free_trial",
    "freemium",
    "paid",
    "open_source_byok",
    "contact_sales",
  ]),
  startingPriceUsd: z.number().min(0).max(100000).nullable().optional(),
  freeTierSummary: z.string().trim().max(300).optional().nullable(),
  requiresCardForFree: z.boolean().nullable().optional(),
  requiresSignup: z.boolean().nullable().optional(),
  isOpenSource: z.boolean().optional(),
  openSourceLicense: z.string().trim().max(80).optional().nullable(),
  hasApi: z.boolean().optional(),
  mcpCompatible: z.boolean().optional(),
  noTrainingClaim: z.boolean().optional(),
  deployments: z.array(z.string()).min(1).max(11).default(["web"]),
  primaryCategorySlug: z.string().trim().min(2).max(80),
  status: z.enum(["draft", "pending_review", "published", "stale_warning", "archived_dead", "rejected"]).default("draft"),
  verificationStatus: z.enum(["unverified", "auto_checked", "verified"]).default("unverified"),
});

function slugify(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 72);
}

export async function GET(req: NextRequest) {
  const auth = await requireStaffActor(req);
  if (!auth.ok) return auth.response;

  const q = req.nextUrl.searchParams.get("q")?.trim();
  const status = req.nextUrl.searchParams.get("status")?.trim();

  let query = auth.service
    .from("tools")
    .select("*, tool_categories(category_id, is_primary, categories(id, slug, name))")
    .order("updated_at", { ascending: false })
    .limit(100);

  if (status) query = query.eq("status", status);
  if (q) {
    const safeQ = q.replace(/[%_(),]/g, " ").trim();
    if (safeQ) query = query.or(`name.ilike.%${safeQ}%,tagline.ilike.%${safeQ}%`);
  }

  const { data, error } = await query;
  if (error) {
    return NextResponse.json({ error: { code: "DATABASE_ERROR", message: error.message } }, { status: 500 });
  }

  return NextResponse.json({ data: { items: data ?? [], actor: auth.actor } }, { status: 200 });
}

export async function POST(req: NextRequest) {
  const auth = await requireStaffActor(req);
  if (!auth.ok) return auth.response;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: { code: "VALIDATION_ERROR", message: "Invalid JSON payload." } }, { status: 400 });
  }

  const parsed = createToolSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: { code: "VALIDATION_ERROR", message: "Invalid tool payload.", details: parsed.error.issues } },
      { status: 400 }
    );
  }

  const d = parsed.data;
  const urlCheck = validateSafePublicUrl(d.websiteUrl);
  if (!urlCheck.valid) {
    return NextResponse.json({ error: { code: "VALIDATION_ERROR", message: urlCheck.reason } }, { status: 400 });
  }

  for (const extraUrl of [d.pricingUrl, d.docsUrl, d.repoUrl]) {
    if (extraUrl) {
      const check = validateSafePublicUrl(extraUrl);
      if (!check.valid) {
        return NextResponse.json({ error: { code: "VALIDATION_ERROR", message: check.reason } }, { status: 400 });
      }
    }
  }

  const slug = d.slug || slugify(d.name);
  const canonicalDomain = normalizeCanonicalDomain(d.websiteUrl);
  const nowIso = new Date().toISOString();

  const { data: catRow } = await auth.service
    .from("categories")
    .select("id")
    .eq("slug", d.primaryCategorySlug)
    .maybeSingle();

  if (!catRow) {
    return NextResponse.json(
      { error: { code: "VALIDATION_ERROR", message: `Unknown category slug: ${d.primaryCategorySlug}` } },
      { status: 400 }
    );
  }

  const { data: created, error } = await auth.service
    .from("tools")
    .insert({
      slug,
      name: d.name,
      tagline: d.tagline,
      summary: d.summary,
      limitations: d.limitations || null,
      website_url: d.websiteUrl,
      canonical_domain: canonicalDomain,
      pricing_url: d.pricingUrl || null,
      docs_url: d.docsUrl || null,
      repo_url: d.repoUrl || null,
      pricing_model: d.pricingModel,
      starting_price_usd: d.startingPriceUsd ?? null,
      free_tier_summary: d.freeTierSummary || null,
      requires_card_for_free: d.requiresCardForFree ?? null,
      requires_signup: d.requiresSignup ?? null,
      is_open_source: Boolean(d.isOpenSource),
      open_source_license: d.openSourceLicense || null,
      has_api: Boolean(d.hasApi),
      mcp_compatible: Boolean(d.mcpCompatible),
      no_training_claim: Boolean(d.noTrainingClaim),
      deployments: d.deployments,
      status: d.status,
      verification_status: d.verificationStatus,
      source_origin: "editorial",
      last_verified_at: d.verificationStatus === "verified" ? nowIso : null,
      published_at: d.status === "published" ? nowIso : null,
    })
    .select("*")
    .single();

  if (error || !created) {
    return NextResponse.json(
      { error: { code: "DATABASE_ERROR", message: error?.message ?? "Failed to create tool." } },
      { status: 500 }
    );
  }

  await auth.service.from("tool_categories").insert({
    tool_id: created.id,
    category_id: catRow.id,
    is_primary: true,
  });

  await auth.service.from("audit_logs").insert({
    actor_id: auth.actor.userId,
    entity_type: "tool",
    entity_id: created.id,
    action: "admin.tool.created",
    diff_payload: { slug: created.slug, status: created.status, verification_status: created.verification_status },
  });

  return NextResponse.json({ data: { item: created } }, { status: 201 });
}
