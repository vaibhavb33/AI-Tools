# ADR-0001: Open Project Decisions Register

**Date:** 2026-11-27  
**Status:** Open — Blocking Phase 1 / Phase 2 Sign-off  
**Owners:** All Specialist Leads + Project Stakeholder

Before installing dependencies or writing application code, the following product, data, technical, and operational decisions must be confirmed.

---

## Decision 1: Target Deployment & Hosting Model
- **Question:** Where will the application, database, search engine, and background workers run?
- **Options:**
  - **A (Managed Serverless — Recommended for speed to production):** Next.js on Vercel + Supabase Cloud + Typesense/Meilisearch Cloud + Upstash Redis + Inngest/Trigger.dev.
  - **B (Containerized / VPS):** Docker Compose / Kubernetes on Railway, Fly.io, Render, or AWS/Hetzner with self-hosted Postgres/Redis/Typesense/BullMQ (or managed Supabase + VPS workers).
- **Impact:** Determines background job architecture, Redis client mode, image optimization strategy, and CI/CD pipelines.

## Decision 2: Initial Real Data Sourcing & Verification Strategy
Since fake tool listings and invented pricing/features are strictly prohibited:
- **Question:** What are the approved initial data sources for seeding the directory?
- **Options:**
  - **A:** Curated manual/CSV import from verified official tool homepages & pricing pages (e.g., initial 50–200 high-demand tools verified directly against vendor sites).
  - **B:** Vendor self-submission portal + automated official-site metadata extraction + mandatory human/admin approval before publishing.
  - **C:** Approved public directories/APIs/GitHub awesome-lists where license & attribution permit, combined with automated live-URL & pricing-page verification.
- **Impact:** Directly shapes Phase 1 data provenance policy, Phase 4 ingestion pipeline, and launch timeline.

## Decision 3: Search Engine Selection (Typesense vs. Meilisearch)
- **Question:** Which search engine should power directory search and faceted filtering?
- **Options:**
  - **Typesense** (strict schema, high-performance faceting, built-in hybrid/vector search, Typesense Cloud or Docker).
  - **Meilisearch** (fast developer setup, flexible JSON documents, Meilisearch Cloud or Docker).
- **Impact:** Locks search client SDK, index schema design, and local Docker setup.

## Decision 4: Background Job Orchestrator
- **Question:** Which orchestration layer should execute scheduled link-health checks, search re-indexing, and grounded AI enrichment?
- **Options:**
  - **Trigger.dev** / **Inngest** (serverless step workflows, strong observability).
  - **BullMQ + Redis** (self-hosted persistent Node worker).
- **Impact:** Impacts hosting cost, retry semantics, and local dev setup.

## Decision 5: AI API Provider & Cost Controls
- **Question:** Which LLM/embedding provider(s) will be used for grounded summarization, taxonomy tagging, and semantic search embeddings?
- **Options:**
  - **Google Gemini API**, **OpenAI API**, **Anthropic Claude API** (plus embedding model choice), or a provider-abstracted adapter.
- **Impact:** Defines environment variables, token budget limits, rate-limit controls, and vector dimensions in Postgres/Search.

## Decision 6: User Accounts, Reviews & Monetization Scope (MVP vs. Post-MVP)
- **Question:** Which interactive & commercial features belong in v1.0?
- **Sub-decisions needed:**
  1. **User Auth:** Required only for admins/submitters, or also public users (bookmarks, collections, upvotes)?
  2. **Ratings & Reviews:** Include verified user reviews in MVP (requiring moderation & anti-spam), or defer reviews until verified traffic exists so no ratings are fabricated? *(Recommended: allow bookmarks/upvotes or verified-user reviews only with strict empty state when count = 0; never seed fake ratings.)*
  3. **Monetization:** Featured/sponsored tool slots (clearly labeled `Sponsored`), paid expedited review queue, affiliate link tracking (`rel="sponsored nofollow"`), or free-only at launch?

## Decision 7: Brand Identity, Domain & Legal Baseline
- **Question:** What is the working/target brand name, primary domain, contact email, and compliance target?
- **Details Needed:**
  - Brand name & domain (needed for canonical URLs, metadata, JSON-LD `Organization`, `robots.txt`).
  - Privacy/Terms/Takedown/Editorial Disclosure policy owner (especially important for affiliate links, AI vendor claims, and GDPR/CCPA cookie consent).

## Decision 8: Local Development Toolchain Installation (Windows Host)
- **Observed Gap:** `node`, `npm`/`pnpm`, `git`, `docker`, `psql`, and `playwright` are not currently available on PATH on this machine.
- **Question:** Will you install **Node.js LTS, Git, and Docker Desktop** locally (or connect a remote dev container/Codespace) before Phase 2/3 begins?
