# Technical SEO Implementation Checklist & Audit Status

**Workstream:** Technical SEO Lead (7+ Years Expertise Benchmark)  
**Date:** 2026-11-27  
**Status:** Blueprint Ready — Live Audit Blocked on Phase 4/5 Next.js Build

---

## 1. Technical SEO Requirements Matrix

| Item | Specification | Current Status | Verification Method (Once Built) |
|---|---|---|---|
| **SSR / ISR Rendering** | All indexable routes rendered via Next.js Server Components (`revalidate = 3600` + on-demand `revalidateTag`) so full HTML, headings, links, and JSON-LD arrive in initial HTTP response | Specified in `system-architecture.md` (App not built yet) | `curl` / Playwright view-source check without JS execution |
| **Canonical Tags** | Absolute self-referencing `<link rel="canonical">` on every indexable route; alphabetical normalization on `/compare/[a]-vs-[b]`; parameter stripping on filtered views | Specified in `url-architecture.md` | Automated Playwright SEO assertion per route template |
| **XML Sitemaps** | Dynamic sitemap index (`/sitemap.xml`) splitting `/sitemaps/tools-*.xml`, `/sitemaps/categories.xml`, `/sitemaps/alternatives.xml`, `/sitemaps/comparisons.xml`, `/sitemaps/editorial.xml` (`<= 10,000` URLs/file); excludes `noindex` / `archived_dead` / `/out/` | Specified | Validate XML schema + HTTP 200 for all sitemap URLs in CI |
| **`robots.txt`** | Allow public crawlers on canonical routes; disallow `/admin`, `/dashboard`, `/api/`, `/out/`, `/search`, and multi-param query patterns (`/*?*`) where appropriate; link `Sitemap:` URL | Specified | Automated check against `GET /robots.txt` |
| **Breadcrumbs** | Visible semantic `<nav aria-label="Breadcrumb">` matching `BreadcrumbList` JSON-LD on `/categories/*`, `/tools/*`, `/alternatives/*`, `/editorial/*` | Specified in `wireframes.md` | Schema Validator + DOM check |
| **Open Graph & Twitter Cards** | Unique `og:title`, `og:description`, `og:url`, `og:type`, dynamic/verified `og:image` (`1200x630`), and `twitter:card="summary_large_image"` per route | Pending Next.js `generateMetadata` | OpenGraph debugger + Playwright meta tag assertions |
| **Image Alt Attributes** | Mandatory descriptive `alt` text (`"[Tool Name] logo"`, `"[Tool Name] interface screenshot"`); stored in `tool_media.alt_text` | Enforced in `database-schema.sql` (`NOT NULL`) | `@axe-core/playwright` + CI lint rules |
| **Redirect & Status Hygiene** | `301` on slug changes & trailing slashes; `302` on `/out/[slug]` (`X-Robots-Tag: noindex, nofollow`); true `404` / `410` on retired items | Specified | HTTP status integration tests |
| **Hreflang (`i18n`)** | Emitted strictly for locales present in `tool_translations` + `x-default` fallback | Schema ready (`tool_translations`) | Bidirectional hreflang validator |

---

## 2. Core Web Vitals (CWV) Budgets & Optimization Plan

Per project rules (**measure actual performance rather than assuming optimization is complete**), targets below must be verified via Lighthouse CI and real-user Web Vitals telemetry on staging before launch:

| Metric | Target Threshold (Mobile & Desktop) | Architectural Safeguards |
|---|---|---|
| **TTFB** | `< 300ms` (CDN/ISR hit), `< 600ms` (dynamic) | Edge CDN caching, Redis hot facet cache, avoiding N+1 Postgres queries |
| **LCP** | `< 2.5s` | Server-rendered hero & above-the-fold cards, `next/image` with `priority` on hero/tool screenshot, `next/font` self-hosted fonts (`display: swap`) |
| **INP** | `< 200ms` | Minimal client JS (Server Components by default), `180ms` debounced Typesense calls, zero blocking main-thread hydrations on initial card lists |
| **CLS** | `< 0.05` | Fixed `40x40` / `54x54` logo dimensions, `aspect-video` containers on screenshots, exact-height skeleton loaders, zero late-injecting promo banners above hero |

---

## 3. Current Technical SEO Audit Findings (Pre-Build Review)

1. **Prototype vs. Production Gap (`docs/design/prototype/index.html`):**
   - *Finding:* The static HTML prototype uses client-side JS view switching (`navigate('...')`) for design preview purposes.
   - *Resolution Required in Phase 4:* Production Next.js routes **must** use real `<Link href="/...">` elements and SSR/ISR URL routes (`/tools/[slug]`, `/categories/[slug]`, `/alternatives/[slug]`)—never client-only view state.
2. **Live Validation Blockers:**
   - Cannot run Google Rich Results Test, Schema Markup Validator, XML sitemap validation, or Lighthouse/CWV measurements yet because no live Next.js build or `node`/`playwright` runtime exists on this machine (`P2-5` Blocked).
   - Cannot finalize absolute canonical URLs and `Organization` JSON-LD until brand name & domain (`ADR-0001` Decision 7) are confirmed.
