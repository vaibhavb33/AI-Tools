import { afterEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

vi.mock("server-only", () => ({}));

describe("Directory error transparency and admin auth guards", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.resetModules();
  });

  it("returns explicit error state when Supabase query fails instead of silent empty success", async () => {
    vi.doMock("@/lib/supabase/server", () => ({
      isSupabaseConfigured: () => true,
      getPublicSupabaseClient: () => ({
        from: () => ({
          select: () => ({
            eq: () => ({
              order: () => ({
                range: async () => ({
                  data: null,
                  count: null,
                  error: { message: "permission denied for function is_staff" },
                }),
              }),
            }),
          }),
        }),
      }),
    }));

    const { getDirectoryTools } = await import("@/lib/data/directory-service");
    const result = await getDirectoryTools({ limit: 6 });

    expect(result.dataSource).toBe("error");
    expect(result.errorMessage).toContain("permission denied for function is_staff");
    expect(result.items).toEqual([]);
  });

  it("rejects unauthenticated requests to /api/v1/admin/tools with 401", async () => {
    vi.doMock("next/headers", () => ({
      cookies: async () => ({ getAll: () => [] }),
    }));
    vi.doMock("@/lib/supabase/server", () => ({
      isSupabaseConfigured: () => true,
      getPublicSupabaseClient: () => ({
        auth: { getUser: async () => ({ data: { user: null }, error: { message: "Invalid JWT" } }) },
      }),
      getServiceSupabaseClient: () => ({}),
    }));

    const { GET, POST } = await import("@/app/api/v1/admin/tools/route");
    const getRes = await GET(new NextRequest("http://localhost:3000/api/v1/admin/tools"));
    expect(getRes.status).toBe(401);

    const postRes = await POST(
      new NextRequest("http://localhost:3000/api/v1/admin/tools", {
        method: "POST",
        body: JSON.stringify({ name: "Test" }),
      })
    );
    expect(postRes.status).toBe(401);
  });
});
