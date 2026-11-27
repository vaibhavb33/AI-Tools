# Product Requirements Document (PRD): AI Tools Discovery Platform

**Document Owner:** Product Architect & Full-Stack Engineering Lead  
**Date:** 2026-11-27  
**Status:** Under Review (Phase 2 Gate)  
**Inputs:** Approved Phase 1 Research (`/docs/research/*`)

---

## 1. Product Vision & Strategic Positioning

Build a production-grade, high-trust **AI Tools Discovery & Comparison Directory** that solves the top failure modes identified across AIxploria, Futurepedia, Toolify.ai, There's An AI For That, FutureTools, and Product Hunt:

1. **Zero-Hallucination Provenance:** Every published listing carries a verified official URL, a **source pricing URL**, explicit deployment/API specs, and an auditable `last_verified_at` timestamp. No fake listings, invented features, fabricated pricing, or synthetic ratings.
2. **True Pricing Honesty:** Separate `Free Forever`, `Free Tier (No Card)`, `Free Trial (Card Required)`, `Freemium`, `Paid`, and `Open Source / BYOK` so users are never tricked by fake `"Free"` tags.
3. **Un-Gated Discovery UX:** Instant `Cmd/Ctrl+K` hybrid search and multi-facet filtering on both desktop and mobile without forced login modals (`TAAFT` pitfall) or hidden directory homepages (`Futurepedia` `/` pitfall).
4. **Fair Supply-Side Ecosystem:** Free merit-based tool submission (no backlink extortion), self-serve founder claim & diff-moderated update portal, and strictly labeled `Sponsored` placements separated from organic merit rankings.

---

## 2. Target Scope & Release Phasing

- **MVP (v1.0 — Launch Gate, 1,000–5,000 Verified Tools):** Core homepage & directory, categories/subcategories, un-gated hybrid search & advanced filters, provenance-backed tool profiles, new launches, trending/popular feeds, side-by-side comparisons, alternatives pages, user accounts, favorites & collections, user submissions, tool verification & claiming, multi-admin moderation dashboard, automated link-health & grounded enrichment jobs, newsletter signup & price/status alerts, labeled sponsored placements, and analytics/reporting.
- **Scale & Expansion (v1.1+ — 50,000+ Tools):** Multi-language UI & localized tool summaries, authenticated anti-fake community reviews (strictly unseeded until organic submissions arrive), public/mobile bearer API consumers, and vendor pro analytics self-serve checkout.

---

## 3. Functional Requirements (18 Core Capabilities)

### FR-01: Homepage & Navigation
- **FR-01.1:** Root `/` renders the live directory discovery experience immediately (hero search bar, quick-intent chips, curated/featured strip, trending & newly verified launches, category quick links)—not a gated SaaS marketing splash page.
- **FR-01.2:** Persistent responsive header with: Brand Home, `Explore Directory` (`/tools`), `Categories` (`/categories`), `Compare` (`/compare`), `New Launches` (`/launches`), `Submit Tool` (`/submit`), global `Search (Cmd/Ctrl+K)` trigger **visible on both desktop and mobile (`390px`)**, theme toggle, and `Sign In` / User menu.
- **FR-01.3:** Clear visual badge distinguishing max 1–2 `Sponsored` spotlight slots from organic listings.

### FR-02: AI Tools Directory (`/tools`)
- **FR-02.1:** Server-rendered initial catalog (`24` cards per page) with cursor/page pagination and zero client-side blank flash.
- **FR-02.2:** Each listing card displays strictly verified metadata: Logo, Name, Verification badge (`Verified` with tooltip showing last checked date), 1–2 line summary, honest Pricing badge (`Free Forever`, `Free (No Card)`, `Freemium`, `Trial`, `Paid`, `Open Source`), Deployment chips (max 2, e.g., `Web`, `API`, `Self-Hosted`), Category tag, Save/Bookmark toggle + count, Upvote toggle + count, `Compare` checkbox, and outbound `Visit` link (`rel="noopener noreferrer"` + `nofollow`/`sponsored` as applicable).
- **FR-02.3:** Empty states provide one-click filter reset and suggested adjacent categories.

### FR-03: Categories & Subcategories (`/categories`, `/categories/[slug]`)
- **FR-03.1:** Two-tier taxonomy: **12 Top-Level Categories** (Writing & Content; Image & Design; Video & Animation; Audio & Voice; Coding, DevTools & MCP; Productivity & Knowledge; Automation & AI Agents; Marketing, SEO & Sales; Research & Data; Customer Support & Ops; Open-Source & Local Models/Runners; Specialized Verticals) and ~60–80 curated **Subcategories / Use-Case Tags** (preventing Toolify's 459-category sprawl).
- **FR-03.2:** Category pages include editorial intro copy, live tool counts, subcategory pills, facet filters, and canonical URL structure (`/categories/[parent]` and `/categories/[parent]/[sub]`).

### FR-04: Search & Advanced Filters
- **FR-04.1:** Un-gated global `Cmd/Ctrl+K` modal returning grouped instant results (`Tools`, `Categories`, `Use Cases`, `Comparisons`) in `<150ms` p95 via Typesense.
- **FR-04.2:** Multi-facet filtering on `/tools` and category pages:
  - `Pricing Tier`: `Free Forever`, `Free Tier (No Card)`, `Free Trial`, `Freemium`, `Paid`, `Open Source / BYOK`
  - `Deployment / Access`: `Web`, `API / SDK`, `Desktop`, `Mobile`, `Browser Extension`, `Self-Hosted / Local`, `MCP Server`
  - `Technical & Trust`: `Open Source`, `No Signup Required`, `No Data Training Claim`, `SOC2 / GDPR`
  - `Status`: `Verified Active`, `Recently Updated`
- **FR-04.3:** Debounced URL sync using `history.replaceState` / Next.js `router.replace` so typing never pollutes browser Back history (`HN #34069825` fix).
- **FR-04.4:** Hybrid keyword + semantic query matching for task-first prompts (e.g., *"transcribe interviews locally without cloud"*).

### FR-05: Individual Tool Profile Pages (`/tools/[slug]`)
- **FR-05.1:** Displays verified core identity: Logo, Name, Tagline, Official Website CTA (tracked via `/out/[slug]` or UTM + `rel`), **Source Pricing Page link**, `Verification Status` & `Last Verified` date, and `Claim this tool` / `Suggest an edit` links.
- **FR-05.2:** Structured data blocks (populated strictly from verified fields; omit section if unverified rather than inventing data):
  - Overview & Primary Use Cases
  - Structured Pricing Tiers (`plan_name`, `billing_period`, `price_display`, `free_limits_summary`, `pricing_source_url`)
  - Technical & Privacy Specs (`has_api`, `is_open_source`, `license_type`, `deployments[]`, `mcp_compatible`, `privacy_policy_url`, `no_training_claim`)
  - Media Gallery (validated screenshots / demo video embed)
  - Documented Limitations & Release Changelog (`tool_revisions` / `releases`)
  - Related Alternatives (`4–6` cards) + Quick `"Compare with..."` launcher.

### FR-06: New AI Launches (`/launches`)
- **FR-06.1:** Chronological feed of newly verified tools grouped by `Today`, `This Week`, and `This Month`, filterable by `Free / Open Source` and `Category`.
- **FR-06.2:** Only tools that passed automated + moderator verification appear in public launches.

### FR-07: Trending & Popular Tools (`/trending`)
- **FR-07.1:** Time-decayed ranking algorithm combining verified saves, outbound clicks, upvotes (anti-brigading weighted by account age/rate limits), and freshness—isolated from `Sponsored` placements.
- **FR-07.2:** Switchable windows: `7 Days`, `30 Days`, `All Time`.

### FR-08: Tool Comparisons (`/compare`, `/compare/[slug-a]-vs-[slug-b]`)
- **FR-08.1:** Interactive comparison tray supporting **2 to 4 tools side-by-side** (`/compare?tools=slug-a,slug-b`).
- **FR-08.2:** Canonical SEO comparison pages (`/compare/[a]-vs-[b]`, alphabetically normalized slug order so `a-vs-b` and `b-vs-a` share one canonical URL) comparing verified pricing floor, free-tier rules, deployments, API/open-source/privacy flags, and supported use cases.
- **FR-08.3:** Missing fields explicitly render as `Not Verified` / `Not Disclosed` rather than guessed values.

### FR-09: Tool Alternatives (`/alternatives/[slug]`)
- **FR-09.1:** Dedicated alternatives hub per tool listing up to 12 verified alternatives ranked by shared category/use-case overlap, open-source/free match, and popularity.
- **FR-09.2:** Quick filter pills on alternatives pages (`Free Alternatives`, `Open-Source Alternatives`, `Self-Hosted Alternatives`).

### FR-10: User Accounts
- **FR-10.1:** Passwordless magic link, Email + Password, and Google/GitHub OAuth via Supabase Auth.
- **FR-10.2:** Anonymous browsing, searching, filtering, and comparing work **without login**; accounts unlock saves, custom collections, watchlists/alerts, tool submissions, claims, and admin/moderator roles.
- **FR-10.3:** Role-based access control (`user`, `vendor`, `moderator`, `admin`, `super_admin`).

### FR-11: Favorites & Collections (`/dashboard/collections`, `/collections/[slug]`)
- **FR-11.1:** Authenticated users can bookmark tools (`Favorites`) and organize them into named **Collections / Stacks** (e.g., `"Local Coding Stack"`).
- **FR-11.2:** Collections support `private` or `public_shareable` visibility (`noindex` by default unless editorially curated to prevent thin-page SEO bloat).

### FR-12: User Submissions (`/submit`)
- **FR-12.1:** **Free merit-based submission** (no reciprocal backlink requirement).
- **FR-12.2:** Required fields: Tool Name, Official Website URL, Pricing Model + Pricing Page URL, Short Description, Primary Category, Deployment Types, Contact Email.
- **FR-12.3:** Real-time canonical domain duplicate check (normalizing `www.`, trailing slashes, and UTM params) to prevent the `HN #40184021` phantom-duplicate bug.
- **FR-12.4:** On submit, triggers an async verification job (HTTP 200 reachability, title/meta extraction, safe-browsing/SSRF check) and enters the `pending_review` moderation queue.

### FR-13: Tool Verification & Claiming (`/claim/[slug]`, `/vendor`)
- **FR-13.1:** **Verification Lifecycle:** `unverified` -> `auto_checked` -> `verified` -> `stale_warning` -> `archived_dead`. Automated link-health checks run periodically; 3 consecutive 4xx/5xx/parked failures transition a tool out of active public listings with `410/301` or `archived` notice.
- **FR-13.2:** **Vendor Claiming:** Founders verify domain ownership via matching corporate domain email (`@tool-domain.com`), DNS TXT token, or meta tag verification.
- **FR-13.3:** Claimed vendors can submit profile/pricing updates as **diff proposals** (`tool_revisions`), which require moderator approval (or trusted-vendor fast-path for non-URL edits) and create an immutable audit entry.

### FR-14: Admin Dashboard (`/admin`)
- **FR-14.1:** Multi-admin workspace protected by server-side RBAC + RLS:
  - **Moderation Queue:** Side-by-side view of submitted data vs. live fetched website snapshot + AI-extracted evidence snippets; Approve, Request Changes, Merge Duplicate, or Reject with reason.
  - **Claim & Revision Queue:** Review domain verification proofs and diffed vendor edits.
  - **Link Health & Stale Queue:** Triage broken URLs, redirects, and changed pricing pages.
  - **Taxonomy & Featured Manager:** Manage categories/tags, curated collections, and strictly badged `Sponsored` slots.
  - **Audit Log Viewer:** Immutable history of all status/pricing/role mutations.

### FR-15: Automated AI Discovery & Grounded Enrichment
- **FR-15.1:** Scheduled discovery connectors ingest candidate tools from approved sources (RSS/changelogs, GitHub open-source AI releases, Product Hunt/public feeds, user submissions).
- **FR-15.2:** Grounded AI extraction fetches the **official homepage & pricing page**, extracts structured candidate attributes (`summary`, `pricing_tiers`, `deployments`, `category_suggestions`), and stores **verbatim `evidence_snippets` + `source_url`**.
- **FR-15.3:** Guardrail: AI output is **never auto-published** and **never generates ratings, benchmarks, or unverified features**. All records enter `pending_review`.

### FR-16: Email Newsletters & Alerts
- **FR-16.1:** Double opt-in weekly curated digest (`New Verified Tools`, `Notable Open-Source Drops`, `Updated Pricing`).
- **FR-16.2:** Per-tool **Watchlist Alerts**: users opt into notifications when a saved tool changes pricing model, ships a major update, or goes offline.
- **FR-16.3:** Transactional emails for submission status, claim verification, and moderation decisions with one-click unsubscribe (`List-Unsubscribe` header).

### FR-17: Sponsored Placements
- **FR-17.1:** Time-bounded campaigns (`start_at`, `end_at`, `placement_slot`: `home_spotlight`, `category_top`, `newsletter_sponsor`) with strict slot caps (max 2 visible sponsored units per viewport).
- **FR-17.2:** Mandatory `Sponsored` badge + `rel="sponsored nofollow noopener"` on outbound links. Zero influence on organic search relevance, trending rank, or verification checkmarks.

### FR-18: Analytics & Reporting
- **FR-18.1:** Privacy-respecting server-side event capture (outbound clicks, profile views, search queries, zero-result searches, filter usage, saves, comparison pairs).
- **FR-18.2:** **Admin Reporting:** Zero-result search gaps, link-health failure rate, moderation SLA, category demand vs. supply.
- **FR-18.3:** **Vendor Analytics (for Claimed Tools):** Profile views, outbound CTR, saves, and search impressions.

---

## 4. Non-Functional Requirements (NFRs)

| Category | Requirement & Measurable Target |
|---|---|
| **Performance** | Search modal `Cmd+K` p95 `< 150ms`; SSR/ISR directory page TTFB `< 300ms` (cached); Core Web Vitals `LCP < 2.5s`, `INP < 200ms`, `CLS < 0.05`. |
| **SEO & Crawlability** | Semantic SSR HTML for all `/tools`, `/categories`, `/tools/[slug]`, `/alternatives/[slug]`, `/compare/[a]-vs-[b]`; Schema.org JSON-LD (`SoftwareApplication`, `BreadcrumbList`, `ItemList`); dynamic XML sitemaps; strict `noindex, follow` on multi-facet query permutations and private collections. |
| **Security** | Zero API keys/service credentials in `NEXT_PUBLIC_*` or client bundles; strict Supabase RLS on every table; SSRF IP-blocklist on crawler/ingestion fetchers; Zod validation on all inputs; CSP + rate limiting via Redis. |
| **Accessibility** | WCAG 2.1 AA compliance; full keyboard navigation in `Cmd+K` search, filter drawers, and comparison trays; `>= 4.5:1` contrast; automated `@axe-core/playwright` zero critical/serious violations. |
| **Reliability & Data Integrity** | Idempotent background jobs with exponential backoff + dead-letter alerting; automated daily DB backups + point-in-time recovery; zero unverified AI mutations reaching live state. |
| **Scalability & Future Readiness** | Designed for `1,000–5,000` launch listings scaling seamlessly to `50,000+` listings, multi-language locale tables (`i18n`), multi-admin concurrency locks, and versioned `/api/v1/*` JSON contracts for future mobile apps. |
