import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "User Dashboard",
  robots: { index: false, follow: false },
};

export default function DashboardPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold tracking-tight text-ink">User &amp; Maker Dashboard</h1>
      <p className="mt-2 text-sm text-secondary">
        Manage saved tools, comparison shortlists, tool submissions, and claimed vendor listings.
      </p>

      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Link href="/dashboard/saved" className="rounded-2xl border border-line bg-surface p-6 hover:border-brand">
          <h2 className="text-lg font-bold text-ink">Saved Tools</h2>
          <p className="mt-1 text-sm text-secondary">View your bookmarked AI tools and export comparison stacks.</p>
        </Link>
        <Link href="/submit" className="rounded-2xl border border-line bg-surface p-6 hover:border-brand">
          <h2 className="text-lg font-bold text-ink">Submit a Tool</h2>
          <p className="mt-1 text-sm text-secondary">Free merit-based submission with canonical URL deduplication.</p>
        </Link>
        <Link href="/admin" className="rounded-2xl border border-line bg-surface p-6 hover:border-brand">
          <h2 className="text-lg font-bold text-ink">Admin Moderation</h2>
          <p className="mt-1 text-sm text-secondary">RBAC-protected review queue and system readiness overview.</p>
        </Link>
      </div>
    </div>
  );
}
