import React from "react";
import Link from "next/link";
import { DEPLOYMENT_LABELS, PRICING_MODEL_META } from "@/lib/taxonomy";
import type { ToolDetail } from "@/types/directory";

export function CompareMatrix({ tools }: { tools: ToolDetail[] }) {
  if (tools.length === 0) {
    return (
      <div className="rounded-2xl border border-line bg-surface p-10 text-center">
        <h2 className="text-lg font-bold text-ink">No Tools Selected for Comparison</h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-secondary">
          Select 2 to 4 verified tools from the directory using the Compare toggle, or append
          <code className="mx-1 rounded bg-subtle px-1.5 py-0.5 font-mono text-xs">?tools=slug-a,slug-b</code>.
        </p>
        <Link
          href="/tools"
          className="mt-5 inline-flex rounded-xl bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-brand-hover"
        >
          Browse Tools
        </Link>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-2xl border border-line bg-surface shadow-sm">
      <table className="w-full min-w-[560px] border-collapse text-left text-sm">
        <thead>
          <tr className="border-b border-line bg-subtle">
            <th scope="col" className="sticky left-0 z-10 min-w-[150px] bg-subtle px-4 py-3 text-xs font-bold uppercase tracking-wider text-muted">
              Attribute
            </th>
            {tools.map((t) => (
              <th key={t.id} scope="col" className="min-w-[180px] px-4 py-3 font-bold text-ink">
                <Link href={`/tools/${t.slug}`} className="hover:text-brand">
                  {t.name}
                </Link>
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          <tr>
            <th scope="row" className="sticky left-0 bg-subtle px-4 py-3 text-xs font-semibold text-secondary">
              Last Verified
            </th>
            {tools.map((t) => (
              <td key={t.id} className="px-4 py-3 text-xs text-ink">
                {t.lastVerifiedAt ? t.lastVerifiedAt.slice(0, 10) : "Not Verified"}
              </td>
            ))}
          </tr>
          <tr>
            <th scope="row" className="sticky left-0 bg-subtle px-4 py-3 text-xs font-semibold text-secondary">
              Pricing Honesty
            </th>
            {tools.map((t) => (
              <td key={t.id} className="px-4 py-3 text-xs font-semibold text-ink">
                {PRICING_MODEL_META[t.pricingModel].label}
              </td>
            ))}
          </tr>
          <tr>
            <th scope="row" className="sticky left-0 bg-subtle px-4 py-3 text-xs font-semibold text-secondary">
              Starting Price
            </th>
            {tools.map((t) => (
              <td key={t.id} className="px-4 py-3 text-xs text-ink">
                {t.startingPriceUsd !== null ? `$${t.startingPriceUsd}/mo` : "Not Verified"}
              </td>
            ))}
          </tr>
          <tr>
            <th scope="row" className="sticky left-0 bg-subtle px-4 py-3 text-xs font-semibold text-secondary">
              Deployments
            </th>
            {tools.map((t) => (
              <td key={t.id} className="px-4 py-3 text-xs text-secondary">
                {t.deployments.map((d) => DEPLOYMENT_LABELS[d]).join(", ")}
              </td>
            ))}
          </tr>
          <tr>
            <th scope="row" className="sticky left-0 bg-subtle px-4 py-3 text-xs font-semibold text-secondary">
              Open Source
            </th>
            {tools.map((t) => (
              <td key={t.id} className="px-4 py-3 text-xs text-ink">
                {t.isOpenSource ? `Yes (${t.openSourceLicense ?? "License Listed"})` : "No"}
              </td>
            ))}
          </tr>
          <tr>
            <th scope="row" className="sticky left-0 bg-subtle px-4 py-3 text-xs font-semibold text-secondary">
              Public API / MCP
            </th>
            {tools.map((t) => (
              <td key={t.id} className="px-4 py-3 text-xs text-ink">
                {t.hasApi ? "API Yes" : "API Not Verified"} · {t.mcpCompatible ? "MCP Ready" : "No MCP"}
              </td>
            ))}
          </tr>
          <tr>
            <th scope="row" className="sticky left-0 bg-subtle px-4 py-3 text-xs font-semibold text-secondary">
              Limitations
            </th>
            {tools.map((t) => (
              <td key={t.id} className="px-4 py-3 text-xs text-secondary">
                {t.limitations ?? "Not Verified"}
              </td>
            ))}
          </tr>
        </tbody>
      </table>
    </div>
  );
}
