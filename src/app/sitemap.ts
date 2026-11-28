import type { MetadataRoute } from "next";
import { CANONICAL_CATEGORIES } from "@/lib/taxonomy";
import { EDITORIAL_ARTICLES } from "@/lib/editorial";
import { getPublicSupabaseClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://aitoolsdirectory-three.vercel.app";
  const now = new Date();

  const staticRoutes = [
    "",
    "/tools",
    "/tools/free",
    "/tools/open-source",
    "/categories",
    "/launches",
    "/trending",
    "/collections",
    "/submit",
    "/pricing",
    "/editorial",
  ].map((path) => ({
    url: `${siteUrl}${path}`,
    lastModified: now,
    changeFrequency: "daily" as const,
    priority: path === "" ? 1.0 : 0.8,
  }));

  const categoryRoutes = CANONICAL_CATEGORIES.flatMap((cat) => [
    {
      url: `${siteUrl}/categories/${cat.slug}`,
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    },
    ...cat.subcategories.map((sub) => ({
      url: `${siteUrl}/categories/${cat.slug}/${sub.slug}`,
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: 0.6,
    })),
  ]);

  const editorialRoutes = EDITORIAL_ARTICLES.map((a) => ({
    url: `${siteUrl}/editorial/${a.slug}`,
    lastModified: new Date(a.updatedAt),
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  let toolRoutes: MetadataRoute.Sitemap = [];
  const supabase = getPublicSupabaseClient();
  if (supabase) {
    const { data } = await supabase
      .from("tools")
      .select("slug, updated_at")
      .eq("status", "published")
      .limit(500);
    if (data) {
      toolRoutes = data.map((t) => ({
        url: `${siteUrl}/tools/${t.slug}`,
        lastModified: new Date(t.updated_at),
        changeFrequency: "weekly" as const,
        priority: 0.8,
      }));
    }
  }

  return [...staticRoutes, ...categoryRoutes, ...editorialRoutes, ...toolRoutes];
}
