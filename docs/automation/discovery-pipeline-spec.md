# Automated Discovery, AI Enrichment & Monitoring Specification (Pre-Implementation)

**Workstream:** Full-Stack Engineering Lead & AI Automation Specialist  
**Date:** 2026-11-27  
**Status:** Blocked — Awaiting Local Toolchain (`P2-5`), Phase 4 Frontend, Phase 5 Backend/DB Provisioning, and Live Service Keys

> **Gate Notice:** Per project governance, this pipeline cannot be executed or marked complete until Phases 4–5 are built and verified, runtime dependencies (`node`, `npm`/`pnpm`, `git`) and external services (Supabase, Typesense, Upstash Redis, Inngest, AI API) are provisioned, and real records have passed end-to-end through the live pipeline.

---

## 1. Eight-Stage Pipeline Architecture

```text
Discover ─▶ Extract ─▶ Validate ─▶ Deduplicate ─▶ Enrich ─▶ Review ─▶ Publish ─▶ Monitor
```

| Stage | Input | Processing & Guardrails | Output / State |
|---|---|---|---|
| **1. Discover** | Permitted RSS feeds, official GitHub release feeds, authorized launch APIs, user `/submit` | Enforce `robots.txt`, source ToS, per-domain rate limits (`<= 1 req/s`), and attribution storage (`source_origin`, `source_ref_url`). | Candidate URL queued with idempotency key `sha256(canonical_domain + date_bucket)` |
| **2. Extract** | Candidate official URL + `/pricing` URL | SSRF-guarded HTTP fetch (`5s` connect, `10s` total, private IP block, max 3 redirects). Strip scripts/hidden elements; capture canonical `<title>`, meta, pricing page text. | Raw sanitized text snapshot + HTTP status |
| **3. Validate** | Extracted HTTP response & URLs | Reject parked domains, `4xx/5xx`, non-AI spam, `file://`/`data:` schemes, and missing/unreachable vendor domain. | Validated extraction record or `rejected_invalid` |
| **4. Deduplicate** | `canonical_domain` + `name` trigram + embedding similarity | Exact check against `tools.canonical_domain` and `tool_submissions`; fuzzy candidate match flagged for moderator duplicate review (`potential_duplicate_of_id`). | `new_candidate` or `duplicate_flagged` |
| **5. Enrich** | Sanitized official homepage + pricing text | Grounded LLM structured JSON extraction (`summary`, `categories[]`, `tags[]`, `use_cases[]`, `pricing_model`, `deployments[]`, `alternative_candidates[]`) + vector embedding. **Every claim requires verbatim `evidence_snippets` + `confidence_score` (`0.0–1.0`). Zero invented prices, features, launch dates, or ratings.** | `tool_revisions` / candidate queue item (`pending_review`) |
| **6. Review** | Admin Moderation Queue | Moderator inspects confidence score, source reference URL, verbatim evidence snippets, duplicate warnings, and bulk/single actions (`Approve`, `Reject`, `Merge`, `Request Edit`). | `approved` -> `tools (published)` + `audit_logs` |
| **7. Publish** | Approved `tools` row | Writes `search_sync_outbox` -> Inngest batch upsert to **Typesense** + triggers `revalidateTag(...)` + dispatches matching `tool_watchlists` / new-tool alerts. | Live on `/tools/[slug]`, `/launches`, search index |
| **8. Monitor** | Published catalog | Scheduled link-health checks, pricing-page diff detection, broken URL alerts, user-reported inaccuracy queue, and daily summary digest generation. | `link_health_checks` + `stale_warning` / `archived_dead` transitions |

---

## 2. Scheduled Automation Cadence (Inngest Cron Spec)

| Job ID | Schedule | Purpose | Idempotency & Retry Policy |
|---|---|---|---|
| `discovery.poll` | Every **4–6 hours** (`0 */5 * * *`) | Poll permitted RSS/GitHub/launch feeds respecting `ETag`/`If-Modified-Since` and `robots.txt`. | Key: `source_id + item_guid`; 3 retries with exponential backoff |
| `monitor.link-health` | **Daily** (`0 2 * * *`) | Check website & `pricing_url` availability (`HEAD` -> `GET` fallback) across tiered batches; flag broken URLs. | Key: `tool_id + yyyy-mm-dd`; `3` consecutive failures -> `stale_warning` -> `archived_dead` |
| `monitor.pricing-refresh` | **Weekly** (`0 3 * * 0`) | Re-fetch official pricing pages for high-traffic/core tools, compute content hash diff, queue `tool_revisions` + notify `tool_watchlists` on confirmed price changes. | Key: `tool_id + week_iso`; never overwrites live pricing without review |
| `digest.daily-summary` | **Daily** (`0 7 * * *`) | Aggregate newly published & verified tools from last 24h for internal ops report and opt-in subscriber notifications. | Key: `digest + yyyy-mm-dd`; single execution lock |
| `search.outbox-sync` | Event-driven + `*/2 * * * *` fallback | Flush unprocessed `search_sync_outbox` rows to Typesense in batches of `100`. | Key: `outbox_id`; dead-letter alert after `5` failed attempts |

---

## 3. Additional Data Entities Required Before Execution

Extending [database-schema.sql](file:///C:/Users/Admin/.gemini/antigravity/scratch/ai-tools-directory/docs/database/database-schema.sql) when Phase 5/6 migrations are implemented:
- `discovery_candidates` (`source_name`, `source_url`, `canonical_domain`, `confidence_score`, `evidence_snippets`, `duplicate_of_tool_id`, `status`)
- `tool_inaccuracy_reports` (`tool_id`, `reporter_user_id`, `field_name`, `reported_detail`, `evidence_url`, `status`, `reviewed_by`)
- `automation_job_runs` (`job_name`, `idempotency_key`, `status`, `items_processed`, `items_failed`, `error_summary`, `started_at`, `finished_at`)
