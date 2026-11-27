# Programmatic SEO & Indexing Strategy

**Workstream:** Technical SEO Lead (7+ Years Expertise Benchmark)  
**Date:** 2026-11-27  
**Status:** Phase 7 SEO Blueprint

---

## 1. Anti-Thin-Content & Index Quality Gates

Unlike volume-first directories that index thousands of empty tag combinations, every programmatic route must pass **minimum value thresholds** before receiving `index, follow` and entering XML sitemaps:

| Route Type | Minimum Threshold for `index, follow` | Below-Threshold / Fallback Action |
|---|---|---|
| **Tool Profile** (`/tools/[slug]`) | `status = 'published'`, `verification_status IN ('auto_checked', 'verified')`, unique summary (`>= 120` chars), valid `pricing_model`, `>= 1` category, `last_verified_at IS NOT NULL` | `draft`, `pending_review`, `rejected` return `404` (public) or `noindex` |
| **Parent Category** (`/categories/[slug]`) | `is_active = true` AND `>= 3` published tools + unique editorial intro copy | `< 3` tools -> `<meta name="robots" content="noindex, follow">` & excluded from sitemap |
| **Subcategory / Use Case** (`/categories/[p]/[s]`, `/use-cases/[slug]`) | `>= 5` published tools + unique use-case intro & buyer guidance | `< 5` tools -> `noindex, follow` & excluded from sitemap |
| **Alternatives** (`/alternatives/[slug]`) | Target tool published + `>= 3` verified alternatives in shared category/tags | `< 3` alternatives -> `noindex, follow` & excluded from sitemap |
| **Canonical Comparison** (`/compare/[a]-vs-[b]`) | Both tools published, belong to overlapping category or explicit comparison pair, **and** `slug_a < slug_b` alphabetically + at least 5 comparable verified attributes | Non-alphabetical pair -> `301` redirect to canonical order; sparse/unrelated pair -> `noindex, follow` |
| **Editorial Collections** (`/collections/[slug]`) | `is_editorial = true` AND `is_public = true` AND `>= 4` tools with curator notes | User-created collections (`is_editorial = false`) -> always `noindex, follow` |

---

## 2. Strict `noindex` & `robots.txt` Rules

### Always `noindex, follow` (Prevent Crawl Waste & Duplicate Content)
- Multi-facet filtered URLs (`?pricing=...&deployments=...&openSource=true`)
- Internal search results (`/search?q=...`)
- Interactive comparison workbench (`/compare?tools=...`)
- Pagination beyond deep pages (`page > 20`) if thin, while preserving crawlable pagination links or category subdivisions
- User-created public collections (`/collections/[user-slug]`)

### Always `noindex, nofollow` + Blocked in `robots.txt`
- `/admin/*`
- `/dashboard/*`
- `/claim/*`
- `/login`, `/register`
- `/api/*`
- `/out/*` (outbound click tracking redirects also send `X-Robots-Tag: noindex, nofollow`)

---

## 3. Lifecycle Handling for Dead / Discontinued Tools

1. **Temporary Outage (`stale_warning`):** Keep indexed temporarily while link-health job retries across `3` cycles (`24h` intervals).
2. **Confirmed Defunct (`archived_dead`):**
   - Remove from `/sitemap.xml` immediately.
   - Render `"Discontinued / Unreachable as of [Date]"` banner + verified alternatives (`noindex, follow`) for 30 days, or return **`410 Gone`** if permanently retired/spam, or **`301`** if officially acquired/rebranded to a successor tool.

---

## 4. Programmatic Page Differentiation Checklist (Every Indexable Hub)

To satisfy Google's Helpful Content standards and avoid doorway-page penalties, every indexed programmatic hub must include:
- Unique contextual summary explaining *how to evaluate tools in this niche* (e.g., privacy, local hardware, pricing traps).
- Live verified tool counts and freshness date (`Updated [Month YYYY]`).
- Structured comparison attributes directly visible in cards/tables (not just repeated generic blurbs).
- Curated FAQ or related use-case cross-links where genuine user questions exist.
