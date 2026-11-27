# Production Deployment & CI/CD Guide

**Workstream:** DevOps & Full-Stack Engineering Lead  
**Date:** 2026-11-27  
**Status:** Pre-Deployment Runbook (Execution blocked until Phases 4–9 complete and staging/prod credentials are provisioned)

---

## 1. Environment Topology

| Environment | Branch | Purpose | Infrastructure Isolation |
|---|---|---|---|
| **Development** | `feat/*`, `dev` | Local dev & PR preview builds | Local/dev Supabase branch + local/dev Typesense + test Redis |
| **Staging** | `staging` | Pre-production QA, Playwright, Rich Results & CWV | Dedicated Supabase staging project, Typesense staging cluster, Upstash staging, Inngest staging |
| **Production** | `main` (protected) | Live public traffic | Dedicated Production Supabase (PITR enabled), Typesense HA cluster, Upstash Prod, Inngest Prod, Custom Domain + CDN/TLS |

---

## 2. CI/CD Pipeline Gates (GitHub Actions + Hosting)

Every pull request to `staging` or `main` must pass all automated gates before merge/deploy:

1. **Static & Security Gate:** `pnpm install --frozen-lockfile`, `pnpm typecheck` (`tsc --noEmit`), `pnpm lint`, secret scan (`gitleaks`), and `pnpm audit --audit-level=high`.
2. **Unit, Contract & RLS Gate:** `pnpm test` (Vitest unit, API contract, and Postgres RLS policy assertions).
3. **Production Build Gate:** `pnpm build` (`next build`) + verify zero server-only secrets inside `.next/static`.
4. **Database Migration Gate:** Forward-only SQL migrations in `supabase/migrations/` reviewed and applied to `staging` before `main`; zero destructive column drops without prior deprecation release.
5. **E2E, Accessibility & SEO Gate (against Staging Preview):** Playwright (`Chromium`, `Firefox`, `WebKit`), `@axe-core/playwright`, sitemap/robots/JSON-LD validation, and Lighthouse CI (`LCP < 2.5s`, `CLS < 0.05`).
6. **Production Release:** Protected branch `main` requires `>= 1` senior approval + green staging gate -> auto-deploy Next.js -> verify Typesense schema sync -> run smoke checks.

---

## 3. Environment Variable Contract (Never Commit Values)

### Public (`NEXT_PUBLIC_*` — Safe for Browser)
- `NEXT_PUBLIC_SITE_URL` (canonical production origin `https://...`)
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`

### Strictly Server-Only (`import 'server-only'`)
- `SUPABASE_SERVICE_ROLE_KEY`
- `TYPESENSE_HOST`, `TYPESENSE_PORT`, `TYPESENSE_PROTOCOL`, `TYPESENSE_ADMIN_KEY`
- `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`
- `INNGEST_EVENT_KEY`, `INNGEST_SIGNING_KEY`
- `AI_API_KEY`, `AI_EMBEDDING_MODEL`
- `RESEND_API_KEY`, `RESEND_WEBHOOK_SECRET`
- `SENTRY_DSN` / `SENTRY_AUTH_TOKEN`

---

## 4. Pre-Deployment Verification Sequence

1. Confirm DNS records (`A`/`CNAME` to CDN edge) and valid TLS/HTTPS certificate with HSTS enabled.
2. Apply approved SQL migrations to Production Supabase and verify all `25` tables have RLS enabled.
3. Initialize Typesense `tools_v1` collection alias and run initial verified seed index sync.
4. Register Inngest `/api/inngest` webhook endpoint and verify cron schedules (`4–6h` discovery, `daily` link-health, `weekly` pricing diff, `daily` digest).
5. Verify Supabase Storage `tool-assets` bucket public-read / admin-write policies and CDN cache headers.
6. Confirm Sentry/error monitoring, structured application logs, and external uptime monitors (`/api/health`) are active before opening DNS to public traffic.
