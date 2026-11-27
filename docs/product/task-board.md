# Project Task Board

**Status Legend:** `Pending` | `In Progress` | `Under Review` | `Blocked` | `Approved` | `Completed`

> **Strict Gate Rule:** No implementation phase may start until the preceding phase has met all acceptance criteria and reached **Approved** status.

---

## Phase 0: Environment Inspection, Governance & Planning

| ID | Task | Owner | Status | Dependencies | Notes |
|---|---|---|---|---|---|
| P0-1 | Inspect local environment, toolchain, and workspace state | Full-Stack Lead | Completed | None | Node, npm, Git, Docker, Python, Playwright not yet installed |
| P0-2 | Create `/docs` structure, specialist workstreams, task board, and master README | Full-Stack Lead | Completed | P0-1 | Initial governance pack created |
| P0-3 | Evaluate recommended technology stack & document tradeoffs | Full-Stack Lead | Under Review | P0-1 | Drafted in `docs/architecture/tech-stack-evaluation.md` |
| P0-4 | Identify missing product, data, and infra decisions | All Leads | Under Review | P0-2 | Logged in `docs/decisions/0001-open-project-decisions.md` |
| P0-5 | Stakeholder approval of execution plan, open decisions, and local toolchain setup | Project Owner | Under Review | P0-3, P0-4 | Decisions remain open for Phase 2 architecture lock |

### Phase 0 Acceptance Criteria
- [x] Environment audit completed and documented accurately.
- [x] Full `/docs` folder hierarchy created with clear ownership.
- [x] All 5 specialist workstreams defined with handoffs and review gates.
- [ ] User has reviewed proposed execution plan and resolved blocking decisions in `docs/decisions/0001-open-project-decisions.md`.

---

## Phase 1: Market Research, Product Definition & SEO/UX Blueprint

| ID | Task | Owner | Status | Dependencies | Notes |
|---|---|---|---|---|---|
| P1-1 | Competitor teardown (AIxploria, Futurepedia, TAAFT, Toolify, FutureTools, Product Hunt + 5 adjacent) & community research | Market Research Lead | Completed | P0-2 | All 6 deliverables created in `/docs/research/` |
| P1-2 | Define core personas, MVP scope, and Product Requirements Document (PRD) | Product Architect | Under Review | P1-1 | `docs/product/PRD.md` drafted |
| P1-3 | Establish taxonomy, tagging rules, and strict data provenance policy | Market Research Lead | Under Review | P1-1 | Covered in PRD + DB provenance schema; formal taxonomy/SEO pass next |
| P1-4 | Design crawlable URL architecture, JSON-LD specs, and programmatic SEO rules | Technical SEO Lead | Under Review | P1-3 | All 7 `/docs/seo/` specs drafted; live CWV & Rich Results audit blocked on Phase 4/5 build |
| P1-5 | Create information architecture, responsive wireframes, design system & visual prototype | UI/UX Design Lead | Under Review | P1-2 | All 5 `/docs/design/` docs + interactive prototype in `docs/design/prototype/index.html` |
| P1-6 | Cross-team review & QA testability sign-off on Phase 1/3 specs | QA & Automation Lead | Pending | P1-4, P1-5 | Gate review before frontend implementation |

### Phase 1 Acceptance Criteria
- [x] Phase 1 market & community research completed across all required competitors and communities.
- [x] PRD drafted (`docs/product/PRD.md`) covering all 18 functional areas and NFRs.
- [ ] URL structure, programmatic SEO rules, and UI/UX wireframes completed & signed off.
- [ ] Zero unresolved critical risks before implementation lock.

---

## Phase 2: Architecture Lock, Database Design & Toolchain Setup

| ID | Task | Owner | Status | Dependencies | Notes |
|---|---|---|---|---|---|
| P2-1 | Finalize system architecture, caching, and security boundary diagrams | Full-Stack Lead | Under Review | P1-2 | `docs/architecture/system-architecture.md`, `security-plan.md`, `scalability-plan.md`, `ADR-0002` |
| P2-2 | Design PostgreSQL/Supabase schema, indexes, migrations, and RLS policies | Full-Stack Lead | Under Review | P2-1 | `docs/architecture/ER-diagram.md` & `docs/database/database-schema.sql` |
| P2-3 | Specify API contracts, validation schemas, rate limits, and error model | Full-Stack Lead | Under Review | P2-1 | `docs/api/API-specification.md` |
| P2-4 | Define background job orchestration & AI enrichment/verification guardrails | Full-Stack Lead | Under Review | P2-2 | Inngest + SSRF-guarded fetcher + evidence-grounded `tool_revisions` |
| P2-5 | Verify local development toolchain (Node.js, Git, Docker, DB, Search, Playwright) | Full-Stack + QA Lead | Blocked | P0-5, P2-1 | Node.js, Git, Docker not yet installed on Windows host |
| P2-6 | Phase 2 Architecture & Test Strategy Review | QA & SEO Leads | Under Review | P2-2, P2-3, P2-4 | Awaiting Product Owner approval before UI/UX & Phase 3 implementation |

### Phase 2 Acceptance Criteria
- [x] ADRs drafted (`docs/decisions/0002-phase2-architecture-decisions.md`) for DB, Typesense, Upstash Redis, Inngest, and AI gateway.
- [x] Database schema includes `pricing_url`, `last_verified_at`, `tool_revisions`, `link_health_checks`, `audit_logs`, and full RLS policies.
- [x] API contracts and security/scalability models drafted (`API-specification.md`, `security-plan.md`, `scalability-plan.md`).
- [ ] Product Owner approval obtained and local/CI dev toolchain verified.

---

## Phase 3: Foundation Scaffolding, Data Layer & Search Infrastructure

| ID | Task | Owner | Status | Dependencies | Notes |
|---|---|---|---|---|---|
| P3-1 | Initialize Next.js + TypeScript + Tailwind CSS project skeleton & CI lint/typecheck | Full-Stack Lead | Pending | P2-6 | Modular folder architecture |
| P3-2 | Apply PostgreSQL/Supabase migrations, RLS policies, and typed data access layer | Full-Stack Lead | Pending | P3-1 | No mock production data |
| P3-3 | Provision & integrate search engine (Typesense/Meilisearch) + Redis caching/rate limits | Full-Stack Lead | Pending | P3-2 | Real-time sync pipeline |
| P3-4 | Implement design system primitives & accessible layout shell | UI/UX + Full-Stack | Pending | P3-1 | Tokens, navigation, footer, responsive shell |
| P3-5 | Set up Vitest/Jest unit + integration + Playwright test harness | QA & Automation Lead | Pending | P3-1 | Baseline CI verification |

### Phase 3 Acceptance Criteria
- [ ] App builds cleanly with strict TypeScript and linting enabled.
- [ ] Database migrations apply cleanly and rollback/reset works deterministically.
- [ ] Search indexing and Redis health checks verified via automated integration tests.
- [ ] Core layout shell passes Playwright smoke and accessibility checks.

---

## Phase 4: Ingestion Pipeline, Verification Automation & Admin Moderation

| ID | Task | Owner | Status | Dependencies | Notes |
|---|---|---|---|---|---|
| P4-1 | Build vendor tool submission workflow (authenticated/validated + anti-spam) | Full-Stack Lead | Pending | P3-3 | Captures verifiable official source & pricing URL |
| P4-2 | Build background ingestion, link-health, and metadata-sync jobs | Full-Stack Lead | Pending | P3-3 | Scheduled + retryable orchestration |
| P4-3 | Implement AI-assisted summarization/tagging with strict source-grounding checks | Full-Stack Lead | Pending | P4-2 | Never fabricate pricing, features, or ratings |
| P4-4 | Build Admin Moderation & Provenance Audit Dashboard | Full-Stack + UI/UX | Pending | P4-1, P4-2 | Approve/reject/diff changes before publishing |
| P4-5 | QA data-integrity, ingestion, and moderation E2E suite | QA & Automation Lead | Pending | P4-4 | Verify provenance enforcement |

### Phase 4 Acceptance Criteria
- [ ] Tools cannot publish without verified canonical URL, category, pricing model evidence, and moderation status.
- [ ] Background jobs handle failures, retries, and idempotency without corrupting search state.
- [ ] Automated tests prove zero client-side secret leakage and enforce admin authorization.

---

## Phase 5: Core Discovery Experience, SEO Implementation & User Features

| ID | Task | Owner | Status | Dependencies | Notes |
|---|---|---|---|---|---|
| P5-1 | Implement directory home, faceted search, sorting, and category/use-case hubs | Full-Stack + UI/UX | Pending | P4-5 | Instant search + URL state sync |
| P5-2 | Implement tool detail pages, verified comparisons/alternatives, and user bookmarks/collections | Full-Stack + UI/UX | Pending | P5-1 | Authentic data only |
| P5-3 | Implement dynamic metadata, JSON-LD, XML sitemaps, canonical rules, and OG tags | Technical SEO + Full-Stack | Pending | P5-1, P5-2 | Validate against Schema.org specs |
| P5-4 | Implement user-submitted reviews/ratings (only if verified & enabled in Phase 0 decisions) | Full-Stack + QA | Pending | P5-2 | Anti-abuse & moderation enforced |
| P5-5 | Full Playwright E2E, responsive visual check, and axe-core accessibility audit | QA & Automation Lead | Pending | P5-3 | Mobile, tablet, desktop |

### Phase 5 Acceptance Criteria
- [ ] All public discovery routes render real database/search data with fast SSR/ISR.
- [ ] Search, filters, pagination, and bookmarking pass Playwright E2E across viewports.
- [ ] Structured data, canonical URLs, and sitemaps pass automated SEO validation.
- [ ] Zero WCAG 2.1 AA critical/serious accessibility violations.

---

## Phase 6: Performance, Security Hardening & Pre-Production Staging

| ID | Task | Owner | Status | Dependencies | Notes |
|---|---|---|---|---|---|
| P6-1 | Core Web Vitals profiling & bundle/query optimization | Technical SEO + Full-Stack | Pending | P5-5 | LCP, INP, CLS targets |
| P6-2 | Security audit (OWASP, CSP, rate limiting, RLS verification, secret scan) | Full-Stack + QA Lead | Pending | P5-5 | Zero exposed keys |
| P6-3 | Staging deployment, seed/initial verified dataset curation, and disaster recovery drill | Full-Stack + QA Lead | Pending | P6-1, P6-2 | Backup & restore tested |
| P6-4 | Full regression suite on staging | QA & Automation Lead | Pending | P6-3 | Release sign-off |

### Phase 6 Acceptance Criteria
- [ ] Lighthouse / Core Web Vitals meet agreed thresholds on key templates.
- [ ] Security checklist and automated secret/vulnerability scans pass.
- [ ] Staging environment mirrors production with real, verified initial tool dataset.

---

## Phase 7: Production Launch & Post-Launch Operations

| ID | Task | Owner | Status | Dependencies | Notes |
|---|---|---|---|---|---|
| P7-1 | Production infrastructure cutover, DNS/SSL, monitoring & alerting | Full-Stack Lead | Pending | P6-4 | Uptime, error tracking, job alerts |
| P7-2 | Search engine submission (Google Search Console / Bing) & crawl verification | Technical SEO Lead | Pending | P7-1 | Sitemap indexing check |
| P7-3 | Smoke tests on production & operational handoff runbook sign-off | QA & Automation Lead | Pending | P7-1, P7-2 | Final production sign-off |

### Phase 7 Acceptance Criteria
- [ ] Production health checks, observability, and alerting active.
- [ ] Sitemaps indexed without 5xx/4xx crawl errors.
- [ ] Production smoke suite passes cleanly.
