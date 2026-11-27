# Production Rollback Guide

**Workstream:** DevOps & Full-Stack Engineering Lead  
**Date:** 2026-11-27  
**Status:** Pre-Deployment Runbook

---

## 1. Rollback Triggers

Initiate immediate rollback if any of the following occur post-deployment:
- Elevated `5xx` error rate (`> 1%` across 5 minutes) or health check (`/api/health`) failure.
- Broken search (`/api/v1/search` returning `500` or empty results for verified queries).
- Security regression (RLS leak, exposed secret, broken auth/admin guard).
- Critical UI/hydration failure on `/`, `/tools/[slug]`, or mobile navigation.
- Discovery or outbox background job causing DB lock contention or Typesense corruption.

---

## 2. Application Rollback (Target `< 3 minutes`)

1. **Instant Hosting Deployment Revert:** Promote the previous known-good immutable production deployment in the hosting dashboard/CLI (e.g., Vercel instant rollback to previous deployment ID).
2. **Verify Edge & ISR Cache Purge:** Trigger cache revalidation if stale/broken HTML was cached at CDN edge.
3. **Pause Automated Jobs if Needed:** Pause Inngest schedules (`discovery.poll`, `monitor.link-health`, `search.outbox-sync`) from the Inngest dashboard so background workers do not continue mutating state during investigation.

---

## 3. Search Index Rollback (Zero-Downtime Aliasing)

- Typesense collections use versioned physical names (`tools_v1_20261127`) behind a single alias (`tools_active`).
- If a schema or indexing deployment corrupts search results:
  1. Point the `tools_active` alias back to the previous verified physical collection (`< 1 second`, zero reindex downtime).
  2. Fix the mapper/outbox bug in staging before re-indexing a fresh collection.

---

## 4. Database Rollback Rules

- **Expand-and-Contract Discipline:** Because all production migrations follow expand-only rules during releases (no destructive `DROP COLUMN` / `DROP TABLE` in the same release as app changes), rolling back the Next.js application to `N-1` remains backward-compatible with schema `N`.
- **Data Corruption Recovery:** If bad rows were published by an admin/job batch, pause jobs, use `audit_logs` + `tool_revisions` history to revert affected rows, or perform Point-in-Time Recovery (PITR) to a staging branch per [backup-recovery.md](backup-recovery.md) before merging corrected records.

---

## 5. Post-Rollback Protocol

1. Confirm `/api/health`, `/`, `/tools`, and `/api/v1/search` return `200 OK`.
2. Log incident timeline, root cause, and preventative regression test in `docs/testing/bug-register.md`.
