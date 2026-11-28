import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireStaffActor } from "@/lib/auth/admin-guard";
import { normalizeCanonicalDomain, validateSafePublicUrl } from "@/lib/security/url";

const updateToolSchema = z.object({
  name: z.string().trim().min(2).max(100).optional(),
  tagline: z.string().trim().min(10).max(180).optional(),
  summary: z.string().trim().min(20).max(4000).optional(),
  limitations: z.string().trim().max(1000).nullable().optional(),
  websiteUrl: z.string().trim().url().max(300).optional(),
  pricingUrl: z.string().trim().url().max(300).nullable().optional().or(z.literal("")),
  pricingModel: z
    .enum(["free_forever", "free_no_card", "free_trial", "freemium", "paid", "open_source_byok", "contact_sales"])
    .optional(),
  startingPriceUsd: z.number().min(0).max(100000).nullable().optional(),
  freeTierSummary: z.string().trim().max(300).nullable().optional(),
  requiresCardForFree: z.boolean().nullable().optional(),
  isOpenSource: z.boolean().optional(),
  openSourceLicense: z.string().trim().max(80).nullable().optional(),
  hasApi: z.boolean().optional(),
  mcpCompatible: z.boolean().optional(),
  noTrainingClaim: z.boolean().optional(),
  status: z.enum(["draft", "pending_review", "published", "stale_warning", "archived_dead", "rejected"]).optional(),
  verificationStatus: z.enum(["unverified", "auto_checked", "verified"]).optional(),
  primaryCategorySlug: z.string().trim().min(2).max(80).optional(),
});

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireStaffActor(req);
  if (!auth.ok) return auth.response;

  const { id } = await params;
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: { code: "VALIDATION_ERROR", message: "Invalid JSON payload." } }, { status: 400 });
  }

  const parsed = updateToolSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: { code: "VALIDATION_ERROR", message: "Invalid update payload.", details: parsed.error.issues } },
      { status: 400 }
    );
  }

  const d = parsed.data;
  if (d.websiteUrl) {
    const check = validateSafePublicUrl(d.websiteUrl);
    if (!check.valid) return NextResponse.json({ error: { code: "VALIDATION_ERROR", message: check.reason } }, { status: 400 });
  }
  if (d.pricingUrl) {
    const check = validateSafePublicUrl(d.pricingUrl);
    if (!check.valid) return NextResponse.json({ error: { code: "VALIDATION_ERROR", message: check.reason } }, { status: 400 });
  }

  const patch: Record<string, unknown> = {};
  if (d.name !== undefined) patch.name = d.name;
  if (d.tagline !== undefined) patch.tagline = d.tagline;
  if (d.summary !== undefined) patch.summary = d.summary;
  if (d.limitations !== undefined) patch.limitations = d.limitations;
  if (d.websiteUrl !== undefined) {
    patch.website_url = d.websiteUrl;
    patch.canonical_domain = normalizeCanonicalDomain(d.websiteUrl);
  }
  if (d.pricingUrl !== undefined) patch.pricing_url = d.pricingUrl || null;
  if (d.pricingModel !== undefined) patch.pricing_model = d.pricingModel;
  if (d.startingPriceUsd !== undefined) patch.starting_price_usd = d.startingPriceUsd;
  if (d.freeTierSummary !== undefined) patch.free_tier_summary = d.freeTierSummary;
  if (d.requiresCardForFree !== undefined) patch.requires_card_for_free = d.requiresCardForFree;
  if (d.isOpenSource !== undefined) patch.is_open_source = d.isOpenSource;
  if (d.openSourceLicense !== undefined) patch.open_source_license = d.openSourceLicense;
  if (d.hasApi !== undefined) patch.has_api = d.hasApi;
  if (d.mcpCompatible !== undefined) patch.mcp_compatible = d.mcpCompatible;
  if (d.noTrainingClaim !== undefined) patch.no_training_claim = d.noTrainingClaim;
  if (d.status !== undefined) {
    patch.status = d.status;
    if (d.status === "published") patch.published_at = new Date().toISOString();
  }
  if (d.verificationStatus !== undefined) {
    patch.verification_status = d.verificationStatus;
    if (d.verificationStatus === "verified") patch.last_verified_at = new Date().toISOString();
  }

  let updatedRow: Record<string, unknown> | null = null;
  if (Object.keys(patch).length > 0) {
    const { data, error } = await auth.service.from("tools").update(patch).eq("id", id).select("*").maybeSingle();
    if (error) {
      return NextResponse.json({ error: { code: "DATABASE_ERROR", message: error.message } }, { status: 500 });
    }
    if (!data) {
      return NextResponse.json({ error: { code: "NOT_FOUND", message: "Tool not found." } }, { status: 404 });
    }
    updatedRow = data as Record<string, unknown>;
  }

  if (d.primaryCategorySlug) {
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

    await auth.service.from("tool_categories").update({ is_primary: false }).eq("tool_id", id);
    await auth.service
      .from("tool_categories")
      .upsert({ tool_id: id, category_id: catRow.id, is_primary: true }, { onConflict: "tool_id,category_id" });
  }

  await auth.service.from("audit_logs").insert({
    actor_id: auth.actor.userId,
    entity_type: "tool",
    entity_id: id,
    action: "admin.tool.updated",
    diff_payload: patch,
  });

  return NextResponse.json({ data: { item: updatedRow ?? { id } } }, { status: 200 });
}
