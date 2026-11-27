# Database Backup & Disaster Recovery Plan

**Workstream:** DevOps & Full-Stack Engineering Lead  
**Date:** 2026-11-27  
**Status:** Pre-Deployment Runbook

---

## 1. Recovery Objectives

| Metric | Target | Notes |
|---|---|---|
| **RPO (Recovery Point Objective)** | `<= 5 minutes` (with Supabase PITR) / `<= 24 hours` (daily snapshots) | Enable WAL archiving / PITR on production Supabase prior to launch |
| **RTO (Recovery Time Objective)** | `<= 60 minutes` | Restore DB -> re-point app/Typesense -> verify health checks |

---

## 2. Backup Inventory

1. **PostgreSQL (Supabase):**
   - Automated daily physical backups + continuous WAL Point-in-Time Recovery (PITR) retained per production plan (`>= 7–30 days`).
   - Pre-migration manual snapshot before every major schema release.
2. **Supabase Storage (`tool-assets`):**
   - Weekly object-storage sync/backup of verified tool logos and screenshots to secondary immutable bucket.
3. **Typesense Search Index:**
   - Derived projection only — **fully reconstructible** from PostgreSQL (`tools WHERE status = 'published'`) via `search.full-reindex` job.
4. **Configuration & Secrets:**
   - Encrypted secret backup in team password manager / KMS; infrastructure-as-code & migrations versioned in Git.

---

## 3. Quarterly Restore Drill Procedure (Required Before Launch & Quarterly Thereafter)

*Per launch verification item #14 ("Backups can be restored"), a real restore test must pass before production sign-off:*

1. Select the latest production snapshot or PITR timestamp `T`.
2. Restore into an **isolated staging/recovery Supabase project** (never overwrite live production directly during a drill).
3. Verify row counts and checksums across critical tables (`tools`, `categories`, `tool_pricing_tiers`, `tool_submissions`, `tool_claims`, `audit_logs`).
4. Verify RLS policies (`25/25` tables enabled) and auth FK integrity remain intact.
5. Run a test `search.full-reindex` from the restored database into a test Typesense collection and confirm `/api/v1/search` returns expected verified records.
6. Record drill date, elapsed RTO, and pass/fail evidence in `docs/deployment/`.
