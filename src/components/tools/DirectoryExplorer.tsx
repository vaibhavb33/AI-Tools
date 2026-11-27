"use client";

import React, { useState } from "react";
import Link from "next/link";
import { SlidersHorizontal, X } from "lucide-react";
import { ToolCard } from "@/components/tools/ToolCard";
import { DEPLOYMENT_LABELS, PRICING_MODEL_META } from "@/lib/taxonomy";
import type { DeploymentType, PricingModel, ToolSummary } from "@/types/directory";

interface DirectoryExplorerProps {
  initialTools: ToolSummary[];
  totalCount: number;
  dataSource: "supabase" | "typesense" | "unconfigured";
  heading: string;
  subheading: string;
  initialQuery?: string;
}

const PRICING_OPTIONS: PricingModel[] = [
  "free_forever",
  "free_no_card",
  "open_source_byok",
  "freemium",
  "free_trial",
  "paid",
];

const DEPLOYMENT_OPTIONS: DeploymentType[] = [
  "web",
  "api",
  "self_hosted",
  "local_cli",
  "mcp_server",
  "desktop_mac",
  "browser_extension",
];

export function DirectoryExplorer({
  initialTools,
  totalCount,
  dataSource,
  heading,
  subheading,
  initialQuery = "",
}: DirectoryExplorerProps) {
  const [query, setQuery] = useState(initialQuery);
  const [selectedPricing, setSelectedPricing] = useState<PricingModel[]>([]);
  const [selectedDeployments, setSelectedDeployments] = useState<DeploymentType[]>([]);
  const [openSourceOnly, setOpenSourceOnly] = useState(false);
  const [hasApiOnly, setHasApiOnly] = useState(false);
  const [noTrainingOnly, setNoTrainingOnly] = useState(false);
  const [sort, setSort] = useState<"trending" | "newest" | "most_saved">("trending");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [page, setPage] = useState(1);

  const filtered = initialTools
    .filter((t) => {
      const q = query.trim().toLowerCase();
      if (q && !(t.name + " " + t.tagline + " " + t.categoryName).toLowerCase().includes(q)) return false;
      if (selectedPricing.length > 0 && !selectedPricing.includes(t.pricingModel)) return false;
      if (selectedDeployments.length > 0 && !selectedDeployments.some((d) => t.deployments.includes(d))) return false;
      if (openSourceOnly && !t.isOpenSource) return false;
      if (hasApiOnly && !t.hasApi) return false;
      if (noTrainingOnly && !t.noTrainingClaim) return false;
      return true;
    })
    .sort((a, b) => {
      if (sort === "most_saved") return b.bookmarksCount - a.bookmarksCount;
      if (sort === "newest") return (b.publishedAt ?? "").localeCompare(a.publishedAt ?? "");
      return b.upvotesCount - a.upvotesCount;
    });

  const pageSize = 24;
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);

  const togglePricing = (val: PricingModel) => {
    setPage(1);
    setSelectedPricing((prev) => (prev.includes(val) ? prev.filter((x) => x !== val) : [...prev, val]));
  };

  const toggleDeployment = (val: DeploymentType) => {
    setPage(1);
    setSelectedDeployments((prev) => (prev.includes(val) ? prev.filter((x) => x !== val) : [...prev, val]));
  };

  const resetAll = () => {
    setQuery("");
    setSelectedPricing([]);
    setSelectedDeployments([]);
    setOpenSourceOnly(false);
    setHasApiOnly(false);
    setNoTrainingOnly(false);
    setPage(1);
  };

  const activeFilterCount =
    selectedPricing.length +
    selectedDeployments.length +
    (openSourceOnly ? 1 : 0) +
    (hasApiOnly ? 1 : 0) +
    (noTrainingOnly ? 1 : 0);

  const FilterControls = (
    <div className="space-y-6">
      <div>
        <h3 className="mb-2.5 text-xs font-bold uppercase tracking-wider text-muted">Pricing Honesty</h3>
        <div className="space-y-2">
          {PRICING_OPTIONS.map((opt) => (
            <label key={opt} className="flex cursor-pointer items-center gap-2 text-sm text-secondary hover:text-ink">
              <input
                type="checkbox"
                checked={selectedPricing.includes(opt)}
                onChange={() => togglePricing(opt)}
                className="h-4 w-4 rounded border-line-strong accent-brand"
              />
              {PRICING_MODEL_META[opt].label}
            </label>
          ))}
        </div>
      </div>

      <div>
        <h3 className="mb-2.5 text-xs font-bold uppercase tracking-wider text-muted">Deployment</h3>
        <div className="space-y-2">
          {DEPLOYMENT_OPTIONS.map((dep) => (
            <label key={dep} className="flex cursor-pointer items-center gap-2 text-sm text-secondary hover:text-ink">
              <input
                type="checkbox"
                checked={selectedDeployments.includes(dep)}
                onChange={() => toggleDeployment(dep)}
                className="h-4 w-4 rounded border-line-strong accent-brand"
              />
              {DEPLOYMENT_LABELS[dep]}
            </label>
          ))}
        </div>
      </div>

      <div>
        <h3 className="mb-2.5 text-xs font-bold uppercase tracking-wider text-muted">Technical &amp; Privacy</h3>
        <div className="space-y-2">
          <label className="flex cursor-pointer items-center gap-2 text-sm text-secondary hover:text-ink">
            <input
              type="checkbox"
              checked={openSourceOnly}
              onChange={() => {
                setPage(1);
                setOpenSourceOnly((v) => !v);
              }}
              className="h-4 w-4 rounded border-line-strong accent-brand"
            />
            Open Source Only
          </label>
          <label className="flex cursor-pointer items-center gap-2 text-sm text-secondary hover:text-ink">
            <input
              type="checkbox"
              checked={hasApiOnly}
              onChange={() => {
                setPage(1);
                setHasApiOnly((v) => !v);
              }}
              className="h-4 w-4 rounded border-line-strong accent-brand"
            />
            Public API / SDK
          </label>
          <label className="flex cursor-pointer items-center gap-2 text-sm text-secondary hover:text-ink">
            <input
              type="checkbox"
              checked={noTrainingOnly}
              onChange={() => {
                setPage(1);
                setNoTrainingOnly((v) => !v);
              }}
              className="h-4 w-4 rounded border-line-strong accent-brand"
            />
            No Data Training Claim
          </label>
        </div>
      </div>

      <button
        type="button"
        onClick={resetAll}
        className="w-full rounded-xl border border-line-strong bg-surface px-3 py-2 text-xs font-semibold text-ink hover:bg-subtle"
      >
        Reset All Filters
      </button>
    </div>
  );

  return (
    <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">{heading}</h1>
          <p className="mt-1 text-sm text-secondary">{subheading}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            type="search"
            value={query}
            onChange={(e) => {
              setPage(1);
              setQuery(e.target.value);
            }}
            placeholder="Filter tools..."
            aria-label="Filter tools by keyword"
            className="w-52 rounded-xl border border-line-strong bg-surface px-3 py-2 text-sm text-ink placeholder:text-muted"
          />
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as "trending" | "newest" | "most_saved")}
            aria-label="Sort tools"
            className="rounded-xl border border-line-strong bg-surface px-3 py-2 text-sm text-ink"
          >
            <option value="trending">Sort: Trending</option>
            <option value="newest">Sort: Newest Verified</option>
            <option value="most_saved">Sort: Most Saved</option>
          </select>
        </div>
      </div>

      <div className="mb-4 flex items-center justify-between lg:hidden">
        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-line-strong bg-surface px-3.5 py-2 text-sm font-semibold text-ink"
        >
          <SlidersHorizontal className="h-4 w-4" />
          Filters {activeFilterCount > 0 ? `(${activeFilterCount})` : ""}
        </button>
        <span aria-live="polite" className="text-xs text-muted">
          {filtered.length} verified tools
        </span>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[260px_minmax(0,1fr)]">
        <aside className="hidden rounded-2xl border border-line bg-surface p-5 lg:sticky lg:top-20 lg:block lg:self-start">
          {FilterControls}
        </aside>

        <div>
          {paginated.length > 0 ? (
            <>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {paginated.map((tool) => (
                  <ToolCard key={tool.id} tool={tool} />
                ))}
              </div>

              {totalPages > 1 && (
                <div className="mt-6 flex items-center justify-between border-t border-line pt-4 text-sm">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="rounded-lg border border-line px-3 py-1.5 disabled:opacity-40"
                  >
                    Previous
                  </button>
                  <span className="text-xs text-muted">
                    Page {page} of {totalPages}
                  </span>
                  <button
                    type="button"
                    disabled={page >= totalPages}
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    className="rounded-lg border border-line px-3 py-1.5 disabled:opacity-40"
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="rounded-2xl border border-line bg-surface p-10 text-center">
              <h2 className="text-lg font-bold text-ink">
                {dataSource === "unconfigured" && totalCount === 0
                  ? "Verified Catalog Database Not Yet Connected"
                  : "No verified tools match your active filters"}
              </h2>
              <p className="mx-auto mt-2 max-w-lg text-sm text-secondary">
                {dataSource === "unconfigured" && totalCount === 0
                  ? "Per data integrity policy, no synthetic or placeholder tool listings are displayed in production. Connect Supabase environment variables and run docs/database/database-schema.sql, or submit a verified tool."
                  : "Try clearing one or more pricing or deployment filters to broaden results."}
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-3">
                {activeFilterCount > 0 && (
                  <button
                    type="button"
                    onClick={resetAll}
                    className="rounded-xl border border-line-strong bg-surface px-4 py-2 text-sm font-semibold text-ink hover:bg-subtle"
                  >
                    Reset Filters
                  </button>
                )}
                <Link
                  href="/submit"
                  className="rounded-xl bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-brand-hover"
                >
                  Submit a Verified Tool
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>

      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-slate-950/55 lg:hidden"
          onClick={(e) => {
            if (e.target === e.currentTarget) setDrawerOpen(false);
          }}
        >
          <div className="h-full w-full max-w-sm overflow-y-auto bg-surface p-5 shadow-2xl">
            <div className="mb-4 flex items-center justify-between border-b border-line pb-3">
              <strong className="text-base text-ink">Advanced Filters</strong>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close filters"
                className="rounded-lg p-1.5 text-muted hover:bg-subtle"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {FilterControls}
          </div>
        </div>
      )}
    </section>
  );
}
