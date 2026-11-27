# ADR-0002: Phase 2 Product & System Architecture Decisions

**Date:** 2026-11-27  
**Status:** Proposed — Pending Stakeholder / Phase 2 Gate Approval  
**Owners:** Product Architect & Full-Stack Engineering Lead

---

## 1. Search Engine: Typesense (Selected over Meilisearch)
- **Decision:** Use **Typesense** as the dedicated directory search & faceting engine, proxied behind `/api/v1/search`.
- **Rationale:** Strict typed collection schemas prevent schema drift across `50,000+` tools, native multi-facet counts (`pricing_model`, `deployments`, `is_open_source`, `has_api`, `mcp_compatible`, `categories`) execute in sub-50ms, and hybrid keyword + vector search is built in.
- **Reversibility:** Search indexing and querying sit behind `SearchService` interfaces; swapping to Meilisearch only touches the search adapter.

## 2. Background Job Orchestration: Inngest (Selected over BullMQ / `pg_cron`)
- **Decision:** Use **Inngest** for durable step workflows, link-health sweeps, search outbox sync, grounded AI extraction, and email digests.
- **Rationale:** Fits Next.js serverless deployment without operating persistent worker VMs, provides per-domain rate/concurrency throttling, step retries, and dead-letter visibility. Pure TypeScript job handlers preserve portability to BullMQ+Redis if self-hosted later.

## 3. Caching & Rate Limiting: Upstash Redis
- **Decision:** Use **Upstash Redis** for sliding-window rate limits, hot category/facet caching, and short-TTL search result caching.

## 4. Data Provenance & AI Grounding Guardrail
- **Decision:** Separate `tool_submissions` and `tool_revisions` from `tools`. Automated discovery and AI extraction **only** populate `tool_revisions (status = 'pending')` with `evidence_snippets` and `source_url`; human moderator approval is mandatory before `published`.
- **Rationale:** Directly enforces the zero-hallucination and real-data project rules and prevents prompt-injection tampering on crawled vendor pages.

## 5. Fair Submission & Isolated Sponsorship Model
- **Decision:** Free merit-based submission with canonical-domain deduplication; `sponsored_placements` stored in an isolated time-bounded table (`<= 2` slots per view) with mandatory `Sponsored` badge and `rel="sponsored nofollow"`.

## 6. Remaining Business Decisions Required from Stakeholder
While technical defaults are locked for review, the following business choices in [0001-open-project-decisions.md](0001-open-project-decisions.md) still require confirmation before Phase 3 coding & hosting provisioning:
1. Brand name, primary domain, and legal/contact email.
2. Preferred AI API vendor key (`Gemini API` vs. `OpenAI API`) for grounded extraction & embeddings.
3. Initial verified seed dataset source (curated vendor list vs. approved submission intake) and local dev toolchain installation (`Node.js LTS`, `Git`, `Docker Desktop`).
