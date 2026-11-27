# SEO URL Architecture & Routing Rules

**Workstream:** Technical SEO Lead (7+ Years Expertise Benchmark)  
**Date:** 2026-11-27  
**Status:** Phase 7 SEO Blueprint

---

## 1. Permanent Canonical URL Hierarchy

All indexable routes use lowercase, hyphenated ASCII slugs, zero file extensions, and consistent no-trailing-slash normalization (`301` redirect if trailing slash requested).

| Page Type | Canonical URL Pattern | Example | Notes |
|---|---|---|---|
| **Homepage** | `/` | `/` | Primary brand + discovery hub |
| **All Tools Directory** | `/tools` | `/tools` | Base paginated catalog (`/tools?page=2` self-canonical if indexable, or canonical to clean view—see Section 2) |
| **Free AI Tools Hub** | `/tools/free` | `/tools/free` | Dedicated curated landing page for `free_forever` + `free_no_card` |
| **Open-Source AI Hub** | `/tools/open-source` | `/tools/open-source` | Dedicated hub for `is_open_source = true` |
| **Parent Category** | `/categories/[category]` | `/categories/coding-mcp` | 12 core parent hubs |
| **Subcategory** | `/categories/[category]/[sub]` | `/categories/coding-mcp/mcp-servers` | Curated subcategories only (`>= 5` verified tools) |
| **Use Case Hub** | `/use-cases/[slug]` | `/use-cases/local-code-review` | Intent-driven landing pages (`>= 5` verified tools) |
| **Tool Profile** | `/tools/[slug]` | `/tools/cursor` | Permanent unique slug; never embed category in URL so recategorization never breaks links |
| **New Launches** | `/launches` | `/launches` | Chronological verified releases |
| **Trending** | `/trending` | `/trending` | Organic momentum leaderboard |
| **Alternatives** | `/alternatives/[slug]` | `/alternatives/chatgpt` | Requires `>= 3` verified alternatives to be indexed |
| **Head-to-Head Comparison** | `/compare/[a]-vs-[b]` | `/compare/claude-vs-cursor` | **Alphabetical slug canonicalization:** `/compare/cursor-vs-claude` `301` redirects to `/compare/claude-vs-cursor` |
| **Multi-Tool Compare App** | `/compare` | `/compare?tools=a,b,c` | Interactive workbench (`noindex, follow`, canonical to `/compare`) |
| **Editorial / Guides** | `/editorial/[slug]` | `/editorial/verify-free-ai-tools` | Long-form articles & benchmarks |
| **Curated Collections** | `/collections/[slug]` | `/collections/private-local-stack` | Editorial stacks indexed; user collections `noindex` |
| **Outbound Redirect** | `/out/[slug]` | `/out/sample-tool` | `302 Found`, `X-Robots-Tag: noindex, nofollow`, blocked in `robots.txt` |

---

## 2. Query Parameter, Pagination & Redirect Governance

1. **Zero Query Parameters on Primary Landing Pages:** Filter states on `/tools?pricing=freemium&api=true` are for interactive UX and shareability—they carry `<meta name="robots" content="noindex, follow">` and canonicalize to the clean parent URL (`/tools` or `/categories/[slug]`).
2. **Pagination (`/tools?page=2`):**
   - Each paginated page `N` (`page >= 2`) outputs a **self-referencing canonical** (`/tools?page=2`), `noindex, follow` beyond deep pages (`page > 20`), and clean `<a href>` pagination links (never JS-only `onClick` buttons) so crawlers traverse all tool profiles without infinite crawl loops.
3. **Status Codes & Redirect Lifecycle:**
   - **Slug Rename:** `tools.slug` changes automatically insert a `slug_redirects` lookup returning **`301 Moved Permanently`** to the new `/tools/[new-slug]`.
   - **Dead / Defunct Tool (`archived_dead`):** Keep an informative status page with alternatives (`200` + `noindex` during 30-day verification grace, or **`410 Gone`** once permanently retired unless replaced by a direct successor `301`).
   - **Non-existent Route:** True **`404 Not Found`** (never soft-404 redirecting to `/`).
4. **Future Multi-Language (`i18n`):**
   - English remains default at `/` and `/tools/[slug]` (`x-default` + `en`).
   - Localized versions mount at `/[locale]/...` (e.g., `/es/tools/[slug]`) with bidirectional `<link rel="alternate" hreflang="...">` tags **only** for tools with verified `tool_translations` rows.
