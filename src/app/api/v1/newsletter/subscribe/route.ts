import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { checkRateLimit } from "@/lib/cache/redis";
import { getServiceSupabaseClient } from "@/lib/supabase/server";

const subscribeSchema = z.object({
  email: z.string().trim().email().max(180),
});

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "anon";
  const rl = await checkRateLimit(`rl:newsletter:${ip}`, 5, 60);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: { code: "RATE_LIMITED", message: "Please wait a moment before subscribing again." } },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: { code: "VALIDATION_ERROR", message: "Invalid JSON payload." } }, { status: 400 });
  }

  const parsed = subscribeSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: { code: "VALIDATION_ERROR", message: "Enter a valid email address." } },
      { status: 400 }
    );
  }

  const supabase = getServiceSupabaseClient();
  if (!supabase) {
    return NextResponse.json(
      {
        error: {
          code: "SERVICE_UNCONFIGURED",
          message: "Newsletter subscription requires Supabase & Resend environment configuration.",
        },
      },
      { status: 503 }
    );
  }

  const { error } = await supabase
    .from("newsletter_subscribers")
    .upsert({ email: parsed.data.email, status: "pending_confirm" }, { onConflict: "email" });

  if (error) {
    return NextResponse.json({ error: { code: "INTERNAL_ERROR", message: "Unable to queue subscription." } }, { status: 500 });
  }

  return NextResponse.json(
    { data: { status: "pending_confirm", message: "Confirmation email queued." } },
    { status: 202 }
  );
}
