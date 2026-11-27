import React from "react";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-line bg-surface py-12 text-sm text-secondary">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <Link href="/" className="mb-3 flex items-center gap-2.5 font-bold text-ink">
              <span className="grid h-7 w-7 place-items-center rounded-lg bg-brand text-xs font-extrabold text-white">
                V
              </span>
              <span>VeriStack</span>
            </Link>
            <p className="mb-4 text-xs leading-relaxed text-secondary">
              Every listing is checked against official vendor homepages and pricing sources. Zero fabricated features,
              pricing, or synthetic ratings.
            </p>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--status-verified-bg)] px-2.5 py-1 text-xs font-semibold text-[var(--status-verified-fg)]">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              Provenance Standard v1.0
            </span>
          </div>

          <div>
            <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-ink">Discover</h3>
            <ul className="space-y-2 text-xs">
              <li><Link href="/tools" className="hover:text-brand">Explore All Tools</Link></li>
              <li><Link href="/tools/free" className="hover:text-brand">Free AI Tools</Link></li>
              <li><Link href="/tools/open-source" className="hover:text-brand">Open-Source &amp; Local AI</Link></li>
              <li><Link href="/categories" className="hover:text-brand">Categories &amp; Subcategories</Link></li>
              <li><Link href="/launches" className="hover:text-brand">New AI Launches</Link></li>
              <li><Link href="/trending" className="hover:text-brand">Trending Tools</Link></li>
              <li><Link href="/compare" className="hover:text-brand">Side-by-Side Compare</Link></li>
              <li><Link href="/collections" className="hover:text-brand">Workflow Collections</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-ink">For Makers</h3>
            <ul className="space-y-2 text-xs">
              <li><Link href="/submit" className="hover:text-brand">Submit a Tool (Free)</Link></li>
              <li><Link href="/pricing" className="hover:text-brand">Sponsorships &amp; Pricing</Link></li>
              <li><Link href="/dashboard" className="hover:text-brand">User &amp; Vendor Dashboard</Link></li>
              <li><Link href="/admin" className="hover:text-brand">Admin Moderation</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-ink">Resources &amp; Trust</h3>
            <ul className="space-y-2 text-xs">
              <li><Link href="/editorial" className="hover:text-brand">Editorial &amp; Guides</Link></li>
              <li><Link href="/editorial/how-we-verify-free-ai-tools" className="hover:text-brand">Pricing Verification Rubric</Link></li>
              <li><Link href="/editorial/evaluating-local-vs-cloud-ai-stacks" className="hover:text-brand">Local vs. Cloud Framework</Link></li>
              <li><Link href="/sitemap.xml" className="hover:text-brand">XML Sitemap</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6 text-xs text-muted">
          <span>VeriStack AI Tools Discovery Platform — Provenance-First Architecture</span>
          <span>WCAG 2.2 AA · Light &amp; Dark Themes · PWA Ready</span>
        </div>
      </div>
    </footer>
  );
}
