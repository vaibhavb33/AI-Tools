"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search, Sparkles } from "lucide-react";

export function HeroSearch() {
  const router = useRouter();
  const [mode, setMode] = useState<"keyword" | "nl">("keyword");
  const [query, setQuery] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    router.push(`/search?q=${encodeURIComponent(query.trim())}&mode=${mode}`);
  };

  return (
    <div className="mx-auto max-w-3xl">
      <div className="rounded-2xl border border-line-strong bg-surface p-2.5 shadow-md">
        <div className="mb-2 flex items-center gap-2 px-2">
          <button
            type="button"
            onClick={() => setMode("keyword")}
            className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${
              mode === "keyword" ? "bg-brand-soft text-brand" : "text-muted hover:text-ink"
            }`}
          >
            Keyword Search
          </button>
          <button
            type="button"
            onClick={() => setMode("nl")}
            className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold ${
              mode === "nl" ? "bg-brand-soft text-brand" : "text-muted hover:text-ink"
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Natural Language Task
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex items-center gap-2">
          <Search className="ml-2 h-5 w-5 shrink-0 text-muted" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search AI tools"
            placeholder={
              mode === "nl"
                ? 'Describe your workflow (e.g. "transcribe interviews locally without cloud")...'
                : "Search verified AI tools by name, category, or capability..."
            }
            className="w-full bg-transparent px-2 py-2.5 text-sm text-ink placeholder:text-muted focus:outline-none sm:text-base"
          />
          <button
            type="submit"
            className="shrink-0 rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-hover"
          >
            Search
          </button>
        </form>
      </div>

      <div className="mt-4 flex flex-wrap justify-center gap-2">
        <Link href="/tools/free" className="rounded-full border border-line bg-surface px-3.5 py-1.5 text-xs font-medium text-secondary hover:border-brand hover:text-brand">
          Free AI Tools
        </Link>
        <Link href="/tools/open-source" className="rounded-full border border-line bg-surface px-3.5 py-1.5 text-xs font-medium text-secondary hover:border-brand hover:text-brand">
          Open Source
        </Link>
        <Link href="/categories/coding-mcp" className="rounded-full border border-line bg-surface px-3.5 py-1.5 text-xs font-medium text-secondary hover:border-brand hover:text-brand">
          Coding &amp; MCP
        </Link>
        <Link href="/categories/open-source-local" className="rounded-full border border-line bg-surface px-3.5 py-1.5 text-xs font-medium text-secondary hover:border-brand hover:text-brand">
          Local &amp; Self-Hosted
        </Link>
        <Link href="/compare" className="rounded-full border border-line bg-surface px-3.5 py-1.5 text-xs font-medium text-secondary hover:border-brand hover:text-brand">
          Compare Tools
        </Link>
      </div>
    </div>
  );
}
