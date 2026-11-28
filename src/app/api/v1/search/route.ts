import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { checkRateLimit } from "@/lib/cache/redis";
import { getDirectoryTools } from "@/lib/data/directory-service";
import { CANONICAL_CATEGORIES } from "@/lib/taxonomy";
import { EDITORIAL_ARTICLES } from "@/lib/editorial";
import type { DeploymentType, PricingModel } from "@/types/directory";

const searchQuerySchema = z.object({
  q: z.string().max(200).optional(),
  category: z.string().max(80).optional(),
  subcategory: z.string().max(80).optional(),
  pricing: z.string().optional(),
  deployments: z.string().optional(),
  openSource: z.enum(["true", "false"]).optional(),
  hasApi: z.enum(["true", "false"]).optional(),
  mcpCompatible: z.enum(["true", "false"]).optional(),
  noTraining: z.enum(["true", "false"]).optional(),
  verifiedOnly: z.enum(["true", "false"]).optional(),
  sort: z.enum(["relevance", "trending", "newest", "most_saved", "most_upvoted"]).optional(),
  page: z.coerce.number().int().min(1).max(100).optional(),
  limit: z.coerce.number().int().min(1).max(48).optional(),
});

export async function GET(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "anon";
  const rl = await checkRateLimit(`rl:search:${ip}`, 120, 60);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: { code: "RATE_LIMITED", message: "Too many search requests. Please retry shortly." } },
      { status: 429 }
    );
  }

  const rawParams = Object.fromEntries(req.nextUrl.searchParams.entries());
  const parsed = searchQuerySchema.safeParse(rawParams);
  if (!parsed.success) {
    return NextResponse.json(
      { error: { code: "VALIDATION_ERROR", message: "Invalid search query parameters.", details: parsed.error.issues } },
      { status: 400 }
    );
  }

  const p = parsed.data;
  const pricingList = p.pricing ? (p.pricing.split(",").filter(Boolean) as PricingModel[]) : undefined;
  const deploymentList = p.deployments ? (p.deployments.split(",").filter(Boolean) as DeploymentType[]) : undefined;

  const result = await getDirectoryTools({
    q: p.q,
    category: p.category,
    subcategory: p.subcategory,
    pricing: pricingList,
    deployments: deploymentList,
    openSource: p.openSource === "true",
    hasApi: p.hasApi === "true",
    mcpCompatible: p.mcpCompatible === "true",
    noTraining: p.noTraining === "true",
    verifiedOnly: p.verifiedOnly === "true",
    sort: p.sort,
    page: p.page,
    limit: p.limit,
  });

  if (result.dataSource === "error") {
    return NextResponse.json(
      {
        error: {
          code: "DATABASE_ERROR",
          message: result.errorMessage ?? "Failed to query verified tools from PostgreSQL.",
        },
        meta: { dataSource: "error" },
      },
      { status: 503 }
    );
  }

  const qLower = (p.q ?? "").trim().toLowerCase();
  const matchedCategories = CANONICAL_CATEGORIES.filter(
    (c) => !qLower || c.name.toLowerCase().includes(qLower) || c.description.toLowerCase().includes(qLower)
  ).slice(0, 5);

  const matchedGuides = EDITORIAL_ARTICLES.filter(
    (a) => !qLower || a.title.toLowerCase().includes(qLower) || a.summary.toLowerCase().includes(qLower)
  ).slice(0, 3);

  return NextResponse.json(
    {
      data: {
        items: result.items,
        categories: matchedCategories,
        guides: matchedGuides,
      },
      meta: {
        total: result.total,
        page: result.page,
        limit: result.limit,
        dataSource: result.dataSource,
      },
    },
    { status: 200 }
  );
}
