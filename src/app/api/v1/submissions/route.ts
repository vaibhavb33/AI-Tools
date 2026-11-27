import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { checkRateLimit } from "@/lib/cache/redis";
import { normalizeCanonicalDomain, validateSafePublicUrl } from "@/lib/security/url";
import { getServiceSupabaseClient } from "@/lib/supabase/server";

const submissionSchema = z.object({
  toolName: z.string().trim().min(2).max(100),
  websiteUrl: z.string().trim().url().max(300),
  pricingUrl: z.string().trim().url().max(300).optional().or(z.literal("")),
  pricingModel: z.enum([
    "free_forever",
    "free_no_card",
    "free_trial",
    "freemium",
    "paid",
    "open_source_byok",
    "contact_sales",
  ]),
  primaryCategorySlug: z.string().trim().min(2).max(80),
  deployments: z.array(z.string()).min(1).max(11),
  description: z.string().trim().min(20).max(2000),
  submitterEmail: z.string().trim().email().max(180),
});

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "anon";
  const rl = await checkRateLimit(`rl:submit:${ip}`, 15, 86400);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: { code: "RATE_LIMITED", message: "Daily submission limit reached. Please try again tomorrow." } },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: { code: "VALIDATION_ERROR", message: "Invalid JSON payload." } }, { status: 400 });
  }

  const parsed = submissionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: { code: "VALIDATION_ERROR", message: "Please correct the highlighted fields.", details: parsed.error.issues } },
      { status: 400 }
    );
  }

  const urlCheck = validateSafePublicUrl(parsed.data.websiteUrl);
  if (!urlCheck.valid) {
    return NextResponse.json(
      { error: { code: "VALIDATION_ERROR", message: urlCheck.reason } },
      { status: 400 }
    );
  }

  if (parsed.data.pricingUrl) {
    const pricingCheck = validateSafePublicUrl(parsed.data.pricingUrl);
    if (!pricingCheck.valid) {
      return NextResponse.json(
        { error: { code: "VALIDATION_ERROR", message: `Pricing URL invalid: ${pricingCheck.reason}` } },
        { status: 400 }
      );
    }
  }

  const canonicalDomain = normalizeCanonicalDomain(parsed.data.websiteUrl);
  const supabase = getServiceSupabaseClient();

  if (!supabase) {
    return NextResponse.json(
      {
        error: {
          code: "SERVICE_UNCONFIGURED",
          message:
            "Submission validated cleanly, but the database backend (Supabase) is not configured yet. Configure Supabase environment variables to persist submissions.",
        },
        meta: { canonicalDomain },
      },
      { status: 503 }
    );
  }

  const { data: existingTool } = await supabase
    .from("tools")
    .select("slug, status")
    .eq("canonical_domain", canonicalDomain)
    .in("status", ["pending_review", "published", "stale_warning"])
    .maybeSingle();

  if (existingTool) {
    return NextResponse.json(
      {
        error: {
          code: "DUPLICATE_DOMAIN",
          message: `A listing for ${canonicalDomain} already exists (${existingTool.status}).`,
          details: { existingToolSlug: existingTool.slug, status: existingTool.status },
        },
      },
      { status: 409 }
    );
  }

  const { data: categoryRow } = await supabase
    .from("categories")
    .select("id")
    .eq("slug", parsed.data.primaryCategorySlug)
    .maybeSingle();

  if (!categoryRow) {
    return NextResponse.json(
      { error: { code: "VALIDATION_ERROR", message: "Selected category was not found in database." } },
      { status: 400 }
    );
  }

  const { data: inserted, error } = await supabase
    .from("tool_submissions")
    .insert({
      submitter_email: parsed.data.submitterEmail,
      tool_name: parsed.data.toolName,
      website_url: parsed.data.websiteUrl,
      canonical_domain: canonicalDomain,
      pricing_url: parsed.data.pricingUrl || null,
      pricing_model: parsed.data.pricingModel,
      primary_category_id: categoryRow.id,
      deployments: parsed.data.deployments,
      description: parsed.data.description,
      status: "pending_fetch",
    })
    .select("id, status")
    .single();

  if (error || !inserted) {
    return NextResponse.json(
      { error: { code: "INTERNAL_ERROR", message: "Unable to record submission." } },
      { status: 500 }
    );
  }

  return NextResponse.json(
    { data: { submissionId: inserted.id, status: inserted.status, canonicalDomain } },
    { status: 202 }
  );
}
