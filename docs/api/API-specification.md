# API Specification (`/api/v1`)

**Document Owner:** Product Architect & Full-Stack Engineering Lead  
**Date:** 2026-11-27  
**Status:** Under Review (Phase 2 Gate)

---

## 1. API Design Conventions

- **Base Path:** `/api/v1` (versioned for web BFF + future iOS/Android clients).
- **Content Type:** `application/json; charset=utf-8`.
- **Validation:** Strict Zod schema validation on all query params, path params, and JSON bodies. Unknown fields rejected on mutations.
- **Authentication:**
  - Web: `HttpOnly`, `Secure`, `SameSite=Lax` Supabase SSR session cookie.
  - Future Mobile / External API Consumers: `Authorization: Bearer <supabase_jwt>`.
- **Standard Response Envelope:**
  ```json
  {
    "data": {},
    "meta": { "requestId": "req_01J...", "cursor": null, "total": 120 }
  }
  ```
- **Standard Error Envelope:**
  ```json
  {
    "error": {
      "code": "VALIDATION_ERROR",
      "message": "Invalid pricing_model value",
      "details": [{ "field": "pricing_model", "issue": "Expected enum value" }],
      "requestId": "req_01J..."
    }
  }
  ```
- **Standard Error Codes:** `400 VALIDATION_ERROR`, `401 UNAUTHORIZED`, `403 FORBIDDEN`, `404 NOT_FOUND`, `409 DUPLICATE_DOMAIN`, `409 VERSION_CONFLICT`, `429 RATE_LIMITED`, `500 INTERNAL_ERROR`.

---

## 2. Public Discovery & Catalog Endpoints

### `GET /api/v1/search`
Instant hybrid search + multi-facet filtering (proxied to Typesense + cached in Redis).
- **Rate Limit:** `120 req/min` per IP.
- **Query Params:**
  - `q` (`string`, max 200 chars, optional)
  - `category` (`string` slug, optional)
  - `pricing` (`comma-separated pricing_model_type[]`, optional)
  - `deployments` (`comma-separated deployment_type[]`, optional)
  - `openSource` (`boolean`, optional)
  - `hasApi` (`boolean`, optional)
  - `mcpCompatible` (`boolean`, optional)
  - `noTraining` (`boolean`, optional)
  - `verifiedOnly` (`boolean`, default `false`)
  - `sort` (`relevance | trending | newest | most_saved | most_upvoted`, default `relevance`)
  - `page` (`integer`, 1..100, default `1`), `limit` (`integer`, 1..48, default `24`)
- **Response (`200 OK`):** `{ data: { items: ToolSummary[], facets: FacetCounts, grouped?: { categories, comparisons } }, meta: { total, page, limit, queryTimeMs } }`.

### `GET /api/v1/tools`
Canonical directory listing & feed endpoint (`launches` / `trending` / `all`).
- **Query Params:** `view` (`directory | launches | trending`), `window` (`7d | 30d | all`), `cursor` (opaque cursor string for mobile/infinite scroll), `limit` (`1..48`).
- **Caching:** `Cache-Control: public, s-maxage=60, stale-while-revalidate=300`.

### `GET /api/v1/tools/{slug}`
Returns full provenance-backed tool profile (`pricing_tiers`, `categories`, `tags`, `media`, `last_verified_at`, `alternatives` preview). Returns `404` if not `published` (unless requester is owner or staff).

### `GET /api/v1/categories` & `GET /api/v1/categories/{slug}`
Returns hierarchical 2-tier taxonomy with live published tool counts (cached in Redis `300s`).

### `GET /api/v1/compare`
- **Query Params:** `tools` (`comma-separated 2..4 tool slugs`, required).
- **Response (`200 OK`):** Normalized comparison matrix across pricing floor, free-tier rules, deployments, API/open-source/MCP/no-training flags, and limitations. Missing fields return `null` (rendered as `Not Verified`).

### `GET /api/v1/tools/{slug}/alternatives`
- **Query Params:** `pricing` (`free_only | open_source | all`), `limit` (`1..24`).
- **Response (`200 OK`):** Ranked verified alternatives sharing primary/secondary categories and tags.

### `GET /out/{slug}` (Non-JSON Redirect Route)
- Logs an asynchronous `outbound_click` event (plus `sponsored_click` if `?placementId=` valid), validates destination URL starts with `https?://`, and issues `302 Found` with `X-Robots-Tag: noindex, nofollow`.

---

## 3. User Accounts, Bookmarks, Collections & Alerts (Authenticated)

| Method & Path | Auth | Validation / Body | Behavior & Status |
|---|---|---|---|
| `GET /api/v1/me` | User | — | Returns current profile, role, counts (`200`). |
| `POST /api/v1/tools/{id}/bookmark` | User | — | Idempotent toggle/add bookmark (`200`). Rate limit: `60/min`. |
| `DELETE /api/v1/tools/{id}/bookmark` | User | — | Removes bookmark (`200`). |
| `POST /api/v1/tools/{id}/upvote` | User | — | Idempotent upvote (`200`). Rate limit: `30/min`. |
| `DELETE /api/v1/tools/{id}/upvote` | User | — | Removes upvote (`200`). |
| `GET /api/v1/collections` | User | — | Lists user's collections (`200`). |
| `POST /api/v1/collections` | User | `{ title, description?, is_public? }` | Creates collection with unique slug (`201`). |
| `PATCH /api/v1/collections/{id}` | Owner | `{ title?, description?, is_public? }` | Updates collection (`200` / `403`). |
| `POST /api/v1/collections/{id}/items` | Owner | `{ tool_id, note? }` | Adds tool to collection (`201`). |
| `DELETE /api/v1/collections/{id}/items/{toolId}` | Owner | — | Removes tool (`200`). |
| `PUT /api/v1/tools/{id}/watchlist` | User | `{ notify_pricing, notify_status }` | Subscribes/updates tool change alerts (`200`). |

---

## 4. Submissions, Claiming & Vendor Portal

### `POST /api/v1/submissions`
- **Auth:** Authenticated user (`401` if anonymous) + Turnstile/anti-abuse check + Redis rate limit (`5/hour` per user).
- **Body:** `{ tool_name, website_url, pricing_url?, pricing_model, primary_category_id, deployments[], description, submitter_email }`.
- **Validation:**
  - Strict `https://` URL check + SSRF domain pre-check (rejects localhost/private IPs).
  - Normalizes `canonical_domain`; if an active/pending tool exists on that domain, returns `409 DUPLICATE_DOMAIN` with `{ existingToolSlug, status }` so submitters aren't hit by blind errors (`HN #40184021` fix).
- **Success (`202 Accepted`):** Inserts `tool_submissions`, emits `tool/submitted` to Inngest, returns `{ submissionId, status: "pending_fetch" }`.

### `POST /api/v1/tools/{slug}/claims`
- **Auth:** Authenticated user.
- **Body:** `{ verification_method: "domain_email" | "dns_txt" | "meta_tag", work_email? }`.
- **Response (`201 Created`):** Issues deterministic verification token (e.g., `aitools-verify=<random>`).

### `POST /api/v1/claims/{id}/verify`
- **Auth:** Claim owner.
- **Behavior:** Executes server-side DNS TXT / HTML meta tag / email token verification. On success, moves claim to `pending_review` (or auto-approves domain-verified owner with audit log) (`200`).

### `POST /api/v1/vendor/tools/{id}/revisions`
- **Auth:** Claimed vendor owner (`tools.claimed_by_user_id === user.id`).
- **Body:** `{ proposed_payload: { tagline?, summary?, pricing_url?, pricing_model?, pricing_tiers?, deployments? }, note? }`.
- **Response (`201 Created`):** Enters `tool_revisions` (`pending`) for diff-based moderator review.

### `GET /api/v1/vendor/tools/{id}/analytics`
- **Auth:** Claimed vendor owner.
- **Query Params:** `range` (`7d | 30d | 90d`).
- **Response (`200 OK`):** Daily views, outbound clicks, CTR, and saves from `tool_daily_metrics`.

---

## 5. Newsletter & Sponsored Placements

- `POST /api/v1/newsletter/subscribe` — `{ email }` -> Rate limited (`5/min/IP`), creates `pending_confirm` record, sends double opt-in email (`202`).
- `GET /api/v1/newsletter/confirm?token=...` — Activates subscription (`200`).
- `GET /api/v1/newsletter/unsubscribe?token=...` — One-click unsubscribe (`200`).
- `GET /api/v1/sponsored?slot=home_spotlight&categoryId=...` — Returns active placements (`<= 2` max), enforcing `is_active = true` and `NOW() BETWEEN start_at AND end_at`.

---

## 6. Admin & Moderation Endpoints (RBAC: `moderator | admin | super_admin`)

| Method & Path | Min Role | Purpose & Concurrency Rules |
|---|---|---|
| `GET /api/v1/admin/queues` | `moderator` | Lists counts & paginated items for submissions, revisions, claims, and stale links. |
| `POST /api/v1/admin/submissions/{id}/decide` | `moderator` | `{ decision: "approve" \| "reject" \| "merge", target_tool_id?, reason? }`. Creates/updates `tools`, logs `audit_logs`, enqueues `search_sync_outbox`. |
| `POST /api/v1/admin/revisions/{id}/decide` | `moderator` | `{ decision: "approve" \| "reject", expected_tool_version, notes? }`. Enforces optimistic lock (`409 VERSION_CONFLICT` if stale), updates `tools`, invalidates cache + syncs Typesense. |
| `POST /api/v1/admin/tools/{id}/verify` | `moderator` | Marks tool `verified` with `last_verified_at = NOW()` + audit entry. |
| `POST /api/v1/admin/tools/{id}/archive` | `moderator` | Moves dead/defunct tool to `archived_dead`, deletes from Typesense, triggers ISR purge. |
| `POST /api/v1/admin/sponsored` | `admin` | Creates/updates time-bounded `sponsored_placements` + audit log. |
| `GET /api/v1/admin/analytics/overview` | `admin` | Zero-result search terms, moderation SLA, link-health failure rate, top categories. |
| `POST /api/v1/admin/jobs/trigger` | `admin` | Triggers safe manual re-index or link-health sweep via Inngest. |
| `GET /api/v1/admin/audit-logs` | `admin` | Paginated immutable audit history filterable by `entity_type`, `actor_id`, date range. |

---

## 7. Internal Webhooks & Scheduled Triggers

- `POST /api/inngest` — Signed Inngest SDK endpoint (verified via `INNGEST_SIGNING_KEY`, never exposed publicly without signature verification).
- `POST /api/v1/webhooks/resend` — Verifies Svix/Resend signature header; marks `bounced` or `unsubscribed` emails automatically.
