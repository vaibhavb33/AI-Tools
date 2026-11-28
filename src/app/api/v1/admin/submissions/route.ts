import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireStaffActor } from "@/lib/auth/admin-guard";

const reviewSchema = z.object({
  submissionId: z.string().uuid(),
  action: z.enum(["approve", "reject"]),
  reviewNotes: z.string().trim().max(1000).optional(),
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

  const { data, error } = await auth.service
    .from("tool_submissions")
    .select("*, categories:primary_category_id(slug, name)")
    .order("created_at", { ascending: false })
    .limit(100);

  if (error) {
    return NextResponse.json({ error: { code: "DATABASE_ERROR", message: error.message } }, { status: 500 });
  }

  return NextResponse.json({ data: { items: data ?? [] } }, { status: 200 });
}

export async function PATCH(req: NextRequest) {
  const auth = await requireStaffActor(req);
  if (!auth.ok) return auth.response;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: { code: "VALIDATION_ERROR", message: "Invalid JSON." } }, { status: 400 });
  }

  const parsed = reviewSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: { code: "VALIDATION_ERROR", message: "Invalid submission review payload.", details: parsed.error.issues } },
      { status: 400 }
    );
  }

  const { data: sub, error: fetchErr } = await auth.service
    .from("tool_submissions")
    .select("*")
    .eq("id", parsed.data.submissionId)
    .maybeSingle();

  if (fetchErr || !sub) {
    return NextResponse.json(
      { error: { code: "NOT_FOUND", message: fetchErr?.message ?? "Submission not found." } },
      { status: 404 }
    );
  }

  const nowIso = new Date().toISOString();

  if (parsed.data.action === "reject") {
    const { data: rejected, error: rejErr } = await auth.service
      .from("tool_submissions")
      .update({
        status: "rejected",
        review_notes: parsed.data.reviewNotes ?? null,
        reviewed_by: auth.actor.userId,
        reviewed_at: nowIso,
      })
      .eq("id", sub.id)
      .select("*")
      .single();

    if (rejErr) {
      return NextResponse.json({ error: { code: "DATABASE_ERROR", message: rejErr.message } }, { status: 500 });
    }
    return NextResponse.json({ data: { submission: rejected } }, { status: 200 });
  }

  const baseSlug = slugify(sub.tool_name);
  const uniqueSlug = `${baseSlug}-${sub.id.slice(0, 4)}`;
  const rawSummary = sub.notes || `${sub.tool_name} verified directory listing.`;
  const summary = rawSummary.length >= 20 ? rawSummary.slice(0, 4000) : `${rawSummary} Official site: ${sub.website_url}`;
  const tagline = (rawSummary.length >= 10 ? rawSummary : `${sub.tool_name} AI software listing.`).slice(0, 180);

  const { data: createdTool, error: createErr } = await auth.service
    .from("tools")
    .insert({
      slug: uniqueSlug,
      name: sub.tool_name,
      tagline,
      summary,
      website_url: sub.website_url,
      canonical_domain: sub.canonical_domain,
      pricing_url: sub.pricing_url,
      pricing_model: sub.pricing_model ?? "freemium",
      deployments: sub.deployments ?? ["web"],
      status: "published",
      verification_status: "verified",
      source_origin: "submission",
      last_verified_at: nowIso,
      published_at: nowIso,
    })
    .select("*")
    .single();

  if (createErr || !createdTool) {
    return NextResponse.json(
      { error: { code: "DATABASE_ERROR", message: createErr?.message ?? "Failed to publish approved tool." } },
      { status: 500 }
    );
  }

  if (sub.primary_category_id) {
    await auth.service.from("tool_categories").insert({
      tool_id: createdTool.id,
      category_id: sub.primary_category_id,
      is_primary: true,
    });
  }

  const { data: approvedSub } = await auth.service
    .from("tool_submissions")
    .update({
      status: "approved",
      matched_tool_id: createdTool.id,
      review_notes: parsed.data.reviewNotes ?? null,
      reviewed_by: auth.actor.userId,
      reviewed_at: nowIso,
    })
    .eq("id", sub.id)
    .select("*")
    .single();

  await auth.service.from("audit_logs").insert({
    actor_id: auth.actor.userId,
    entity_type: "tool_submission",
    entity_id: sub.id,
    action: "admin.submission.approved",
    diff_summary: { tool_id: createdTool.id, slug: createdTool.slug },
  });

  return NextResponse.json({ data: { submission: approvedSub, tool: createdTool } }, { status: 200 });
}
