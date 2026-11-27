import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Transparent Directory & Sponsorship Policy",
  description: "Merit listings are 100% free. Clearly badged sponsorships never affect organic search rankings.",
  alternates: { canonical: "/pricing" },
};

export default function PricingPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-2xl text-center">
        <h1 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl">
          Transparent Directory &amp; Sponsorship Policy
        </h1>
        <p className="mt-3 text-sm text-secondary">
          Listing and verifying real AI tools is always free. Optional sponsored slots are strictly badged
          <strong> Sponsored</strong>, use <code className="rounded bg-subtle px-1 py-0.5 font-mono text-xs">rel=&quot;sponsored nofollow&quot;</code>,
          and never alter organic rankings.
        </p>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="rounded-2xl border border-line bg-surface p-7 shadow-sm">
          <span className="rounded-full bg-[var(--status-verified-bg)] px-3 py-1 text-xs font-semibold text-[var(--status-verified-fg)]">
            For All Makers
          </span>
          <h2 className="mt-4 text-2xl font-bold text-ink">Merit-Based Listing</h2>
          <div className="mt-2 text-3xl font-extrabold text-brand">$0</div>
          <p className="mt-3 text-sm text-secondary">
            Free submission, no forced reciprocal backlink badges, canonical domain deduplication, and automated
            link-health verification.
          </p>
          <Link
            href="/submit"
            className="mt-6 inline-flex rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-hover"
          >
            Submit a Tool Free
          </Link>
        </div>

        <div className="rounded-2xl border border-line bg-surface p-7 shadow-sm">
          <span className="rounded-full bg-[var(--status-warning-bg)] px-3 py-1 text-xs font-semibold text-[var(--status-warning-fg)]">
            For Sponsors
          </span>
          <h2 className="mt-4 text-2xl font-bold text-ink">Labeled Spotlight Slots</h2>
          <div className="mt-2 text-3xl font-extrabold text-ink">Time-Bounded</div>
          <p className="mt-3 text-sm text-secondary">
            Capped at max 2 visible units per viewport, strictly isolated in <code className="font-mono text-xs">sponsored_placements</code>,
            with transparent click and impression reporting.
          </p>
          <Link
            href="/editorial/how-we-verify-free-ai-tools"
            className="mt-6 inline-flex rounded-xl border border-line-strong px-5 py-2.5 text-sm font-semibold text-ink hover:bg-subtle"
          >
            Read Editorial Standards
          </Link>
        </div>
      </div>
    </div>
  );
}
