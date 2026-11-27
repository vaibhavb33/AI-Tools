import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Claim & Verify Listing",
  robots: { index: false, follow: false },
};

export default async function ClaimToolPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold tracking-tight text-ink">Claim &amp; Verify Listing</h1>
      <p className="mt-2 text-sm text-secondary">
        Requested tool slug: <code className="rounded bg-subtle px-1.5 py-0.5 font-mono text-xs">{slug}</code>
      </p>

      <div className="mt-6 rounded-2xl border border-line bg-surface p-6 shadow-sm">
        <h2 className="text-base font-bold text-ink">Domain Ownership Verification Methods</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-secondary">
          <li>Corporate domain email verification matching the listing&apos;s canonical domain</li>
          <li>DNS TXT record verification token</li>
          <li>HTML meta tag verification on the official homepage</li>
        </ul>
        <p className="mt-4 text-xs text-muted">
          Sign in with your vendor account once Supabase Auth is enabled to initiate automated verification.
        </p>
        <div className="mt-5 flex gap-3">
          <Link href="/login" className="rounded-xl bg-brand px-4 py-2 text-sm font-semibold text-white">
            Sign In to Claim
          </Link>
          <Link href="/tools" className="rounded-xl border border-line-strong px-4 py-2 text-sm font-semibold text-ink">
            Back to Directory
          </Link>
        </div>
      </div>
    </div>
  );
}
