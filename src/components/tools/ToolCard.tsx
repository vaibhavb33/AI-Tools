"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { Bookmark, CheckCircle2, ExternalLink, GitCompare, ShieldCheck } from "lucide-react";
import { useWorkspace } from "@/components/providers/ThemeAndWorkspaceProvider";
import { PRICING_MODEL_META } from "@/lib/taxonomy";
import type { ToolSummary } from "@/types/directory";

export function ToolCard({ tool }: { tool: ToolSummary }) {
  const { isSaved, toggleSave, isComparing, toggleCompare } = useWorkspace();
  const saved = isSaved(tool.id);
  const comparing = isComparing(tool.id);
  const pricingMeta = PRICING_MODEL_META[tool.pricingModel];

  const pricingPillClass =
    pricingMeta.tone === "verified"
      ? "bg-[var(--status-verified-bg)] text-[var(--status-verified-fg)]"
      : pricingMeta.tone === "warning"
        ? "bg-[var(--status-warning-bg)] text-[var(--status-warning-fg)]"
        : "bg-subtle text-secondary border border-line";

  const hasVerifiedFreePlan =
    Boolean(tool.freeTierSummary) &&
    tool.requiresCardForFree === false &&
    tool.pricingModel !== "paid" &&
    tool.pricingModel !== "contact_sales";

  return (
    <article className="flex flex-col justify-between rounded-2xl border border-line bg-surface p-5 shadow-sm transition-all hover:border-line-strong hover:shadow-md">
      <div>
        <div className="flex items-start gap-3">
          {tool.logoUrl ? (
            <Image
              src={tool.logoUrl}
              alt={`${tool.name} logo`}
              width={40}
              height={40}
              className="h-10 w-10 shrink-0 rounded-xl border border-line object-cover"
            />
          ) : (
            <div
              aria-hidden="true"
              className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-line bg-subtle font-bold text-brand"
            >
              {tool.name.slice(0, 2).toUpperCase()}
            </div>
          )}

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <Link
                href={`/tools/${tool.slug}`}
                className="truncate text-base font-bold text-ink hover:text-brand"
              >
                {tool.name}
              </Link>
              {tool.verificationStatus === "verified" && (
                <span
                  title={tool.lastVerifiedAt ? `Verified ${tool.lastVerifiedAt.slice(0, 10)}` : "Verified source"}
                  className="inline-flex items-center gap-1 rounded-full bg-[var(--status-verified-bg)] px-2 py-0.5 text-[11px] font-semibold text-[var(--status-verified-fg)]"
                >
                  <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                  Verified
                </span>
              )}
            </div>
            <Link href={`/categories/${tool.categorySlug}`} className="text-xs text-muted hover:text-brand">
              {tool.categoryName}
            </Link>
          </div>
        </div>

        <p className="mt-3 line-clamp-2 text-sm text-secondary">{tool.tagline}</p>

        {hasVerifiedFreePlan && (
          <p className="mt-2 line-clamp-1 text-xs font-medium text-[var(--status-verified-fg)]">
            Free plan (no card): {tool.freeTierSummary}
          </p>
        )}
      </div>

      <div className="mt-4">
        <div className="mb-3 flex flex-wrap gap-1.5">
          <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${pricingPillClass}`}>
            {pricingMeta.shortLabel}
          </span>
          {hasVerifiedFreePlan && !["free_forever", "free_no_card"].includes(tool.pricingModel) && (
            <span className="rounded-full bg-[var(--status-verified-bg)] px-2.5 py-0.5 text-xs font-semibold text-[var(--status-verified-fg)]">
              Free Tier
            </span>
          )}
          {tool.isOpenSource && (
            <span className="rounded-full border border-line bg-subtle px-2.5 py-0.5 text-xs font-medium text-secondary">
              Open Source
            </span>
          )}
          {tool.hasApi && (
            <span className="rounded-full border border-line bg-subtle px-2.5 py-0.5 text-xs font-medium text-secondary">
              API
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => toggleSave(tool)}
              aria-pressed={saved}
              className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                saved ? "bg-brand text-white" : "border border-line bg-surface text-secondary hover:bg-subtle hover:text-ink"
              }`}
            >
              <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
              {saved ? "Saved" : "Save"} ({tool.bookmarksCount + (saved ? 1 : 0)})
            </button>

            <button
              type="button"
              onClick={() => toggleCompare(tool)}
              aria-pressed={comparing}
              className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                comparing ? "bg-brand-soft text-brand" : "text-secondary hover:bg-subtle hover:text-ink"
              }`}
            >
              {comparing ? <CheckCircle2 className="h-3.5 w-3.5" /> : <GitCompare className="h-3.5 w-3.5" />}
              {comparing ? "Comparing" : "Compare"}
            </button>
          </div>

          <div className="flex items-center gap-3">
            <a
              href={tool.websiteUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs font-semibold text-secondary hover:text-brand"
            >
              Visit <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </a>
            <Link href={`/tools/${tool.slug}`} className="text-xs font-semibold text-brand hover:underline">
              Profile →
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
