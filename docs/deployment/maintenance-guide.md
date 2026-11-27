# Production Maintenance & Operations Guide

**Workstream:** DevOps & Full-Stack Engineering Lead  
**Date:** 2026-11-27  
**Status:** Pre-Deployment Runbook

---

## 1. Operational Cadence

### Daily Tasks (Automated + Ops Review)
- Monitor **Uptime & Error Alerts** (`/api/health`, Sentry `5xx` spikes, Resend bounce/complaint webhooks).
- Triage **Admin Moderation Queue** (`tool_submissions`, AI-enriched `discovery_candidates`, `tool_claims`, and `tool_inaccuracy_reports`).
- Review **Link-Health Failures** (`stale_warning` tools) and confirm dead domains transition cleanly to `archived_dead`.
- Check Inngest **Dead-Letter / Failed Jobs** dashboard and `search_sync_outbox` backlog (`error_message IS NOT NULL`).

### Weekly Tasks
- Review **Zero-Result Search Queries** from `analytics_events` to spot missing tools, synonyms, or taxonomy gaps.
- Verify **Weekly Pricing Diff Revisions** and outbound `tool_watchlists` alert delivery.
- Review **Weekly Curated Digest** send metrics (open, bounce, unsubscribe rates).
- Check active `sponsored_placements` expiration windows and impression/click telemetry.

### Monthly Tasks
- Run `pnpm audit` and apply security dependency patches via `staging` -> `main` CI pipeline.
- Verify **Database Retention Job** purged `analytics_events > 90 days` (after rollup to `tool_daily_metrics`), old `link_health_checks`, and processed `search_sync_outbox > 14 days`.
- Run **Search & CWV Audit** (Google Search Console crawl errors, Core Web Vitals field data, Rich Results status).

### Quarterly Tasks
- Execute **Database Backup & PITR Restore Drill** into an isolated staging environment per [backup-recovery.md](backup-recovery.md).
- Rotate non-user operational API tokens (`TYPESENSE_ADMIN_KEY`, `INNGEST_*`, `RESEND_API_KEY`) and review `profiles` staff roles (`moderator`, `admin`, `super_admin`).
