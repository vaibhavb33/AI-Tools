# Automated Testing, Security & Performance QA Plan

**Workstream:** QA & Automation Lead (5+ Years Expertise Benchmark)  
**Date:** 2026-11-27  
**Status:** Ready for Phase 4–8 Implementation Execution

---

## 1. Automated Test Pyramid (Pre-Release Gates)

| Layer | Tooling | Scope & Critical Assertions |
|---|---|---|
| **Unit Tests** | Vitest | Canonical domain normalization (`www.`, trailing slash, query strip), pricing badge classification, alphabetical `/compare/[a]-vs-[b]` sorting, evidence-snippet grounding validator, Zod DTO schemas. |
| **Integration Tests** | Vitest + Test Supabase/Postgres | Submission deduplication (`409 DUPLICATE_DOMAIN`), optimistic concurrency (`tools.version` `409 VERSION_CONFLICT`), `search_sync_outbox` enqueueing, Inngest step idempotency & retries. |
| **Database & RLS Tests** | `pgTAP` / SQL assertions | Verify `anon` cannot read `pending_review`/`rejected`/`archived_dead` tools, `users` cannot escalate `profiles.role`, `vendor` can propose `tool_revisions` only for `claimed_by_user_id = auth.uid()`, `audit_logs` read restricted to `admin`/`super_admin`. |
| **API Contract Tests** | Vitest / Supertest | All `/api/v1/*` endpoints: valid envelopes, `400` on invalid enums, `401` on unauth mutations, `403` on non-staff `/admin/*`, `429` Redis sliding-window enforcement. |
| **E2E & Visual Responsive** | Playwright (`Chromium`, `Firefox`, `WebKit`) | Desktop (`1280x800`), Laptop (`1024x768`), Tablet (`768x1024`), Mobile (`390x844` & `360x800`): Navigation, `Cmd+K` search, filter drawer, sorting, pagination, Save + Compare tray, `/compare` frozen column, `/submit`, `/claim`, `/admin`, `/offline` PWA. |
| **Accessibility** | `@axe-core/playwright` | Automated WCAG 2.1/2.2 AA scans on all public & dashboard routes (zero `critical`/`serious` violations), keyboard focus-trap verification, `aria-live` count announcements. |

---

## 2. Browser & Device Compatibility Matrix

| Browser / Platform | Target Viewports | Key Verification Focus |
|---|---|---|
| **Google Chrome (Latest)** | Desktop, Laptop, Android | `Cmd+K` search, Typesense facet speed, PWA `beforeinstallprompt` + standalone launch |
| **Microsoft Edge (Latest)** | Desktop, Laptop | Layout parity, focus rings, PWA desktop installability |
| **Mozilla Firefox (Latest)** | Desktop, Laptop | CSS grid/sticky headers, `scrollbar-width: none` chips, keyboard tabbing |
| **Safari (macOS & iOS)** | Desktop, Tablet, iPhone (`390x844`) | `backdrop-filter`, `100dvh` drawers, sticky table headers, manual `Add to Home Screen` instructional modal |

---

## 3. Security Testing Checklist

1. **Auth & Session Hygiene:** Verify `HttpOnly`, `Secure`, `SameSite=Lax` cookies; confirm expired/tampered JWT returns `401`.
2. **Authorization & IDOR:** Attempt accessing `/api/v1/admin/*`, `/api/v1/vendor/tools/{other_id}/*`, and private `/collections/{other_id}` as standard user -> assert `403`/`404`.
3. **SQL Injection & XSS:** Fuzz `q`, `slug`, `description`, `note` with SQL payloads (`' OR 1=1--`) and XSS payloads (`<script>alert(1)</script>`, `javascript:alert(1)`) -> verify parameterized queries & sanitized output.
4. **SSRF Verification:** Submit `http://127.0.0.1`, `http://169.254.169.254/latest/meta-data/`, `http://10.0.0.1`, and `file:///etc/passwd` to `/api/v1/submissions` and fetcher worker -> assert immediate rejection before outbound socket open.
5. **Upload & Asset Hardening:** Upload malformed SVG with `<script>` or fake PNG magic bytes -> assert rejection/raster re-encoding.
6. **Secret & Dependency Scans:** Scan `.next/static` client bundles and repo for private keys; run `pnpm audit --audit-level=high`.

---

## 4. Performance & Latency Verification Plan

- **Core Web Vitals (Lighthouse CI on Staging):** `LCP < 2.5s`, `INP < 200ms`, `CLS < 0.05`, `TTFB < 300ms` (cached).
- **Search & API Latency (k6 load test):** `GET /api/v1/search` p95 `< 150ms` at `50–100 req/s`; `GET /api/v1/tools/[slug]` p95 `< 200ms`.
- **PostgreSQL `EXPLAIN ANALYZE`:** Confirm zero sequential scans on `tools`, `tool_categories`, and `analytics_events` at 50k simulated rows.
- **Background Jobs:** Confirm `search_sync_outbox` lag `< 30s` and link-health worker respects `1 req/s` per target domain.
