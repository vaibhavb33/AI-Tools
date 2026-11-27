# Specialist Workstreams & Collaboration Model

To uphold senior engineering discipline without falsely claiming personal credentials, this project operates across five separated specialist workstreams. Each workstream acts as an independent functional lead with explicit inputs, outputs, risk checks, and approval gates.

> **Execution Note:** When research, architecture, design, coding, SEO, or QA tasks are delegated, each workstream can be executed either as an isolated subagent (for deep independent research/implementation) or as a dedicated documented review pass before handoff.

---

## 1. Market Research Lead (5+ Years Expertise Benchmark)

- **Core Responsibilities:**
  - Benchmark AIxploria, Futurepedia, There's An AI For That (TAAFT), and Toolify across taxonomy, discovery UX, monetization, submission workflows, and trust signals.
  - Define target user personas (AI builders, solo creators, enterprise buyers, tool founders).
  - Establish strict **data provenance standards** (how tools are discovered, verified, updated, deprecated, and attributed without fabricating features, pricing, or ratings).
- **Primary Deliverables:**
  - `docs/research/competitor-benchmark.md`
  - `docs/research/taxonomy-and-classification.md`
  - `docs/research/data-provenance-policy.md`
- **Hands Off To:** UI/UX Design Lead, Technical SEO Lead, Full-Stack Development Lead.

---

## 2. UI/UX Design Lead (7+ Years Expertise Benchmark)

- **Core Responsibilities:**
  - Design information architecture for high-density directory browsing without visual clutter (cards, comparison views, faceted filters, search-as-you-type, submission flow, editorial badges).
  - Define responsive breakpoints (mobile, tablet, desktop) and WCAG 2.1 AA accessibility requirements (contrast, keyboard navigation, focus states, semantic landmarks).
  - Build a reusable design token and component specification before frontend implementation.
- **Primary Deliverables:**
  - `docs/design/information-architecture.md`
  - `docs/design/design-system.md`
  - `docs/design/page-wireframes-and-states.md`
- **Reviews Incoming From:** Market Research Lead, Technical SEO Lead.
- **Hands Off To:** Full-Stack Development Lead, QA & Automation Lead.

---

## 3. Technical SEO Lead (7+ Years Expertise Benchmark)

- **Core Responsibilities:**
  - Design crawlable, canonical URL architecture (`/tools/[slug]`, `/categories/[category]`, `/use-cases/[slug]`, `/pricing/[tier]`, `/alternatives/[slug]`).
  - Prevent thin/duplicate programmatic pages, parameter-trap index bloat, and faceted filter crawl waste.
  - Specify Schema.org JSON-LD (`SoftwareApplication`, `BreadcrumbList`, `FAQPage`, `ItemList`), dynamic XML sitemaps, `robots.txt`, OpenGraph/canonical tags, and Core Web Vitals budgets.
- **Primary Deliverables:**
  - `docs/seo/url-and-taxonomy-architecture.md`
  - `docs/seo/structured-data-and-metadata-spec.md`
  - `docs/seo/crawl-budget-and-cwv-policy.md`
- **Reviews Incoming From:** Market Research Lead, UI/UX Design Lead, Full-Stack Development Lead.
- **Hands Off To:** Full-Stack Development Lead, QA & Automation Lead.

---

## 4. Full-Stack Development Lead (7+ Years Expertise Benchmark)

- **Core Responsibilities:**
  - Evaluate and lock down the production stack, hosting topology, and data flow.
  - Design PostgreSQL/Supabase schema, Row-Level Security (RLS) policies, API contracts, search sync (Typesense/Meilisearch), Redis caching/rate limiting, background job orchestration, and AI-assisted enrichment guardrails.
  - Implement modular, reusable TypeScript/Next.js components and secure server-side integrations.
- **Primary Deliverables:**
  - `docs/architecture/tech-stack-evaluation.md`
  - `docs/architecture/system-architecture.md`
  - `docs/database/schema-and-rls.md`
  - `docs/api/api-contracts.md`
  - `docs/automation/background-jobs-spec.md`
  - `docs/development/coding-standards.md`
  - `docs/deployment/production-runbook.md`
- **Reviews Incoming From:** All other leads.
- **Hands Off To:** QA & Automation Lead, Technical SEO Lead.

---

## 5. QA & Automation Lead (5+ Years Expertise Benchmark)

- **Core Responsibilities:**
  - Define test strategy across unit, integration, contract, data-integrity, security, accessibility, and Playwright E2E tests.
  - Build automated verification for data ingestion pipelines (no hallucinated pricing/features, broken URL detection, duplicate detection).
  - Gate every phase release with reproducible test reports and zero-regression checks.
- **Primary Deliverables:**
  - `docs/testing/test-strategy.md`
  - `docs/testing/e2e-playwright-plan.md`
  - `docs/testing/data-integrity-checks.md`
  - Phase sign-off reports in `docs/testing/`
- **Reviews Incoming From:** Full-Stack Development Lead, UI/UX Design Lead, Technical SEO Lead.

---

## Cross-Team Collaboration Protocol

1. **Draft:** Owning specialist creates deliverable in the appropriate `/docs` directory, listing dependencies and risks.
2. **Review:** Downstream specialists review the deliverable against their constraints (e.g., SEO reviews UI filters for crawlability; QA reviews API contracts for testability).
3. **Decision Log:** Any trade-off or binding choice is recorded in `docs/decisions/` as an ADR.
4. **Gate Approval:** Task moves to `Under Review` -> `Approved` -> `Completed` on `docs/product/task-board.md` before the next phase starts.
