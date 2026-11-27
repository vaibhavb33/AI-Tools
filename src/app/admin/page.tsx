import type { Metadata } from "next";
import { getBackendReadiness } from "@/lib/data/directory-service";

export const metadata: Metadata = {
  title: "Admin Moderation & System Status",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default function AdminDashboardPage() {
  const readiness = getBackendReadiness();

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold tracking-tight text-ink">Admin Moderation &amp; Provenance Console</h1>
      <p className="mt-2 text-sm text-secondary">
        RBAC-protected review queues, link-health monitoring, and infrastructure readiness checks.
      </p>

      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-line bg-surface p-5">
          <div className="text-xs font-semibold uppercase tracking-wider text-muted">Supabase PostgreSQL</div>
          <div className="mt-2 text-lg font-bold text-ink">
            {readiness.supabaseConfigured ? "Configured" : "Pending Environment Keys"}
          </div>
        </div>
        <div className="rounded-2xl border border-line bg-surface p-5">
          <div className="text-xs font-semibold uppercase tracking-wider text-muted">Typesense Search</div>
          <div className="mt-2 text-lg font-bold text-ink">
            {readiness.typesenseConfigured ? "Configured" : "Pending Environment Keys"}
          </div>
        </div>
        <div className="rounded-2xl border border-line bg-surface p-5">
          <div className="text-xs font-semibold uppercase tracking-wider text-muted">Upstash Redis</div>
          <div className="mt-2 text-lg font-bold text-ink">
            {readiness.redisConfigured ? "Configured" : "Pending Environment Keys"}
          </div>
        </div>
      </div>
    </div>
  );
}
