import { NextRequest, NextResponse } from "next/server";
import { requireStaffActor } from "@/lib/auth/admin-guard";
import { AIXPLORIA_SOURCE_KEY, AIXPLORIA_SOURCE_NAME, runAixploriaSync } from "@/lib/discovery/aixploria";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function GET(req: NextRequest) {
  const auth = await requireStaffActor(req);
  if (!auth.ok) return auth.response;

  const statusFilter = req.nextUrl.searchParams.get("status")?.trim();
  const q = req.nextUrl.searchParams.get("q")?.trim();

  const [{ data: source }, { data: history }, { data: allStatuses }] = await Promise.all([
    auth.service.from("discovery_sources").select("*").eq("source_key", AIXPLORIA_SOURCE_KEY).maybeSingle(),
    auth.service
      .from("automation_job_runs")
      .select("*")
      .eq("job_name", "aixploria_daily_sync")
      .order("started_at", { ascending: false })
      .limit(15),
    auth.service
      .from("discovery_candidates")
      .select("status")
      .eq("source_name", AIXPLORIA_SOURCE_NAME),
  ]);

  const counts = {
    discovered: 0,
    pending_verification: 0,
    verified: 0,
    published: 0,
    rejected: 0,
    inactive: 0,
    duplicate: 0,
  };

  for (const row of (allStatuses ?? []) as Array<{ status: string }>) {
    if (row.status in counts) {
      counts[row.status as keyof typeof counts]++;
    } else if (row.status === "pending_review") {
      counts.pending_verification++;
    } else if (row.status === "approved") {
      counts.published++;
    }
  }

  let candidateQuery = auth.service
    .from("discovery_candidates")
    .select("*")
    .eq("source_name", AIXPLORIA_SOURCE_NAME)
    .order("last_seen_at", { ascending: false })
    .limit(100);

  if (statusFilter && statusFilter !== "all") {
    candidateQuery = candidateQuery.eq("status", statusFilter);
  }
  if (q) {
    const safeQ = q.replace(/[%_(),]/g, " ").trim();
    if (safeQ) {
      candidateQuery = candidateQuery.or(`tool_name.ilike.%${safeQ}%,source_category.ilike.%${safeQ}%`);
    }
  }

  const { data: candidates, error: candErr } = await candidateQuery;
  if (candErr) {
    return NextResponse.json({ error: { code: "DATABASE_ERROR", message: candErr.message } }, { status: 500 });
  }

  return NextResponse.json(
    {
      data: {
        source,
        counts,
        history: history ?? [],
        candidates: candidates ?? [],
      },
    },
    { status: 200 }
  );
}

export async function POST(req: NextRequest) {
  const auth = await requireStaffActor(req);
  if (!auth.ok) return auth.response;

  const summary = await runAixploriaSync(auth.service, { maxVerifyUrls: 15, maxCategoryPages: 4 });

  await auth.service.from("audit_logs").insert({
    actor_id: auth.actor.userId,
    actor_role: auth.actor.role,
    entity_type: "discovery_source",
    action: "admin.source.aixploria.sync",
    diff_payload: summary,
  });

  return NextResponse.json(
    { data: summary },
    { status: summary.status === "succeeded" ? 200 : 500 }
  );
}
