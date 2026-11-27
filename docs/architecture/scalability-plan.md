# Scalability & Growth Architecture Plan

**Document Owner:** Product Architect & Full-Stack Engineering Lead  
**Date:** 2026-11-27  
**Status:** Under Review (Phase 2 Gate)

---

## 1. Growth Stages & Capacity Targets

| Dimension | Launch Target (Stage 1) | Growth Target (Stage 2) | Scale Target (Stage 3) |
|---|---|---|---|
| **Verified Tools** | `1,000 – 5,000` | `15,000 – 25,000` | `50,000+` |
| **Search QPS (Peak)** | `10 – 50 req/s` | `100 – 300 req/s` | `500+ req/s` |
| **Catalog Pages (SEO)** | `~5,500` canonical URLs | `~30,000` canonical URLs | `60,000+` canonical URLs |
| **Link Health Sweeps** | Daily batch (`~5k` URLs/day) | Rotating 7-day cadence (`~3.5k` URLs/day) | Prioritized tiered cadence (`~10k` URLs/day) |
| **Admins / Moderators** | `1 – 3` | `5 – 10` | `15+` concurrent reviewers |

---

## 2. Scaling Database & Query Performance (`1k -> 50k+`)

1. **PostgreSQL Indexing & Query Discipline:**
   - Partial indexes scoped to `WHERE status = 'published'` keep active directory indexes compact even as `archived_dead` and `rejected` records accumulate over time.
   - `deployments` uses a `GIN` index; `name` uses `pg_trgm` for admin prefix lookups; public catalog search never runs `ILIKE '%...%'` on PostgreSQL—it routes exclusively to Typesense.
   - Use **keyset/cursor pagination** (`(published_at, id)` or `(trending_score, id)`) on `/api/v1/tools` and mobile feeds to avoid `OFFSET` degradation beyond page 20.
2. **Analytics Partitioning & Rollup:**
   - Raw `analytics_events` roll up nightly into `tool_daily_metrics` and purge after 90 days. At `50k+` scale, partition `analytics_events` monthly by `created_at`.
3. **Outbox-Driven Search Synchronization:**
   - All published writes append to `search_sync_outbox`. An idempotent Inngest worker batches upserts/deletes to Typesense (`batch size = 100`), guaranteeing zero lost updates and protecting Typesense from write-spikes.

---

## 3. Scaling High-Volume Search & SSR

1. **Multi-Layer Read Path:**
   - **Layer 1 (Edge/CDN):** Static/ISR pages (`revalidate = 3600` + on-demand `revalidateTag`) absorb 80–90% of SEO traffic (`Tool` profiles, `Category` hubs, `Alternatives`, canonical `Compare` pairs).
   - **Layer 2 (Upstash Redis):** Caches normalized search filter hashes (`30s` TTL) and facet/category counts (`300s` TTL) to shield Typesense from bursty repeated queries (e.g., clicking `Free Forever` on homepage).
   - **Layer 3 (Typesense Cluster):** Handles long-tail keyword + semantic hybrid queries with `<50ms` engine execution; scales vertically (RAM-backed inverted index for `50k` docs fits easily in `<= 2–4 GB` RAM) and horizontally via read replicas if QPS exceeds `500/s`.
2. **Sitemap Sharding for 50k+ URLs:**
   - Split dynamic XML sitemaps into a sitemap index (`/sitemap.xml`) referencing sharded sitemaps (`/sitemaps/tools-1.xml`, `/sitemaps/categories.xml`, `/sitemaps/alternatives-1.xml`, `/sitemaps/comparisons-1.xml`) capped at `10,000` URLs per file (well below Google's `50,000` limit).

---

## 4. Scaling Scheduled Discovery & Link-Health Jobs

- **Tiered Link-Health Cadence (Polite Concurrency):**
  - Instead of hammering 50,000 vendor domains daily, prioritize checks by risk:
    - `Hot / Featured / Newly Added`: every `72 hours`
    - `Standard Published`: every `14 days`
    - `Stale Warning (1–2 failures)`: re-checked every `24 hours` before transitioning to `archived_dead`.
  - Inngest `concurrency` & `rateLimit` controls cap outbound fetches (e.g., max `20` concurrent requests, max `1 req/sec` per target domain) with `HEAD` -> `GET` fallback to avoid triggering WAF blocks.
- **Discovery Deduplication Before AI Cost:**
  - Normalize `canonical_domain` and check `tools` + `tool_submissions` **before** calling any LLM extraction or embedding API, eliminating redundant token spend on already-indexed tools.

---

## 5. Multi-Language (`i18n`) Readiness

- Schema already includes `tool_translations (tool_id, locale)` and `category_translations (category_id, locale)`.
- **URL Strategy:** Prefix localized routes (`/es/tools/[slug]`, `/fr/tools/[slug]`) while keeping default English canonical at `/tools/[slug]` with `hreflang` alternates.
- **Search Strategy:** Add locale-specific fields (`tagline_es`, `summary_es`) or per-locale Typesense collections only when a target language reaches editorial/translation completeness—never auto-publish raw unreviewed machine translations on thin pages.

---

## 6. Multi-Admin Workflow & Concurrency Safety

- **Optimistic Locking (`tools.version`):** Admin revision approvals pass `expected_tool_version` and perform `UPDATE tools SET ..., version = version + 1 WHERE id = $1 AND version = $2`. Concurrent edits return `409 VERSION_CONFLICT` rather than silently overwriting another moderator's changes.
- **Queue Claiming / Assignment:** Moderation queue supports `assigned_to` / soft lock indicators so two moderators do not review the same submission simultaneously.
- **Granular RBAC:** `moderator` handles day-to-day verification/submissions; `admin` / `super_admin` control taxonomy, sponsorships, and system jobs.

---

## 7. Future Mobile Applications Readiness

- **Shared Versioned Contract (`/api/v1/*`):** All mobile-critical capabilities (search, tool detail, alternatives, collections, bookmarks, upvotes, watchlists) are exposed as stateless REST JSON endpoints with cursor pagination and Bearer JWT authentication (`Authorization: Bearer <token>`), completely decoupled from Next.js React Server Component payloads.
- **Lightweight Payloads:** Directory endpoints return compact `ToolSummary` projections (`<= 1 KB/item`) to keep mobile data usage and JSON parsing fast.
