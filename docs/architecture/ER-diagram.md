# Entity-Relationship Diagram & Domain Model

**Document Owner:** Product Architect & Full-Stack Engineering Lead  
**Date:** 2026-11-27  
**Status:** Under Review (Phase 2 Gate)

---

## 1. Entity-Relationship Diagram

```mermaid
erDiagram
    profiles ||--o{ collections : owns
    profiles ||--o{ tool_bookmarks : saves
    profiles ||--o{ tool_upvotes : casts
    profiles ||--o{ tool_submissions : submits
    profiles ||--o{ tool_claims : initiates
    profiles ||--o{ tool_watchlists : subscribes
    profiles ||--o{ audit_logs : performs

    categories ||--o{ categories : parent_of
    categories ||--o{ tool_categories : classifies
    tools ||--o{ tool_categories : belongs_to

    tags ||--o{ tool_tags : labels
    tools ||--o{ tool_tags : tagged_with

    tools ||--o{ tool_pricing_tiers : defines
    tools ||--o{ tool_media : displays
    tools ||--o{ tool_revisions : tracks
    tools ||--o{ tool_translations : localizes
    tools ||--o{ tool_claims : claimed_via
    tools ||--o{ tool_bookmarks : bookmarked_in
    tools ||--o{ tool_upvotes : upvoted_via
    tools ||--o{ tool_watchlists : watched_by
    tools ||--o{ sponsored_placements : promoted_by
    tools ||--o{ link_health_checks : monitored_by
    tools ||--o{ analytics_events : measured_by

    collections ||--o{ collection_items : contains
    tools ||--o{ collection_items : included_in

    profiles {
        uuid id PK
        citext email UK
        text display_name
        text role "user|vendor|moderator|admin|super_admin"
        timestamptz created_at
    }

    tools {
        uuid id PK
        citext slug UK
        text name
        text canonical_domain UK
        text website_url
        text pricing_url
        text pricing_model "free_forever|free_no_card|free_trial|freemium|paid|open_source_byok"
        text status "draft|pending_review|published|stale_warning|archived_dead|rejected"
        text verification_status "unverified|auto_checked|verified"
        boolean is_open_source
        boolean has_api
        boolean mcp_compatible
        boolean no_training_claim
        timestamptz last_verified_at
        timestamptz published_at
    }

    categories {
        uuid id PK
        uuid parent_id FK
        citext slug UK
        text name
        integer sort_order
    }

    tool_pricing_tiers {
        uuid id PK
        uuid tool_id FK
        text plan_name
        text billing_period
        numeric price_amount
        text currency
        text free_limits_summary
        text source_url
        timestamptz verified_at
    }

    tool_revisions {
        uuid id PK
        uuid tool_id FK
        uuid submitted_by FK
        uuid reviewed_by FK
        text revision_type "initial_ingest|vendor_edit|ai_enrichment|moderator_edit"
        text status "pending|approved|rejected"
        jsonb proposed_payload
        jsonb evidence_snippets
        timestamptz created_at
    }

    sponsored_placements {
        uuid id PK
        uuid tool_id FK
        text placement_slot "home_spotlight|category_top|newsletter_sponsor"
        uuid category_id FK
        timestamptz start_at
        timestamptz end_at
        boolean is_active
    }

    audit_logs {
        bigint id PK
        uuid actor_id FK
        text entity_type
        uuid entity_id
        text action
        jsonb diff_payload
        timestamptz created_at
    }
```

---

## 2. Core Domain Design Decisions

1. **Domain-Level Deduplication (`tools.canonical_domain`):**
   - Stores normalized hostname + significant path root (e.g., stripping `www.`, `https://`, trailing slashes, and query strings) with a **unique index** on active/published tools to eliminate duplicate submissions (`HN #40184021` failure mode).
2. **Provenance & Evidence Separation (`tool_revisions` + `link_health_checks`):**
   - Automated ingestion and AI extractors write to `tool_revisions` with `evidence_snippets` (source URL, HTTP status, extracted verbatim text) and **never directly overwrite live `tools` rows**.
   - Every published tool tracks `last_verified_at`, `pricing_url`, and `link_health_checks` history so stale or dead startups transition automatically to `stale_warning` or `archived_dead`.
3. **Localization Readiness (`tool_translations` & `category_translations`):**
   - Base English fields sit on `tools`/`categories` for single-hop MVP queries, while `tool_translations (tool_id, locale)` stores localized `tagline`, `summary`, `limitations`, and SEO metadata (`title`, `description`) for zero-migration multi-language expansion.
4. **Sponsorship Isolation (`sponsored_placements`):**
   - Paid slots live in a separate time-bounded table (`start_at`, `end_at`, `placement_slot`) rather than a boolean flag on `tools`, preventing permanent pay-to-rank pollution and enabling clean slot caps + auditability.
5. **Immutable Audit Trail (`audit_logs`):**
   - Append-only log capturing actor, action, entity, before/after diff, and timestamp for every moderation approval, vendor claim, role change, and archival event.
