"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, BookOpen, FolderTree, Search, Sparkles, X } from "lucide-react";
import { useWorkspace } from "@/components/providers/ThemeAndWorkspaceProvider";
import type { CategoryNode, ToolSummary } from "@/types/directory";
import type { EditorialArticle } from "@/lib/editorial";

interface SearchApiResponse {
  data?: {
    items: ToolSummary[];
    categories: CategoryNode[];
    guides: EditorialArticle[];
  };
}

export function SearchCommandModal() {
  const { searchOpen, setSearchOpen } = useWorkspace();
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [mode, setMode] = useState<"keyword" | "nl">("keyword");
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<{
    items: ToolSummary[];
    categories: CategoryNode[];
    guides: EditorialArticle[];
  }>({ items: [], categories: [], guides: [] });

  useEffect(() => {
    if (searchOpen) {
      setTimeout(() => inputRef.current?.focus(), 30);
    }
  }, [searchOpen]);

  useEffect(() => {
    if (!searchOpen) return;
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/v1/search?q=${encodeURIComponent(query)}&limit=6`);
        if (res.ok) {
          const json = (await res.json()) as SearchApiResponse;
          if (json.data) setResults(json.data);
        }
      } catch {
        // Ignore transient network errors in modal preview
      } finally {
        setLoading(false);
      }
    }, 180);

    return () => clearTimeout(timer);
  }, [query, searchOpen]);

  if (!searchOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchOpen(false);
    router.push(`/search?q=${encodeURIComponent(query.trim())}&mode=${mode}`);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-slate-950/60 px-4 pt-16 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) setSearchOpen(false);
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Search verified AI tools"
        className="w-full max-w-2xl overflow-hidden rounded-2xl border border-line-strong bg-elevated shadow-2xl"
      >
        <form onSubmit={handleSubmit} className="flex items-center gap-3 border-b border-line px-4 py-3.5">
          <Search className="h-5 w-5 text-muted" aria-hidden="true" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              mode === "nl"
                ? 'Describe your task (e.g. "local coding assistant with MCP support")...'
                : "Search tools, categories, or capabilities..."
            }
            className="w-full bg-transparent text-sm text-ink placeholder:text-muted focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setSearchOpen(false)}
            aria-label="Close search"
            className="rounded-lg p-1.5 text-muted hover:bg-subtle hover:text-ink"
          >
            <X className="h-4 w-4" />
          </button>
        </form>

        <div className="flex items-center justify-between border-b border-line bg-subtle px-4 py-2 text-xs">
          <div className="flex items-center gap-1.5">
            <span className="text-muted">Mode:</span>
            <button
              type="button"
              onClick={() => setMode("keyword")}
              className={`rounded-md px-2.5 py-1 font-semibold ${
                mode === "keyword" ? "bg-brand-soft text-brand" : "text-secondary hover:text-ink"
              }`}
            >
              Keyword
            </button>
            <button
              type="button"
              onClick={() => setMode("nl")}
              className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 font-semibold ${
                mode === "nl" ? "bg-brand-soft text-brand" : "text-secondary hover:text-ink"
              }`}
            >
              <Sparkles className="h-3 w-3" /> Natural Language
            </button>
          </div>
          {loading && <span className="text-muted">Searching...</span>}
        </div>

        <div className="max-h-96 space-y-4 overflow-y-auto p-4 text-sm">
          {results.items.length > 0 && (
            <div>
              <div className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-muted">
                Verified Tools ({results.items.length})
              </div>
              <div className="space-y-1">
                {results.items.map((t) => (
                  <Link
                    key={t.id}
                    href={`/tools/${t.slug}`}
                    onClick={() => setSearchOpen(false)}
                    className="flex items-center justify-between rounded-xl px-3 py-2 hover:bg-subtle"
                  >
                    <div>
                      <div className="font-semibold text-ink">{t.name}</div>
                      <div className="text-xs text-muted">{t.tagline}</div>
                    </div>
                    <ArrowRight className="h-4 w-4 text-muted" />
                  </Link>
                ))}
              </div>
            </div>
          )}

          <div>
            <div className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-muted">
              Categories ({results.categories.length})
            </div>
            <div className="space-y-1">
              {results.categories.map((cat) => (
                <Link
                  key={cat.slug}
                  href={`/categories/${cat.slug}`}
                  onClick={() => setSearchOpen(false)}
                  className="flex items-center justify-between rounded-xl px-3 py-2 hover:bg-subtle"
                >
                  <span className="flex items-center gap-2 font-medium text-ink">
                    <FolderTree className="h-4 w-4 text-brand" />
                    {cat.name}
                  </span>
                  <ArrowRight className="h-4 w-4 text-muted" />
                </Link>
              ))}
            </div>
          </div>

          {results.guides.length > 0 && (
            <div>
              <div className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-muted">
                Editorial &amp; Verification Guides
              </div>
              <div className="space-y-1">
                {results.guides.map((g) => (
                  <Link
                    key={g.slug}
                    href={`/editorial/${g.slug}`}
                    onClick={() => setSearchOpen(false)}
                    className="flex items-center justify-between rounded-xl px-3 py-2 hover:bg-subtle"
                  >
                    <span className="flex items-center gap-2 text-ink">
                      <BookOpen className="h-4 w-4 text-secondary" />
                      {g.title}
                    </span>
                    <ArrowRight className="h-4 w-4 text-muted" />
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
