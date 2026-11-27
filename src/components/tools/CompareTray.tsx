"use client";

import React from "react";
import Link from "next/link";
import { X } from "lucide-react";
import { useWorkspace } from "@/components/providers/ThemeAndWorkspaceProvider";

export function CompareTray() {
  const { compareTools, toggleCompare, clearCompare } = useWorkspace();

  if (compareTools.length === 0) return null;

  const slugsParam = compareTools.map((t) => t.slug).join(",");

  return (
    <div
      aria-live="polite"
      className="fixed bottom-4 left-1/2 z-40 flex max-w-[calc(100vw-24px)] -translate-x-1/2 flex-wrap items-center gap-3 rounded-2xl border border-line-strong bg-elevated px-4 py-2.5 shadow-2xl"
    >
      <span className="text-xs font-bold text-ink">Compare ({compareTools.length}/4)</span>
      <div className="flex flex-wrap gap-1.5">
        {compareTools.map((tool) => (
          <span
            key={tool.id}
            className="inline-flex items-center gap-1 rounded-full bg-brand-soft px-2.5 py-1 text-xs font-semibold text-brand"
          >
            {tool.name}
            <button
              type="button"
              onClick={() => toggleCompare(tool)}
              aria-label={`Remove ${tool.name} from comparison`}
              className="rounded-full p-0.5 hover:bg-brand/20"
            >
              <X className="h-3 w-3" />
            </button>
          </span>
        ))}
      </div>
      <Link
        href={`/compare?tools=${encodeURIComponent(slugsParam)}`}
        className="rounded-xl bg-brand px-3 py-1.5 text-xs font-semibold text-white hover:bg-brand-hover"
      >
        Compare Now →
      </Link>
      <button type="button" onClick={clearCompare} className="text-xs font-medium text-muted hover:text-ink">
        Clear
      </button>
    </div>
  );
}
