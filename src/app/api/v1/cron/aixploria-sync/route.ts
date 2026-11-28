import { NextRequest, NextResponse } from "next/server";
import { getServiceSupabaseClient } from "@/lib/supabase/server";
import { runAixploriaSync } from "@/lib/discovery/aixploria";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function GET(req: NextRequest) {
  const cronSecret = process.env.CRON_SECRET;
  const authHeader = req.headers.get("authorization");

  if (!cronSecret || authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json(
      { error: { code: "UNAUTHORIZED", message: "Valid CRON_SECRET Bearer token required." } },
      { status: 401 }
    );
  }

  const service = getServiceSupabaseClient();
  if (!service) {
    return NextResponse.json(
      { error: { code: "SERVICE_UNCONFIGURED", message: "Supabase service role credentials missing." } },
      { status: 503 }
    );
  }

  const summary = await runAixploriaSync(service, { maxVerifyUrls: 20, maxCategoryPages: 6 });
  return NextResponse.json({ data: summary }, { status: summary.status === "succeeded" ? 200 : 500 });
}
