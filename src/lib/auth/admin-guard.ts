import "server-only";
import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { getPublicSupabaseClient, getServiceSupabaseClient } from "@/lib/supabase/server";

export interface StaffActor {
  userId: string;
  email: string;
  role: "moderator" | "admin" | "super_admin";
}

export type StaffAuthResult =
  | { ok: true; actor: StaffActor; service: NonNullable<ReturnType<typeof getServiceSupabaseClient>> }
  | { ok: false; response: NextResponse };

const STAFF_ROLES = new Set(["moderator", "admin", "super_admin"]);

export async function requireStaffActor(req: NextRequest): Promise<StaffAuthResult> {
  const service = getServiceSupabaseClient();
  const publicClient = getPublicSupabaseClient();
  if (!service || !publicClient) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: { code: "SERVICE_UNCONFIGURED", message: "Supabase server credentials are not configured." } },
        { status: 503 }
      ),
    };
  }

  let userId: string | null = null;
  let userEmail = "";

  const authHeader = req.headers.get("authorization");
  const bearer = authHeader?.toLowerCase().startsWith("bearer ") ? authHeader.slice(7).trim() : "";

  if (bearer) {
    const { data, error } = await publicClient.auth.getUser(bearer);
    if (!error && data.user) {
      userId = data.user.id;
      userEmail = data.user.email ?? "";
    }
  }

  if (!userId) {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (url && anonKey) {
      const cookieStore = await cookies();
      const ssrClient = createServerClient(url, anonKey, {
        cookies: {
          getAll: () => cookieStore.getAll(),
          setAll: () => {},
        },
      });
      const { data, error } = await ssrClient.auth.getUser();
      if (!error && data.user) {
        userId = data.user.id;
        userEmail = data.user.email ?? "";
      }
    }
  }

  if (!userId) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: { code: "UNAUTHORIZED", message: "Sign in with an administrator account to access this endpoint." } },
        { status: 401 }
      ),
    };
  }

  const { data: profile, error: profileErr } = await service
    .from("profiles")
    .select("role, is_suspended, email")
    .eq("id", userId)
    .maybeSingle();

  if (profileErr) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: { code: "DATABASE_ERROR", message: `Failed to verify admin role: ${profileErr.message}` } },
        { status: 500 }
      ),
    };
  }

  if (!profile || profile.is_suspended || !STAFF_ROLES.has(profile.role)) {
    return {
      ok: false,
      response: NextResponse.json(
        {
          error: {
            code: "FORBIDDEN",
            message: "This account does not have moderator or admin permissions.",
            details: { userId, email: userEmail, role: profile?.role ?? "none" },
          },
        },
        { status: 403 }
      ),
    };
  }

  return {
    ok: true,
    actor: {
      userId,
      email: profile.email ?? userEmail,
      role: profile.role as StaffActor["role"],
    },
    service,
  };
}
