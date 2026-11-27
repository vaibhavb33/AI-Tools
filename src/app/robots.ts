import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://aitoolsdirectory-three.vercel.app";
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin", "/dashboard", "/claim", "/login", "/register", "/api", "/out", "/search"],
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
