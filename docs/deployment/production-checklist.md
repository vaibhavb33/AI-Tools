# Production Pre-Deployment & Launch Verification Checklist

**Workstream:** DevOps & Full-Stack Engineering Lead  
**Date:** 2026-11-27  
**Current Gate Status:** **Blocked** — Do not check items off until executed on actual staging/production infrastructure.

---

## 1. Pre-Deployment Verification

- [ ] **Production Build:** `next build`, `tsc --noEmit`, `eslint`, and Vitest/Playwright suites green on protected `main` commit.
- [ ] **Environment Variables:** All server-only secrets set in Production hosting; zero secrets in `NEXT_PUBLIC_*` or client JS bundles.
- [ ] **Database Migrations:** Approved SQL schema applied to Production Supabase; all `25` tables have RLS enabled and verified.
- [ ] **Authentication Configuration:** Supabase Auth redirect URLs, Google/GitHub OAuth callbacks, and magic-link templates bound to production domain.
- [ ] **API Credentials:** Resend domain DKIM/SPF verified; AI API provider key & spend caps configured.
- [ ] **Search Configuration:** Production Typesense cluster provisioned; `tools_active` alias synced with initial verified dataset.
- [ ] **Redis Configuration:** Production Upstash Redis provisioned; sliding-window rate limits verified.
- [ ] **Background Workers & Scheduled Jobs:** Inngest `/api/inngest` registered with production signing key; `4–6h` discovery, `daily` link-health, `weekly` pricing diff, and `daily` digest crons active.
- [ ] **Storage:** Supabase Storage `tool-assets` bucket configured with CDN caching and non-executable media rules.
- [ ] **Domain, DNS & HTTPS:** Apex/www DNS live, TLS certificate valid, HSTS & CSP security headers active.
- [ ] **Error & Uptime Monitoring:** Sentry error capture, structured logs, and 1-minute uptime ping on `/api/health` active with alerting channel.

---

## 2. 14-Point Launch Verification (Execute Against Actual Production Domain)

- [ ] **1. Homepage loads correctly:** `HTTP 200`, SSR HTML present, hero/categories/sections render cleanly, `LCP < 2.5s`, `CLS < 0.05`.
- [ ] **2. Search returns real results:** `Cmd+K` and `/search` return verified Typesense records in `< 150ms` p95.
- [ ] **3. Tool listings load from the database:** `/tools`, `/categories/*`, `/tools/[slug]`, `/compare`, `/alternatives/[slug]` load live PostgreSQL records (zero mock data).
- [ ] **4. User registration works:** Signup/login + Google/GitHub/magic-link OAuth create session and `profiles` row cleanly.
- [ ] **5. Submissions are stored:** `/submit` persists `tool_submissions`, checks duplicate domains, and triggers Inngest fetch job.
- [ ] **6. Admin approval works:** Moderator approves candidate -> updates `tools`, records `audit_logs`, syncs Typesense, purges ISR cache.
- [ ] **7. Discovery jobs execute:** Scheduled discovery poll + link-health job complete without errors and record real `link_health_checks`.
- [ ] **8. Sitemaps are accessible:** `/sitemap.xml` and sharded child sitemaps return `HTTP 200` valid XML with canonical URLs only.
- [ ] **9. Robots.txt is correct:** `/robots.txt` allows canonical pages and disallows `/admin`, `/dashboard`, `/api`, `/out`, `/search`.
- [ ] **10. Canonicals and schema are valid:** Self-canonicals match domain; Google Rich Results Test & Schema Validator pass with zero fake ratings.
- [ ] **11. PWA installation works:** `/manifest.webmanifest` valid, icons `200`, SW activates, installable on Chrome/Edge/Android/Safari.
- [ ] **12. Mobile experience works:** `390px` viewport passes navigation, `Cmd+K` search, filter drawer, cards, and frozen-column comparison without horizontal overflow.
- [ ] **13. Monitoring captures errors:** Synthetic test error appears in Sentry/logging dashboard with alert routing verified.
- [ ] **14. Backups can be restored:** Isolation restore drill from production backup succeeds with verified row counts and RLS intact.
