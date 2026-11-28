import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink, ShieldCheck } from "lucide-react";
import { getToolBySlug } from "@/lib/data/directory-service";
import { DEPLOYMENT_LABELS, PRICING_MODEL_META } from "@/lib/taxonomy";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const tool = await getToolBySlug(slug);
  if (!tool) return { title: "Tool Not Found", robots: { index: false, follow: false } };

  return {
    title: `${tool.name} — Pricing, Specs & Alternatives`,
    description: tool.tagline,
    alternates: { canonical: `/tools/${tool.slug}` },
  };
}

export default async function ToolDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const tool = await getToolBySlug(slug);
  if (!tool) notFound();

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://aitoolsdirectory-three.vercel.app";
  const pricingMeta = PRICING_MODEL_META[tool.pricingModel];
  const isFree = ["free_forever", "free_no_card", "open_source_byok"].includes(tool.pricingModel);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: tool.name,
    description: tool.summary,
    url: `${siteUrl}/tools/${tool.slug}`,
    sameAs: tool.websiteUrl,
    dateModified: tool.updatedAt,
    ...(isFree
      ? { offers: { "@type": "Offer", price: "0", priceCurrency: "USD" } }
      : tool.startingPriceUsd !== null
        ? { offers: { "@type": "Offer", price: String(tool.startingPriceUsd), priceCurrency: "USD" } }
        : {}),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <nav aria-label="Breadcrumb" className="mb-4 text-xs text-muted">
          <Link href="/" className="hover:text-brand">Home</Link> ›{" "}
          <Link href={`/categories/${tool.categorySlug}`} className="hover:text-brand">{tool.categoryName}</Link> ›{" "}
          <span className="text-ink">{tool.name}</span>
        </nav>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
          <div className="space-y-6">
            <div className="rounded-2xl border border-line bg-surface p-6">
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="text-2xl font-bold text-ink sm:text-3xl">{tool.name}</h1>
                {tool.verificationStatus === "verified" && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[var(--status-verified-bg)] px-2.5 py-1 text-xs font-semibold text-[var(--status-verified-fg)]">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    Verified {tool.lastVerifiedAt ? tool.lastVerifiedAt.slice(0, 10) : ""}
                  </span>
                )}
              </div>
              <p className="mt-2 text-base text-secondary">{tool.tagline}</p>
              <div className="mt-4 flex flex-wrap gap-3">
                <Link
                  href={`/alternatives/${tool.slug}`}
                  className="rounded-xl border border-line-strong px-4 py-2 text-xs font-semibold text-ink hover:bg-subtle"
                >
                  View Alternatives
                </Link>
                <Link
                  href={`/compare?tools=${encodeURIComponent(tool.slug)}`}
                  className="rounded-xl border border-line-strong px-4 py-2 text-xs font-semibold text-ink hover:bg-subtle"
                >
                  Compare Side-by-Side
                </Link>
              </div>
            </div>

            <div className="rounded-2xl border border-line bg-surface p-6">
              <h2 className="text-lg font-bold text-ink">Overview</h2>
              <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-secondary">{tool.summary}</p>
            </div>

            {tool.pricingTiers.length > 0 && (
              <div className="rounded-2xl border border-line bg-surface p-6">
                <h2 className="text-lg font-bold text-ink">Verified Pricing Tiers</h2>
                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {tool.pricingTiers.map((tier) => (
                    <div key={tier.id} className="rounded-xl border border-line bg-canvas p-4">
                      <div className="font-bold text-ink">{tier.planName}</div>
                      <div className="mt-1 text-lg font-bold text-brand">
                        {tier.priceAmount !== null ? `$${tier.priceAmount} / ${tier.billingPeriod}` : tier.billingPeriod}
                      </div>
                      {tier.limitsSummary && <p className="mt-1.5 text-xs text-secondary">{tier.limitsSummary}</p>}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {tool.limitations && (
              <div className="rounded-2xl border border-line bg-surface p-6">
                <h2 className="text-lg font-bold text-ink">Documented Limitations</h2>
                <p className="mt-2 text-sm text-secondary">{tool.limitations}</p>
              </div>
            )}
          </div>

          <aside className="space-y-4">
            <div className="rounded-2xl border border-line bg-surface p-5">
              <h2 className="text-sm font-bold text-ink">Access &amp; Provenance</h2>
              <div className="mt-2 text-xs font-semibold text-brand">{pricingMeta.label}</div>
              {tool.freeTierSummary && <p className="mt-1 text-xs text-secondary">{tool.freeTierSummary}</p>}
              <a
                href={tool.websiteUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-hover"
              >
                Visit Official Website <ExternalLink className="h-4 w-4" />
              </a>
              {tool.pricingUrl && (
                <a
                  href={tool.pricingUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 inline-flex w-full items-center justify-center gap-1 text-xs font-semibold text-brand hover:underline"
                >
                  Verify Source Pricing Page <ExternalLink className="h-3 w-3" />
                </a>
              )}
              <Link
                href={`/claim/${tool.slug}`}
                className="mt-3 block w-full rounded-xl border border-line-strong px-3 py-2 text-center text-xs font-semibold text-ink hover:bg-subtle"
              >
                Claim This Listing
              </Link>
            </div>

            <div className="rounded-2xl border border-line bg-surface p-5">
              <h2 className="text-sm font-bold text-ink">Technical &amp; Privacy Specs</h2>
              <ul className="mt-3 space-y-2 text-xs text-secondary">
                <li>Deployments: {tool.deployments.map((d) => DEPLOYMENT_LABELS[d]).join(", ")}</li>
                <li>Open Source: {tool.isOpenSource ? `Yes (${tool.openSourceLicense ?? "Listed"})` : "No"}</li>
                <li>Public API: {tool.hasApi ? "Yes" : "Not Verified"}</li>
                <li>MCP Compatible: {tool.mcpCompatible ? "Yes" : "No"}</li>
                <li>No-Training Claim: {tool.noTrainingClaim ? "Yes" : "Not Verified"}</li>
              </ul>
            </div>
          </aside>
        </div>
      </div>
    </>
  );
}
