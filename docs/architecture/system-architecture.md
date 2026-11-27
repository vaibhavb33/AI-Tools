# System Architecture Specification

**Document Owner:** Product Architect & Full-Stack Engineering Lead  
**Date:** 2026-11-27  
**Status:** Under Review (Phase 2 Gate)

---

## 1. Architecture Overview & Technology Decisions

### Stack Evaluation Summary & Final Selections

| Layer | Evaluated Options | Selected Technology | Rationale |
|---|---|---|---|
| **Web & BFF** | Next.js App Router, Remix, Astro | **Next.js (App Router) + TypeScript + Tailwind CSS** | Hybrid SSR/ISR for SEO-critical directory/tool/compare routes + React Server Components to keep secrets and DB/AI calls strictly server-side. |
| **Primary DB, Auth & Storage** | Supabase Postgres, Neon + Clerk + S3 | **Supabase (PostgreSQL 16 + Auth + Storage)** | Unified relational integrity, native Row-Level Security (RLS), OAuth/magic-link Auth, Storage CDN for verified tool assets, and `pgvector` readiness. |
| **Search Engine** | Typesense vs. Meilisearch | **Typesense** | Strict typed collection schemas prevent index drift across 50k+ tools; blazing-fast native multi-facet counts (`pricing`, `deployments`, `open_source`), typo tolerance, and built-in vector/hybrid search. |
| **Cache & Rate Limiting** | Upstash Redis vs. Self-Hosted Redis | **Upstash Redis** (REST + Redis) | Serverless/edge-compatible HTTP client works seamlessly in Next.js Route Handlers and middleware for sliding-window rate limits, hot category counts, and short-TTL query caching. |
| **Background Job Orchestration** | Inngest vs. Trigger.dev vs. BullMQ | **Inngest** (with portable service handlers) | Event-driven durable steps, built-in cron schedules, rate/concurrency throttling (critical for polite web verification), dead-letter visibility, and zero persistent worker VPS overhead. Core job logic sits in pure TypeScript services so BullMQ migration remains trivial if self-hosted later. |
| **AI Enrichment & Embeddings** | Gemini API, OpenAI API, Anthropic | **Provider-Abstracted AI Gateway** (Gemini / OpenAI) | Isolates LLM extraction (`responseSchema` JSON mode) and vector embeddings behind server-only interfaces with strict token budgets and source-grounding verification. |
| **Email & Alerts** | Resend, Postmark, AWS SES | **Resend** (React Email templates) | Clean TypeScript SDK, webhook bounce/complaint handling, and transactional + digest support. |
| **Testing & QA** | Playwright + Vitest + axe-core | **Playwright + Vitest + `@axe-core/playwright`** | Deterministic unit/contract checks plus cross-browser E2E and WCAG 2.1 AA accessibility gating. |

---

## 2. High-Level System Architecture

```mermaid
flowchart TD
    User["Web Browser / Future Mobile App"] -->|"HTTPS"| Edge["CDN & Next.js Edge Middleware (Rate Limit + Security Headers)"]
    Edge -->|"SSR / ISR / Server Components"| NextApp["Next.js App Router (BFF & UI)"]
    Edge -->|"/api/v1/* JSON"| NextAPI["Next.js Route Handlers (Zod Validated)"]

    NextApp -->|"Read / Auth / RLS"| SupaDB["Supabase PostgreSQL (Source of Truth)"]
    NextAPI -->|"Read / Mutate (RLS + RBAC)"| SupaDB
    NextAPI -->|"Search / Facets (Server Proxy)"| Typesense["Typesense Cluster (Keyword + Hybrid Search)"]
    NextAPI -->|"Cache / Rate Limit"| Redis["Upstash Redis"]
    NextApp -->|"Public Assets"| Storage["Supabase Storage + CDN"]

    SupaDB -->|"Outbox / Event Emit"| Inngest["Inngest Job Orchestrator"]
    NextAPI -->|"Submission / Claim Events"| Inngest

    Inngest -->|"1. Safe Fetch (SSRF Guard)"| Fetcher["Verification & Link-Health Worker"]
    Fetcher -->|"Official HTML/Pricing"| AIGateway["Grounded AI Extractor & Embedder"]
    AIGateway -->|"Write tool_revisions (pending_review)"| SupaDB
    Inngest -->|"2. Index Approved Tools"| Typesense
    Inngest -->|"3. Cache Invalidation"| Redis
    Inngest -->|"4. Digests & Watchlist Alerts"| Resend["Resend Email Service"]
```

---

## 3. Core Architectural Boundaries & Data Flows

### 3.1 Strict Read/Write Separation (Source of Truth vs. Search Index)
- **PostgreSQL (Supabase)** is the **single source of truth** for all canonical tool data, pricing tiers, verification provenance, user collections, claims, moderation queues, and audit logs.
- **Typesense** is a **derived read projection** containing only `status = 'published'` tools. Mutations never write directly to Typesense without first committing to PostgreSQL and emitting an idempotent `tool.index.sync` event.
- **Search Proxy Pattern:** Even though Typesense supports search-only client keys, all queries route through `GET /api/v1/search` (or Server Components) to enforce Redis caching, query analytics logging, sponsored-slot separation, and uniform schema responses for web and future mobile clients.

### 3.2 Grounded Ingestion & Verification Pipeline

```mermaid
sequenceDiagram
    participant S as Submitter / Discovery Cron
    participant API as Next.js /api/v1/submissions
    participant DB as Supabase Postgres
    participant Q as Inngest Orchestrator
    participant W as Safe Fetcher + AI Extractor
    participant M as Admin Moderator

    S->>API: Submit Tool (URL, Pricing URL, Category)
    API->>DB: Normalize domain & check duplicates
    API->>DB: Insert submission (status: pending_fetch)
    API->>Q: Emit tool/submitted
    Q->>W: Fetch official URL + pricing URL (SSRF-guarded)
    W-->>Q: HTTP status, canonical title, sanitized text
    Q->>W: Grounded AI extraction (evidence snippets required)
    W->>DB: Store candidate draft + evidence (status: pending_review)
    M->>DB: Review side-by-side diff & evidence -> Approve
    DB->>Q: Emit tool/published
    Q->>Typesense: Upsert published document + embedding
    Q->>Redis: Invalidate category & homepage caches
```

### 3.3 Authentication & Authorization Flow
- **Supabase Auth** issues JWT sessions stored in `HttpOnly`, `SameSite=Lax`, `Secure` cookies via `@supabase/ssr` for Next.js web clients, and supports standard `Authorization: Bearer <jwt>` headers for future mobile apps.
- Every server-side DB call uses the **request-scoped anon+session client** (enforcing PostgreSQL RLS). The privileged `SUPABASE_SERVICE_ROLE_KEY` is restricted exclusively to server-only background job workers and verified admin audit/webhook operations—never imported in client components or public API routes.

### 3.4 Image & Asset Pipeline
- Submitted or fetched tool logos and screenshots are **downloaded, validated (MIME magic bytes, max dimensions/size, SVG sanitization or raster conversion to WebP/AVIF)**, and stored in **Supabase Storage** (`tool-assets`).
- External hotlinking to arbitrary vendor logo URLs is prohibited in production cards to prevent broken images, tracking pixels, and layout shift (`CLS`).

### 3.5 Caching & Revalidation Strategy
1. **ISR + On-Demand Revalidation:** `/tools/[slug]`, `/categories/[slug]`, `/alternatives/[slug]`, and `/compare/[a]-vs-[b]` use Next.js cache tags (`tool:{slug}`, `category:{slug}`, `launches`, `trending`). Admin approval or link-health archival calls `revalidateTag(...)`.
2. **Upstash Redis Hot Cache:** Category facets (`60s–300s` TTL), trending IDs (`300s` TTL), and identical search query hashes (`30s` TTL).
3. **Click & Analytics Buffering:** Outbound clicks (`/out/[slug]`) write lightweight events asynchronously (via `waitUntil` / Inngest batch flush) so user redirects stay `< 50ms`.
