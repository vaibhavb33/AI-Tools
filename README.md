# AI Tools Discovery Platform

A production-ready AI tools discovery directory inspired by AIxploria, Futurepedia, There's An AI For That, and Toolify.

> **Current Phase:** Phase 0 — Environment Audit, Governance & Planning  
> **Development Status:** Pre-implementation (no application code or dependencies installed yet)

---

## 1. Project Governance & Core Rules

1. **Phased Delivery Only:** No phase begins implementation until the preceding phase passes review and is marked **Approved** on the [Task Board](docs/product/task-board.md).
2. **Real Data Integrity:** Never ship fake tool listings, invented features, fabricated pricing, or synthetic ratings as production data. All tool records must trace back to verified primary sources, official vendor submissions, or auditable ingestion pipelines.
3. **Security & Secrets:** Never expose API keys, service role credentials, or private tokens in frontend code or version-controlled files.
4. **Modularity & Reuse:** Enforce reusable components, clean domain boundaries, responsive layouts, WCAG-aligned accessibility, and strict TypeScript contracts.
5. **Testing & Verification Gate:** Every functional phase requires automated verification (unit, integration, and Playwright E2E/accessibility checks where applicable) before approval.
6. **Decision Traceability:** All major architectural, product, data, and SEO decisions are recorded in `docs/decisions/`.

---

## 2. Specialist Organization

| Workstream | Expertise Benchmark | Primary Ownership |
|---|---|---|
| **Market Research Lead** | 5+ years level | Competitor teardown, taxonomy, user personas, data provenance & verification rules |
| **Full-Stack Development Lead** | 7+ years level | System architecture, database schema, API contracts, search indexing, background jobs, security |
| **UI/UX Design Lead** | 7+ years level | Information architecture, design system, responsive wireframes, accessibility (WCAG 2.1 AA) |
| **QA & Automation Lead** | 5+ years level | Test strategy, Playwright E2E suite, ingestion validation, performance & regression gates |
| **Technical SEO Lead** | 7+ years level | Programmatic SEO taxonomy, URL architecture, structured data (JSON-LD), sitemaps, Core Web Vitals |

See [Specialist Workstreams](docs/product/specialist-workstreams.md) for full charters, handoffs, and review gates.

---

## 3. Repository & Documentation Structure

```text
ai-tools-directory/
├── README.md
└── docs/
    ├── research/       # Competitor analysis, user journeys, taxonomy & data provenance
    ├── product/        # PRD, specialist workstreams, phase-based task board
    ├── architecture/   # System architecture, stack evaluation, security & scaling
    ├── database/       # PostgreSQL/Supabase ERD, migrations, RLS policies, indexing
    ├── design/         # Design tokens, component specs, wireframes, accessibility specs
    ├── development/    # Coding standards, repo layout, local dev setup
    ├── api/            # REST/Route Handler/Server Action contracts, auth, rate limits
    ├── seo/            # URL hierarchy, metadata templates, JSON-LD, crawl budget
    ├── automation/     # Ingestion pipelines, deduplication, link-health & AI enrichment jobs
    ├── testing/        # Test plans, Playwright E2E specs, data quality assertions
    ├── deployment/     # CI/CD, environments, observability, backup & rollback
    └── decisions/      # Architecture Decision Records (ADRs) & open project decisions
```

---

## 4. Environment Prerequisites (Observed Audit)

An initial inspection of this Windows host (`2026-11-27`) showed that the project directory is clean (`C:\Users\Admin\.gemini\antigravity\scratch\ai-tools-directory`), and no active workspace is currently attached in the IDE.

Before Phase 2 (Development) can start, the following local tools are **not yet present on PATH** and must be installed or confirmed:

- **Git** (`git`) — version control
- **Node.js LTS + npm/pnpm** (`node`, `npm`, `pnpm`) — Next.js & TypeScript runtime
- **Docker Desktop** (`docker`) — optional/recommended for local PostgreSQL, Redis, Typesense/Meilisearch
- **Playwright browsers** — installed once the test harness is approved

See [Tech Stack Evaluation & Environment Audit](docs/architecture/tech-stack-evaluation.md) and [Open Project Decisions](docs/decisions/0001-open-project-decisions.md).

---

## 5. Key Documents

- [Specialist Workstreams](docs/product/specialist-workstreams.md)
- [Phase-Based Task Board](docs/product/task-board.md)
- [Tech Stack Evaluation](docs/architecture/tech-stack-evaluation.md)
- [Open Project Decisions](docs/decisions/0001-open-project-decisions.md)
