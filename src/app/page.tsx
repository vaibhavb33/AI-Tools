import React from "react";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { HeroSearch } from "@/components/home/HeroSearch";
import { ToolCard } from "@/components/tools/ToolCard";
import { NewsletterBox } from "@/components/forms/NewsletterBox";
import { getCategoriesWithCounts, getDirectoryTools } from "@/lib/data/directory-service";
import { EDITORIAL_ARTICLES } from "@/lib/editorial";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [categories, trending, launches] = await Promise.all([
    getCategoriesWithCounts(),
    getDirectoryTools({ sort: "trending", verifiedOnly: true, limit: 6 }),
    getDirectoryTools({ sort: "newest", verifiedOnly: true, limit: 6 }),
  ]);

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://aitoolsdirectory-three.vercel.app";

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${siteUrl}/#organization`,
        name: "VeriStack",
        url: siteUrl,
      },
      {
        "@type": "WebSite",
        "@id": `${siteUrl}/#website`,
        url: siteUrl,
        name: "VeriStack — Verified AI Tools Directory",
        publisher: { "@id": `${siteUrl}/#organization` },
        potentialAction: {
          "@type": "SearchAction",
          target: {
            "@type": "EntryPoint",
            urlTemplate: `${siteUrl}/search?q={search_term_string}`,
          },
          "query-input": "required name=search_term_string",
        },
      },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Hero */}
        <section className="py-12 text-center sm:py-16">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--status-verified-bg)] px-3 py-1 text-xs font-semibold text-[var(--status-verified-fg)]">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            Zero-Hallucination Provenance · Verified Against Official Sources
          </span>
          <h1 className="mx-auto mt-4 max-w-3xl text-3xl font-bold tracking-tight text-ink sm:text-5xl">
            Find Verified AI Tools Without Wrapper Noise or Fake Free Tags.
          </h1>
          <p className="mx-auto mb-8 mt-4 max-w-2xl text-base text-secondary">
            Compare real pricing limits, deployment specs, API/MCP readiness, and fresh vendor verification dates in one
            clean directory.
          </p>
          <HeroSearch />
        </section>

        {/* Popular Categories */}
        <section className="py-8">
          <div className="mb-4 flex items-end justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold text-ink">Popular Categories</h2>
              <p className="text-sm text-secondary">Two-tier taxonomy built around real workflows.</p>
            </div>
            <Link href="/categories" className="text-xs font-semibold text-brand hover:underline">
              All 12 Categories →
            </Link>
          </div>
          <div className="no-scrollbar flex gap-3 overflow-x-auto pb-2">
            {categories.map((cat) => (
              <Link
                key={cat.slug}
                href={`/categories/${cat.slug}`}
                className="shrink-0 rounded-2xl border border-line bg-surface px-4 py-3 text-sm font-semibold text-ink transition-colors hover:border-brand hover:text-brand"
              >
                {cat.name}
                {typeof cat.toolCount === "number" && cat.toolCount > 0 ? (
                  <span className="ml-2 rounded-full bg-subtle px-2 py-0.5 text-xs font-medium text-muted">
                    {cat.toolCount}
                  </span>
                ) : null}
              </Link>
            ))}
          </div>
        </section>

        {/* Trending & Newly Launched */}
        <section className="py-8">
          <div className="mb-4 flex items-end justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold text-ink">Verified Tools Directory</h2>
              <p className="text-sm text-secondary">
                {trending.dataSource === "unconfigured"
                  ? "Connect Supabase & run migrations to load live verified listings."
                  : trending.dataSource === "error"
                    ? "Database connection error while querying verified listings."
                    : `Showing ${trending.items.length} of ${trending.total} verified AI tools.`}
              </p>
            </div>
            <Link href="/tools" className="text-xs font-semibold text-brand hover:underline">
              Explore All Tools →
            </Link>
          </div>

          {trending.dataSource === "error" ? (
            <div role="alert" className="rounded-2xl border border-red-300 bg-[var(--status-danger-bg)] p-8 text-center">
              <h3 className="text-base font-bold text-[var(--status-danger-fg)]">Database Query Failed</h3>
              <p className="mx-auto mt-2 max-w-xl text-sm text-[var(--status-danger-fg)]">
                {trending.errorMessage ?? "Could not retrieve verified AI tools from Supabase PostgreSQL."}
              </p>
            </div>
          ) : trending.items.length > 0 ? (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {trending.items.map((tool) => (
                <ToolCard key={tool.id} tool={tool} />
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-line bg-surface p-8 text-center">
              <h3 className="text-base font-bold text-ink">
                {trending.dataSource === "unconfigured"
                  ? "Awaiting Live Verified Database Connection"
                  : "No Verified Tools Published Yet"}
              </h3>
              <p className="mx-auto mt-2 max-w-xl text-sm text-secondary">
                {trending.dataSource === "unconfigured"
                  ? "No fake or synthetic tool cards are displayed. Once your Supabase environment variables are configured, verified listings appear here automatically."
                  : "Supabase is connected, and 0 verified tools are currently published. Submit a tool or publish verified entries from Admin."}
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-3">
                <Link
                  href="/submit"
                  className="rounded-xl bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-brand-hover"
                >
                  Submit a Verified Tool
                </Link>
                <Link
                  href="/categories"
                  className="rounded-xl border border-line-strong bg-surface px-4 py-2 text-sm font-semibold text-ink hover:bg-subtle"
                >
                  Browse Categories
                </Link>
              </div>
            </div>
          )}
        </section>

        {/* Newly Launched */}
        {launches.items.length > 0 && (
          <section className="py-8">
            <div className="mb-4 flex items-end justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold text-ink">Newly Launched &amp; Verified</h2>
                <p className="text-sm text-secondary">Added after live URL reachability and pricing-page checks.</p>
              </div>
              <Link href="/launches" className="text-xs font-semibold text-brand hover:underline">
                All Launches →
              </Link>
            </div>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {launches.items.map((tool) => (
                <ToolCard key={tool.id} tool={tool} />
              ))}
            </div>
          </section>
        )}

        {/* Editorial & Collections */}
        <section className="py-8">
          <div className="mb-4 flex items-end justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold text-ink">Verification Methodology &amp; Buyer Guides</h2>
              <p className="text-sm text-secondary">How we audit pricing, privacy claims, and local deployment stacks.</p>
            </div>
            <Link href="/editorial" className="text-xs font-semibold text-brand hover:underline">
              Read Editorial →
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {EDITORIAL_ARTICLES.map((article) => (
              <Link
                key={article.slug}
                href={`/editorial/${article.slug}`}
                className="rounded-2xl border border-line bg-surface p-6 transition-colors hover:border-line-strong"
              >
                <span className="rounded-full bg-brand-soft px-2.5 py-0.5 text-xs font-semibold text-brand">
                  {article.category} · {article.readMinutes} min read
                </span>
                <h3 className="mt-3 text-lg font-bold text-ink">{article.title}</h3>
                <p className="mt-1.5 text-sm text-secondary">{article.summary}</p>
              </Link>
            ))}
          </div>
        </section>

        {/* Newsletter */}
        <section className="py-8">
          <NewsletterBox />
        </section>
      </div>
    </>
  );
}
