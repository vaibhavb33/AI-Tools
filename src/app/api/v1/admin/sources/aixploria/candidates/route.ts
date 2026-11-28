import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireStaffActor } from "@/lib/auth/admin-guard";
import { verifyOfficialToolUrl } from "@/lib/discovery/aixploria";
import { normalizeCanonicalDomain, validateSafePublicUrl } from "@/lib/security/url";

const candidateActionSchema = z.object({
  candidateId: z.string().uuid(),
  action: z.enum(["verify", "publish", "reject", "inactive"]),
  officialUrl: z.string().trim().url().max(300).optional(),
  tagline: z.string().trim().min(10).max(180).optional(),
  summary: z.string().trim().min(20).max(4000).optional(),
  primaryCategorySlug: z.string().trim().min(2).max(80).optional(),
  pricingModel: z
    .enum(["free_forever", "free_no_card", "free_trial", "freemium", "paid", "open_source_byok", "contact_sales"])
    .optional(),
});

function slugify(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 72);
}

export async function PATCH(req: NextRequest) {
  const auth = await requireStaffActor(req);
  if (!auth.ok) return auth.response;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: { code: "VALIDATION_ERROR", message: "Invalid JSON payload." } }, { status: 400 });
  }

  const parsed = candidateActionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: { code: "VALIDATION_ERROR", message: "Invalid candidate action.", details: parsed.error.issues } },
      { status: 400 }
    );
  }

  const d = parsed.data;
  const { data: candidate, error: fetchErr } = await auth.service
    .from("discovery_candidates")
    .select("*")
    .eq("id", d.candidateId)
    .maybeSingle();

  if (fetchErr || !candidate) {
    return NextResponse.json(
      { error: { code: "NOT_FOUND", message: fetchErr?.message ?? "Discovery candidate not found." } },
      { status: 404 }
    );
  }

  const nowIso = new Date().toISOString();

  if (d.action === "reject" || d.action === "inactive") {
    const newStatus = d.action === "reject" ? "rejected" : "inactive";
    const { data: updated, error: updErr } = await auth.service
      .from("discovery_candidates")
      .update({
        status: newStatus,
        reviewed_by: auth.actor.userId,
        reviewed_at: nowIso,
      })
      .eq("id", candidate.id)
      .select("*")
      .single();

    if (updErr) {
      return NextResponse.json({ error: { code: "DATABASE_ERROR", message: updErr.message } }, { status: 500 });
    }
    return NextResponse.json({ data: { candidate: updated } }, { status: 200 });
  }

  const targetUrl = d.officialUrl ?? candidate.official_url;
  if (!targetUrl) {
    return NextResponse.json(
      {
        error: {
          code: "OFFICIAL_URL_REQUIRED",
          message: "An official external product URL must be provided and verified before verification or publishing.",
        },
      },
      { status: 400 }
    );
  }

  const urlCheck = validateSafePublicUrl(targetUrl);
  if (!urlCheck.valid) {
    return NextResponse.json({ error: { code: "VALIDATION_ERROR", message: urlCheck.reason } }, { status: 400 });
  }

  const verifyRes = await verifyOfficialToolUrl(targetUrl);
  const finalOfficialUrl = verifyRes.finalUrl ?? targetUrl;
  const canonicalDomain = normalizeCanonicalDomain(finalOfficialUrl);

  if (d.action === "verify") {
    const newStatus = verifyRes.reachable ? "verified" : "pending_verification";
    const { data: updated, error: updErr } = await auth.service
      .from("discovery_candidates")
      .update({
        official_url: finalOfficialUrl,
        canonical_domain: canonicalDomain,
        official_http_status: verifyRes.httpStatus,
        official_verified_at: verifyRes.reachable ? nowIso : null,
        status: newStatus,
        last_checked_at: nowIso,
        extracted_payload: {
          ...(candidate.extracted_payload ?? {}),
          verifiedUrl: finalOfficialUrl,
          pricingUrl: verifyRes.pricingUrl,
          officialTitle: verifyRes.pageTitle,
          officialDescription: verifyRes.metaDescription,
          verificationError: verifyRes.error ?? null,
        },
      })
      .eq("id", candidate.id)
      .select("*")
      .single();

    if (updErr) {
      return NextResponse.json({ error: { code: "DATABASE_ERROR", message: updErr.message } }, { status: 500 });
    }
    return NextResponse.json({ data: { candidate: updated, verification: verifyRes } }, { status: 200 });
  }

  // Publish action requires reachable official URL (never publish unverified records)
  if (!verifyRes.reachable && !candidate.official_verified_at) {
    return NextResponse.json(
      {
        error: {
          code: "VERIFICATION_REQUIRED",
          message: `Cannot publish unverified listing: ${verifyRes.error ?? `HTTP ${verifyRes.httpStatus ?? "unreachable"}`}`,
        },
      },
      { status: 422 }
    );
  }

  // Check duplicate canonical domain in public.tools
  const { data: dupTool } = await auth.service
    .from("tools")
    .select("id, slug")
    .eq("canonical_domain", canonicalDomain)
    .in("status", ["pending_review", "published", "stale_warning"])
    .maybeSingle();

  if (dupTool) {
    await auth.service
      .from("discovery_candidates")
      .update({
        status: "duplicate",
        duplicate_of_tool_id: dupTool.id,
        reviewed_by: auth.actor.userId,
        reviewed_at: nowIso,
      })
      .eq("id", candidate.id);

    return NextResponse.json(
      {
        error: {
          code: "DUPLICATE_DOMAIN",
          message: `Domain ${canonicalDomain} is already published as /tools/${dupTool.slug}. Marked candidate as duplicate.`,
        },
      },
      { status: 409 }
    );
  }

  const categorySlug = d.primaryCategorySlug ?? candidate.mapped_category_slug ?? "productivity-knowledge";
  const { data: catRow } = await auth.service.from("categories").select("id, name").eq("slug", categorySlug).maybeSingle();

  const payload = (candidate.extracted_payload ?? {}) as Record<string, unknown>;
  const pricingModel = d.pricingModel ?? (payload.pricingModel as string) ?? "freemium";

  const generatedTagline =
    d.tagline ??
    (payload.generatedTagline as string) ??
    `${candidate.tool_name} — ${verifyRes.pageTitle ?? `${catRow?.name ?? "AI"} platform (${canonicalDomain})`}`.slice(0, 175);

  const generatedSummary =
    d.summary ??
    (payload.generatedSummary as string) ??
    `${candidate.tool_name} (${canonicalDomain}) verified against official site ${finalOfficialUrl}${verifyRes.metaDescription ? `: ${verifyRes.metaDescription}` : "."} Discovered via AIxploria Ultimate AI List.`;

  const baseSlug = slugify(candidate.tool_name);
  const slug = `${baseSlug}-${candidate.id.slice(0, 4)}`;

  const { data: createdTool, error: createErr } = await auth.service
    .from("tools")
    .insert({
      slug,
      name: candidate.tool_name,
      tagline: generatedTagline.length >= 10 ? generatedTagline.slice(0, 180) : `${candidate.tool_name} verified AI tool.`,
      summary: generatedSummary.length >= 20 ? generatedSummary.slice(0, 4000) : `${generatedSummary} Official website: ${finalOfficialUrl}`,
      website_url: finalOfficialUrl,
      canonical_domain: canonicalDomain,
      pricing_url: (payload.pricingUrl as string) ?? verifyRes.pricingUrl ?? null,
      pricing_model: pricingModel,
      deployments: ["web"],
      status: "published",
      verification_status: "verified",
      source_origin: "api_feed",
      last_verified_at: nowIso,
      last_http_status: verifyRes.httpStatus ?? candidate.official_http_status ?? 200,
      published_at: nowIso,
    })
    .select("*")
    .single();

  if (createErr || !createdTool) {
    return NextResponse.json(
      { error: { code: "DATABASE_ERROR", message: createErr?.message ?? "Failed to publish tool." } },
      { status: 500 }
    );
  }

  if (catRow) {
    await auth.service.from("tool_categories").insert({
      tool_id: createdTool.id,
      category_id: catRow.id,
      is_primary: true,
    });
  }

  const { data: publishedCandidate } = await auth.service
    .from("discovery_candidates")
    .update({
      official_url: finalOfficialUrl,
      canonical_domain: canonicalDomain,
      official_http_status: verifyRes.httpStatus ?? candidate.official_http_status,
      official_verified_at: candidate.official_verified_at ?? nowIso,
      status: "published",
      duplicate_of_tool_id: createdTool.id,
      reviewed_by: auth.actor.userId,
      reviewed_at: nowIso,
    })
    .eq("id", candidate.id)
    .select("*")
    .single();

  await auth.service.from("audit_logs").insert({
    actor_id: auth.actor.userId,
    actor_role: auth.actor.role,
    entity_type: "discovery_candidate",
    entity_id: candidate.id,
    action: "admin.source.aixploria.published",
    diff_payload: { tool_id: createdTool.id, slug: createdTool.slug, official_url: finalOfficialUrl },
  });

  return NextResponse.json({ data: { candidate: publishedCandidate, tool: createdTool } }, { status: 200 });
}
