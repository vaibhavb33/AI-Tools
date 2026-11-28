"use client";

import React, { useCallback, useEffect, useState } from "react";
import { CheckCircle2, ExternalLink, Globe, Loader2, RefreshCw, ShieldCheck, XCircle } from "lucide-react";

interface DiscoverySourceState {
  source_key: string;
  source_name: string;
  source_url: string;
  last_synced_at: string | null;
  last_success_at: string | null;
  last_status: string;
  total_discovered: number;
  newly_discovered: number;
  updated_count: number;
  duplicate_count: number;
  failed_count: number;
  error_message: string | null;
}

interface CandidateCounts {
  discovered: number;
  pending_verification: number;
  verified: number;
  published: number;
  rejected: number;
  inactive: number;
  duplicate: number;
}

interface JobRunItem {
  id: number;
  job_name: string;
  status: string;
  items_processed: number;
  items_failed: number;
  error_summary: string | null;
  started_at: string;
  finished_at: string | null;
  run_metrics?: Record<string, unknown>;
}

interface CandidateItem {
  id: string;
  tool_name: string;
  source_url: string;
  official_url: string | null;
  official_http_status: number | null;
  official_verified_at: string | null;
  source_category: string | null;
  mapped_category_slug: string | null;
  pricing_classification: string | null;
  is_source_verified: boolean;
  is_trending: boolean;
  is_latest: boolean;
  is_active_at_source: boolean;
  status: string;
  last_seen_at: string;
  extracted_payload?: Record<string, unknown>;
}

export function AixploriaSourcePanel({ accessToken }: { accessToken: string }) {
  const [source, setSource] = useState<DiscoverySourceState | null>(null);
  const [counts, setCounts] = useState<CandidateCounts>({
    discovered: 0,
    pending_verification: 0,
    verified: 0,
    published: 0,
    rejected: 0,
    inactive: 0,
    duplicate: 0,
  });
  const [history, setHistory] = useState<JobRunItem[]>([]);
  const [candidates, setCandidates] = useState<CandidateItem[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [search, setSearch] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [banner, setBanner] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [urlDrafts, setUrlDrafts] = useState<Record<string, string>>({});

  const loadSourceData = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (statusFilter !== "all") params.set("status", statusFilter);
      if (search.trim()) params.set("q", search.trim());

      const res = await fetch(`/api/v1/admin/sources/aixploria?${params.toString()}`, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json?.error?.message ?? "Failed to load AIxploria source data.");
      }
      setSource(json.data.source ?? null);
      if (json.data.counts) setCounts(json.data.counts);
      setHistory(json.data.history ?? []);
      setCandidates(json.data.candidates ?? []);
    } catch (err) {
      setBanner({ type: "err", text: (err as Error).message });
    } finally {
      setLoading(false);
    }
  }, [accessToken, statusFilter, search]);

  useEffect(() => {
    loadSourceData();
  }, [loadSourceData]);

  const handleSyncNow = async () => {
    setSyncing(true);
    setBanner(null);
    try {
      const res = await fetch("/api/v1/admin/sources/aixploria", {
        method: "POST",
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json?.error?.message ?? json?.data?.errorMessage ?? "Sync failed.");
      }
      const d = json.data;
      setBanner({
        type: "ok",
        text: `Sync succeeded: ${d.totalDiscovered} discovered (${d.newlyDiscovered} new, ${d.updatedCount} updated, ${d.duplicateCount} duplicates, ${d.verifiedCount} newly verified, ${d.failedCount} failed URL checks).`,
      });
      await loadSourceData();
    } catch (err) {
      setBanner({ type: "err", text: (err as Error).message });
    } finally {
      setSyncing(false);
    }
  };

  const handleCandidateAction = async (
    candidate: CandidateItem,
    action: "verify" | "publish" | "reject" | "inactive"
  ) => {
    setBanner(null);
    try {
      const overrideUrl = urlDrafts[candidate.id]?.trim();
      const res = await fetch("/api/v1/admin/sources/aixploria/candidates", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          candidateId: candidate.id,
          action,
          ...(overrideUrl ? { officialUrl: overrideUrl } : {}),
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json?.error?.message ?? `Candidate ${action} failed.`);
      }
      setBanner({
        type: "ok",
        text:
          action === "publish"
            ? `Verified & published "${candidate.tool_name}" into the live directory.`
            : `Updated "${candidate.tool_name}" (${action}).`,
      });
      await loadSourceData();
    } catch (err) {
      setBanner({ type: "err", text: (err as Error).message });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-line bg-surface p-5">
        <div>
          <div className="flex items-center gap-2">
            <Globe className="h-4 w-4 text-brand" />
            <h2 className="text-lg font-bold text-ink">Source: AIxploria Ultimate AI List</h2>
          </div>
          <p className="mt-1 text-xs text-secondary">
            Primary discovery &amp; reference feed ({" "}
            <a
              href="https://www.aixploria.com/en/ultimate-list-ai/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-brand hover:underline"
            >
              https://www.aixploria.com/en/ultimate-list-ai/
            </a>{" "}
            ). Respects <code className="font-mono">robots.txt</code>; daily sync at 03:00 UTC. Never auto-publishes unverified records.
          </p>
        </div>

        <button
          type="button"
          onClick={handleSyncNow}
          disabled={syncing}
          className="inline-flex items-center gap-2 rounded-xl bg-brand px-4 py-2.5 text-xs font-semibold text-white hover:bg-brand-hover disabled:opacity-60"
        >
          {syncing ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <RefreshCw className="h-3.5 w-3.5" />}
          {syncing ? "Syncing AIxploria..." : "Sync Now"}
        </button>
      </div>

      {banner && (
        <div
          role={banner.type === "err" ? "alert" : "status"}
          className={`rounded-xl p-3 text-xs font-semibold ${
            banner.type === "err"
              ? "bg-[var(--status-danger-bg)] text-[var(--status-danger-fg)]"
              : "bg-[var(--status-verified-bg)] text-[var(--status-verified-fg)]"
          }`}
        >
          {banner.text}
        </div>
      )}

      {/* 8 Summary Metric Cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-xl border border-line bg-surface p-4">
          <div className="text-[11px] font-semibold uppercase text-muted">Last Successful Sync</div>
          <div className="mt-1 text-sm font-bold text-ink">
            {source?.last_success_at ? source.last_success_at.slice(0, 19).replace("T", " ") + "Z" : "Never synced"}
          </div>
        </div>
        <div className="rounded-xl border border-line bg-surface p-4">
          <div className="text-[11px] font-semibold uppercase text-muted">Total Discovered</div>
          <div className="mt-1 text-lg font-bold text-ink">{source?.total_discovered ?? 0}</div>
        </div>
        <div className="rounded-xl border border-line bg-surface p-4">
          <div className="text-[11px] font-semibold uppercase text-muted">Newly Discovered</div>
          <div className="mt-1 text-lg font-bold text-ink">{source?.newly_discovered ?? 0}</div>
        </div>
        <div className="rounded-xl border border-line bg-surface p-4">
          <div className="text-[11px] font-semibold uppercase text-muted">Updated Tools</div>
          <div className="mt-1 text-lg font-bold text-ink">{source?.updated_count ?? 0}</div>
        </div>
        <div className="rounded-xl border border-line bg-surface p-4">
          <div className="text-[11px] font-semibold uppercase text-muted">Duplicate Records</div>
          <div className="mt-1 text-lg font-bold text-ink">{source?.duplicate_count ?? counts.duplicate}</div>
        </div>
        <div className="rounded-xl border border-line bg-surface p-4">
          <div className="text-[11px] font-semibold uppercase text-muted">Failed Imports</div>
          <div className="mt-1 text-lg font-bold text-ink">{source?.failed_count ?? 0}</div>
        </div>
        <div className="rounded-xl border border-line bg-surface p-4">
          <div className="text-[11px] font-semibold uppercase text-muted">Pending Verification</div>
          <div className="mt-1 text-lg font-bold text-ink">
            {counts.discovered + counts.pending_verification}
          </div>
        </div>
        <div className="rounded-xl border border-line bg-surface p-4">
          <div className="text-[11px] font-semibold uppercase text-muted">Published from Feed</div>
          <div className="mt-1 text-lg font-bold text-[var(--status-verified-fg)]">{counts.published}</div>
        </div>
      </div>

      {/* Candidate Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {[
            ["all", "All"],
            ["verified", `Verified (${counts.verified})`],
            ["pending_verification", `Pending Verif (${counts.pending_verification})`],
            ["discovered", `Discovered (${counts.discovered})`],
            ["published", `Published (${counts.published})`],
            ["duplicate", `Duplicate (${counts.duplicate})`],
            ["rejected", `Rejected (${counts.rejected})`],
            ["inactive", `Inactive (${counts.inactive})`],
          ].map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setStatusFilter(key)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                statusFilter === key ? "bg-brand text-white" : "border border-line bg-surface text-secondary hover:bg-subtle"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Filter candidates..."
          className="w-56 rounded-xl border border-line-strong bg-surface px-3 py-1.5 text-xs text-ink"
        />
      </div>

      {/* Discovered Candidates Table */}
      <div className="overflow-x-auto rounded-2xl border border-line bg-surface">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-line bg-subtle text-muted">
            <tr>
              <th className="px-4 py-3">Tool &amp; Source Signals</th>
              <th className="px-4 py-3">Category Mapping</th>
              <th className="px-4 py-3">Pricing</th>
              <th className="px-4 py-3">Official URL</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {loading && candidates.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-muted">
                  Loading AIxploria candidates...
                </td>
              </tr>
            ) : candidates.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-muted">
                  No discovery candidates match this filter. Click <strong>Sync Now</strong> to import listings from AIxploria.
                </td>
              </tr>
            ) : (
              candidates.map((c) => (
                <tr key={c.id}>
                  <td className="px-4 py-3">
                    <div className="font-bold text-ink">{c.tool_name}</div>
                    <div className="mt-1 flex flex-wrap gap-1">
                      <a
                        href={c.source_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-0.5 text-[11px] text-brand hover:underline"
                      >
                        AIxploria Ref <ExternalLink className="h-2.5 w-2.5" />
                      </a>
                      {c.is_source_verified && (
                        <span className="rounded bg-[var(--status-verified-bg)] px-1.5 py-0.5 text-[10px] font-semibold text-[var(--status-verified-fg)]">
                          Source Verified
                        </span>
                      )}
                      {c.is_trending && (
                        <span className="rounded bg-brand-soft px-1.5 py-0.5 text-[10px] font-semibold text-brand">
                          Trending
                        </span>
                      )}
                      {c.is_latest && (
                        <span className="rounded bg-subtle px-1.5 py-0.5 text-[10px] font-semibold text-secondary">
                          Latest
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="text-ink">{c.source_category ?? "—"}</div>
                    <div className="font-mono text-[10px] text-muted">→ {c.mapped_category_slug ?? "—"}</div>
                  </td>
                  <td className="px-4 py-3 text-secondary">{c.pricing_classification ?? "—"}</td>
                  <td className="px-4 py-3">
                    {c.official_url ? (
                      <a
                        href={c.official_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block max-w-[180px] truncate text-brand hover:underline"
                      >
                        {c.official_url}
                      </a>
                    ) : (
                      <input
                        type="url"
                        placeholder="https://official-site.com"
                        value={urlDrafts[c.id] ?? ""}
                        onChange={(e) => setUrlDrafts({ ...urlDrafts, [c.id]: e.target.value })}
                        className="w-44 rounded-lg border border-line-strong bg-canvas px-2 py-1 text-[11px] text-ink"
                      />
                    )}
                    {c.official_http_status && (
                      <div className="text-[10px] text-muted">HTTP {c.official_http_status}</div>
                    )}
                  </td>
                  <td className="px-4 py-3 font-semibold">{c.status}</td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex justify-end gap-1">
                      {c.status !== "published" && (
                        <>
                          <button
                            type="button"
                            onClick={() => handleCandidateAction(c, "verify")}
                            className="inline-flex items-center gap-1 rounded-lg border border-line px-2 py-1 text-[11px] font-semibold hover:bg-subtle"
                          >
                            <ShieldCheck className="h-3 w-3" /> Verify URL
                          </button>
                          <button
                            type="button"
                            onClick={() => handleCandidateAction(c, "publish")}
                            className="inline-flex items-center gap-1 rounded-lg bg-brand px-2 py-1 text-[11px] font-semibold text-white"
                          >
                            <CheckCircle2 className="h-3 w-3" /> Publish
                          </button>
                          <button
                            type="button"
                            onClick={() => handleCandidateAction(c, "reject")}
                            className="inline-flex items-center gap-1 rounded-lg border border-line px-2 py-1 text-[11px] text-secondary hover:bg-subtle"
                          >
                            <XCircle className="h-3 w-3" /> Reject
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Sync History */}
      <div className="rounded-2xl border border-line bg-surface p-5">
        <h3 className="mb-3 text-sm font-bold text-ink">Sync History (`automation_job_runs`)</h3>
        {history.length === 0 ? (
          <p className="text-xs text-muted">No sync runs recorded yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-line text-muted">
                <tr>
                  <th className="py-2 pr-4">Started</th>
                  <th className="py-2 pr-4">Status</th>
                  <th className="py-2 pr-4">Processed</th>
                  <th className="py-2 pr-4">Failed</th>
                  <th className="py-2">Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {history.map((run) => (
                  <tr key={run.id}>
                    <td className="py-2 pr-4 font-mono text-[11px]">{run.started_at.slice(0, 19).replace("T", " ")}Z</td>
                    <td className="py-2 pr-4 font-semibold">{run.status}</td>
                    <td className="py-2 pr-4">{run.items_processed}</td>
                    <td className="py-2 pr-4">{run.items_failed}</td>
                    <td className="py-2 text-muted">
                      {run.error_summary ?? (run.run_metrics ? JSON.stringify(run.run_metrics) : "OK")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
