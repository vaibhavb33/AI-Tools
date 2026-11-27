# Technology Stack Evaluation & Environment Audit

**Owner:** Full-Stack Development Lead  
**Reviewers:** Technical SEO Lead, QA & Automation Lead, UI/UX Design Lead  
**Status:** Under Review (Pending Architecture Approval — no dependencies installed)

---

## 1. Local Environment Audit (Observed `2026-11-27`)

| Tool / Runtime | Expected For | Observed Status | Notes |
|---|---|---|---|
| Workspace Directory | Project root | Present (empty) | `C:\Users\Admin\.gemini\antigravity\scratch\ai-tools-directory` (not set as active IDE workspace) |
| Node.js (`node`) | Next.js, TypeScript, Playwright | **Not Found** | Required before Phase 2/3 |
| Package Manager (`npm` / `pnpm`) | Dependency management | **Not Found** | `pnpm` recommended for strict lockfiles & speed |
| Git (`git`) | Version control & CI hooks | **Not Found** | Required for commits, branching, and CI |
| Docker (`docker`) | Local Redis / Search / Postgres | **Not Found** | Needed if running local Typesense/Meilisearch/Redis containers |
| Python (`python`) | Optional scripts | **Not Installed** | Only Windows Store stub present |
| PostgreSQL CLI (`psql`) | Direct DB inspection | **Not Found** | Supabase CLI or Docker Postgres can cover this |
| Package Managers (`winget` / `choco` / `scoop`) | Toolchain installation | **Not Found** | Manual installers or official binaries needed unless installed elsewhere |
| Browsers | Playwright / manual QA | Chrome, Firefox, Brave present | Playwright downloads managed browser binaries during Phase 3 setup |

---

## 2. Recommended Stack Evaluation

### 2.1 Frontend & Full-Stack Framework: **Next.js (App Router) + TypeScript + Tailwind CSS**
- **Why it fits:**
  - Server Components, SSR, and Incremental Static Regeneration (ISR) are critical for a search-heavy directory where category hubs, tool detail pages, and comparison pages must be fast and fully crawlable by search engines.
  - Route Handlers and Server Actions keep API keys, DB service credentials, and AI calls strictly server-side.
  - TypeScript enforces end-to-end type safety across DB models, search documents, API payloads, and UI props.
  - Tailwind CSS enables a consistent, maintainable design-token system with minimal runtime CSS overhead.
- **Risks & Mitigations:**
  - *Risk:* Improper client/server boundaries leaking private env vars or shipping heavy client bundles.
  - *Mitigation:* Strict `server-only` guards, ESLint boundary rules, and bundle-size budgets enforced in CI.

### 2.2 Primary Database & Auth/Storage: **PostgreSQL via Supabase**
- **Why it fits:**
  - Relational integrity for normalized entities (`tools`, `categories`, `tags`, `pricing_plans`, `tool_sources`, `submissions`, `reviews`, `collections`, `audit_logs`).
  - Built-in Row-Level Security (RLS) protects user data and admin moderation tables at the database layer.
  - Supabase Auth handles OAuth/magic-link login for tool submitters, community users, and admins; Supabase Storage handles verified logos/screenshots with CDN caching.
- **Risks & Mitigations:**
  - *Risk:* Relying solely on PostgreSQL `ILIKE` or basic FTS for typo-tolerant faceted directory search degrades at scale.
  - *Mitigation:* Pair Postgres (source of truth) with a dedicated search engine.

### 2.3 Dedicated Search Engine: **Typesense vs. Meilisearch**
Both are strong open-source options; a formal decision is tracked in `docs/decisions/0001-open-project-decisions.md`.

| Criterion | Typesense | Meilisearch |
|---|---|---|
| Typo tolerance & speed | Sub-50ms C++ engine, strong out-of-the-box | Sub-50ms Rust engine, excellent DX |
| Faceted filtering & counts | Native, very fast multi-facet counts | Strong faceted filtering and facet distribution |
| Vector / hybrid search | Built-in vector + keyword hybrid search | Built-in hybrid/semantic search (embedders) |
| Hosting & cost | Typesense Cloud or single-binary Docker | Meilisearch Cloud or single-binary Docker |
| Operational simplicity | Schema-first collections (strict typing) | Schema-optional (flexible JSON documents) |

- **Initial Recommendation:** **Typesense** if strict schema + high-concurrency facet counts + native hybrid search without external plugins are top priorities; **Meilisearch** if fastest setup and developer ergonomics are preferred. Final choice awaits Phase 0/2 decision sign-off.

### 2.4 Caching & Rate Limiting: **Redis (Upstash Redis or Managed Redis)**
- **Why it fits:**
  - Serverless-friendly HTTP Redis (e.g., Upstash) works cleanly with Next.js Edge/Serverless runtimes for API rate limiting (submissions, search abuse protection, auth throttling) and caching hot category counts or tool metadata.
  - If using BullMQ for background jobs, a standard TCP Redis instance is required (note: Upstash supports Redis protocol, though BullMQ recommends persistent standard Redis rather than serverless HTTP-only endpoints).

### 2.5 Background Job Orchestration
Candidate options to decide in Phase 0/2:
1. **Trigger.dev or Inngest (TypeScript-native serverless queues/workflows):**
   - *Pros:* Built-in retries, step functions, cron schedules, dead-letter visibility, zero worker-server DevOps if deployed on Vercel.
   - *Cons:* Vendor dependency / usage pricing beyond free tier.
2. **BullMQ + Redis on a dedicated Node worker (Railway/Fly.io/Docker):**
   - *Pros:* Full control, no vendor lock-in, ideal for long-running Playwright/crawler link checks.
   - *Cons:* Requires managing a persistent worker container.
3. **Supabase Cron (`pg_cron`) + Edge/Worker endpoints:**
   - *Pros:* Minimal extra infra for simple schedules.
   - *Cons:* Weak observability and retry ergonomics for multi-step ingestion pipelines.

- **Initial Recommendation:** **Inngest or Trigger.dev** for Next.js serverless deployments (Vercel), or **BullMQ + Redis** if self-hosting via Docker/VPS.

### 2.6 AI APIs (Strictly Grounded Enrichment Only)
- **Permitted Use Cases:**
  - Normalizing vendor-submitted descriptions into consistent structured summaries *strictly derived from fetched official website/docs content*.
  - Suggesting candidate categories/tags for human or rule-based verification.
  - Generating semantic embeddings for "similar tools" / hybrid search.
- **Prohibited Use Cases (Mandatory Governance Rule):**
  - Never invent tool features, pricing tiers, limits, benchmarks, or ratings.
  - Every AI-extracted field must store source URL + extraction timestamp and pass schema/grounding checks before entering moderation.

### 2.7 Testing & Browser Automation: **Playwright (+ Vitest/Jest + axe-core)**
- **Why it fits:**
  - Playwright provides cross-browser E2E testing (Chromium, Firefox, WebKit), responsive viewport checks, network/auth state verification, and accessibility scanning (`@axe-core/playwright`).
  - Unit/integration tests via Vitest verify schema validation, search sync mappers, SEO canonical helpers, and API contracts rapidly before E2E runs.
