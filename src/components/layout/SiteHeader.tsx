"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Moon, Search, Sun, X } from "lucide-react";
import { useWorkspace } from "@/components/providers/ThemeAndWorkspaceProvider";

const NAV_ITEMS = [
  { href: "/tools", label: "Explore" },
  { href: "/categories", label: "Categories" },
  { href: "/launches", label: "Launches" },
  { href: "/trending", label: "Trending" },
  { href: "/compare", label: "Compare" },
  { href: "/editorial", label: "Editorial" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const { theme, toggleTheme, setSearchOpen, savedTools } = useWorkspace();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 h-16 border-b border-line bg-surface/90 backdrop-blur-md">
      <div className="mx-auto flex h-full max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2.5 font-bold tracking-tight text-ink">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-brand text-sm font-extrabold text-white">
            V
          </span>
          <span className="text-[17px]">VeriStack</span>
        </Link>

        <nav aria-label="Main Navigation" className="hidden items-center gap-1 lg:flex">
          {NAV_ITEMS.map((item) => {
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                  active ? "bg-subtle text-ink" : "text-secondary hover:bg-subtle hover:text-ink"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            aria-label="Open global search"
            className="flex min-h-[40px] items-center gap-2 rounded-xl border border-line bg-subtle px-3 py-1.5 text-sm text-secondary transition-colors hover:border-line-strong hover:text-ink"
          >
            <Search className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">Search tools...</span>
            <kbd className="hidden rounded border border-line-strong bg-surface px-1.5 py-0.5 font-mono text-[11px] text-muted md:inline">
              ⌘K
            </kbd>
          </button>

          <Link
            href="/submit"
            className="hidden rounded-xl px-3 py-2 text-sm font-semibold text-secondary transition-colors hover:bg-subtle hover:text-ink lg:inline-flex"
          >
            Submit Tool
          </Link>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === "light" ? "Switch to dark theme" : "Switch to light theme"}
            className="grid min-h-[40px] min-w-[40px] place-items-center rounded-xl border border-line bg-surface text-secondary transition-colors hover:bg-subtle hover:text-ink"
          >
            {theme === "light" ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
          </button>

          <Link
            href="/dashboard/saved"
            className="hidden rounded-xl border border-line bg-surface px-3 py-2 text-sm font-semibold text-ink transition-colors hover:bg-subtle lg:inline-flex"
          >
            Saved ({savedTools.length})
          </Link>

          <Link
            href="/login"
            className="hidden rounded-xl bg-brand px-3.5 py-2 text-sm font-semibold text-white transition-colors hover:bg-brand-hover lg:inline-flex"
          >
            Sign In
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label="Toggle mobile navigation menu"
            className="grid min-h-[44px] min-w-[44px] place-items-center rounded-xl border border-line bg-surface text-ink lg:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-b border-line bg-surface px-4 pb-5 pt-3 shadow-lg lg:hidden">
          <nav aria-label="Mobile Navigation" className="grid gap-1">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2.5 text-sm font-medium text-ink hover:bg-subtle"
              >
                {item.label}
              </Link>
            ))}
            <Link
              href="/collections"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-2.5 text-sm font-medium text-ink hover:bg-subtle"
            >
              Collections
            </Link>
            <Link
              href="/submit"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-2.5 text-sm font-medium text-ink hover:bg-subtle"
            >
              Submit Tool (Free)
            </Link>
            <Link
              href="/dashboard/saved"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-2.5 text-sm font-medium text-ink hover:bg-subtle"
            >
              Saved Tools ({savedTools.length})
            </Link>
            <Link
              href="/pricing"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-2.5 text-sm font-medium text-ink hover:bg-subtle"
            >
              Sponsorships &amp; Pricing
            </Link>
            <Link
              href="/login"
              onClick={() => setMobileOpen(false)}
              className="mt-2 rounded-xl bg-brand px-4 py-2.5 text-center text-sm font-semibold text-white"
            >
              Sign In / Register
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
