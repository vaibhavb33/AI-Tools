"use client";

import React from "react";
import Link from "next/link";
import { useWorkspace } from "@/components/providers/ThemeAndWorkspaceProvider";
import { ToolCard } from "@/components/tools/ToolCard";

export default function SavedToolsPage() {
  const { savedTools } = useWorkspace();

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-ink">Saved Tools ({savedTools.length})</h1>
          <p className="mt-1 text-sm text-secondary">
            Stored locally in your browser and synced with your account once Supabase Auth is connected.
          </p>
        </div>
        <Link href="/tools" className="rounded-xl border border-line-strong bg-surface px-4 py-2 text-sm font-semibold text-ink hover:bg-subtle">
          Explore Directory
        </Link>
      </div>

      {savedTools.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {savedTools.map((tool) => (
            <ToolCard key={tool.id} tool={tool} />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-line bg-surface p-10 text-center">
          <h2 className="text-lg font-bold text-ink">No saved tools yet</h2>
          <p className="mt-2 text-sm text-secondary">
            Click <strong>Save</strong> on any tool card to build your personal evaluation shortlist.
          </p>
          <Link
            href="/tools"
            className="mt-5 inline-flex rounded-xl bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-brand-hover"
          >
            Browse AI Tools
          </Link>
        </div>
      )}
    </div>
  );
}
