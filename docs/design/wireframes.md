# Wireframes & Page Specifications (All 20 Required Views)

**Workstream:** UI/UX Design Lead (7+ Years Expertise Benchmark)  
**Date:** 2026-11-27  
**Status:** Under Review (Phase 3 Gate)

> **Data Integrity Note:** All labels, counts, and sample entries shown in wireframes are structural layout placeholders only—not production listings or fabricated product data.

---

## 1. Homepage (`/`) — Desktop (`1280px`) & Mobile (`390px`)

```text
+----------------------------------------------------------------------------------+
| [VeriStack]   Explore  Categories v  Launches  Compare  Editorial  | ⌘K  Submit  [Theme] [Sign In] |
+----------------------------------------------------------------------------------+
|                         Find Verified AI Tools — Zero Hype.                      |
|      Every listing checked against official vendor sources & real pricing.       |
|                                                                                  |
|   [ Mode: (• Keyword) ( Natural Language ) ]                                     |
|   +--------------------------------------------------------------------------+   |
|   | 🔍  Search tools or describe a task (e.g. "local coding assistant")...  |   |
|   +--------------------------------------------------------------------------+   |
|   Quick filters: [Free Forever] [Free (No Card)] [Open Source] [Has API] [MCP]   |
+----------------------------------------------------------------------------------+
|  POPULAR CATEGORIES (12-Hub Strip)                                               |
|  [Coding & MCP] [Writing] [Image & Design] [Video] [Audio] [Agents] [Research] ->|
+----------------------------------------------------------------------------------+
|  EDITOR'S PICKS (Verified Selection)                 [View all ->]               |
|  [Card: Placeholder A]      [Card: Placeholder B]      [Card: Placeholder C]     |
+----------------------------------------------------------------------------------+
|  TRENDING THIS WEEK  [7d | 30d]       |  SPONSORED SPOTLIGHT (Max 1, Badged)     |
|  [Card]  [Card]  [Card]               |  [Sponsored: Clearly Labeled Unit]       |
+---------------------------------------+------------------------------------------+
|  NEWLY LAUNCHED & VERIFIED (Today / This Week)       [All launches ->]           |
|  [Card]  [Card]  [Card]                                                          |
+----------------------------------------------------------------------------------+
|  FEATURED COLLECTIONS (Workflow Stacks)              [Browse collections ->]     |
|  [Stack 1: Local Dev Stack]   [Stack 2: Audio Pipeline]   [Stack 3: Research]    |
+----------------------------------------------------------------------------------+
|  RECENTLY UPDATED & RE-VERIFIED TOOLS (Provenance Freshness Feed)                |
|  [Tool Row: Pricing Updated · Verified Date]  [Tool Row: New Version · Date]     |
+----------------------------------------------------------------------------------+
|  WEEKLY VERIFIED DIGEST (Newsletter Subscription)                                |
|  "Get newly verified AI tools & pricing changes every Tuesday. Zero spam."       |
|  [ you@company.com ]  [ Subscribe Free ]                                         |
+----------------------------------------------------------------------------------+
|  FOOTER: [Brand & Provenance Pledge] | [Discover] | [For Makers] | [Resources]   |
+----------------------------------------------------------------------------------+
```

- **Mobile (`390px`):** Hero stacks vertically; search mode pills wrap neatly; category strip scrolls horizontally (`scroll-snap`); all tool grids stack to `1 column`; `Compare` tray pins cleanly at bottom if tools are selected.

---

## 2. Explore All Tools (`/tools`) & 9. Advanced Filters
- **Desktop:** `280px` sticky left Filter Sidebar (`Pricing Tier`, `Deployment`, `Open Source & API`, `Privacy / No Training`, `Verification Status`) + Right main workspace (`Active Filter Chips`, `Total Count`, `Sort: Trending | Newest | Most Saved | Most Upvoted`, `3-col` `ToolCard` grid, Pagination).
- **Tablet / Mobile:** Sidebar collapses into `[Filters (3)]` button opening a slide-over drawer with sticky `[Clear All]` + `[Show N Tools]`.

---

## 3. Category Listing (`/categories`, `/categories/[slug]`) & 4. Subcategory Listing (`/categories/[parent]/[sub]`)
- **Directory Index (`/categories`):** Clean 3-column grid of the 12 Parent Categories, each showing icon, description, verified tool count, and top 4 subcategory links.
- **Category / Subcategory Page:** Breadcrumb (`Home > Categories > Coding & DevTools > MCP Servers`), `<h1>`, editorial buyer guidance paragraph, clickable subcategory pill bar, optional single `Sponsored` top slot (strictly badged), and full faceted `ToolCard` grid.

---

## 5. Individual AI Tool Profile (`/tools/[slug]`)
```text
+----------------------------------------------------------------------------------+
| Home > Category > [Tool Name]                                                    |
+-------------------------------------------------+--------------------------------+
| [48x48 Logo] Tool Name  [Verified ✓ 2026-11-27] |  PRICING & ACCESS              |
| Tagline (verified 1-line summary)               |  [Pricing Badge]               |
| [Bookmark (Count)]  [Upvote]  [+ Compare]       |  From $X /mo (if verified)     |
|                                                 |  [ Visit Official Website ↗ ]  |
| OVERVIEW & USE CASES                            |  Source Pricing Page ↗         |
| Verified description + primary workflows        |                                |
|                                                 |  TECHNICAL & PRIVACY SPECS     |
| STRUCTURED PRICING TIERS (with Source URL)      |  • Deployments: Web, API, CLI  |
| [Free Tier Card] [Pro Tier Card] [Enterprise]   |  • Open Source: Yes/No/License |
|                                                 |  • MCP Server: Yes/No          |
| MEDIA GALLERY (Validated Screenshots / Video)   |  • No-Training Claim: Verified |
|                                                 |                                |
| DOCUMENTED LIMITATIONS & CHANGELOG              |  [Claim Tool] [Suggest Edit]   |
| ALTERNATIVES (4-6 Verified Cards)               |  [Watchlist: Notify Updates]   |
+-------------------------------------------------+--------------------------------+
```

---

## 6. New AI Launches (`/launches`) & 7. Trending Tools (`/trending`)
- **`/launches`:** Chronological groups (`Today`, `This Week`, `This Month`) with quick `Free / Open Source Only` toggle and category filter; each row shows `Verified Date`.
- **`/trending`:** Time-window selector (`7 Days`, `30 Days`, `All Time`) ranking organic momentum (weighted saves, clicks, anti-brigading upvotes) with zero sponsored interference.

---

## 8. Search Results (`/search?q=...`) & `Cmd/Ctrl+K` Overlay
- **`Cmd+K` Modal:** Focused search input + `[Keyword | Natural Language]` toggle -> grouped results (`Matching Tools`, `Categories`, `Comparisons`, `Recent Searches`) navigable via keyboard arrows.
- **`/search?q=...`:** Full-page result workspace reusing `/tools` filter sidebar + `noindex, follow` meta tag.

---

## 10. Tool Comparison (`/compare` & `/compare/[a]-vs-[b]`)
- **Tool Selector Header:** 2 to 4 slots (`+ Add tool to compare`) with search picker.
- **Sticky Comparison Matrix:** Rows for `Verification & Last Checked`, `Pricing Model`, `Free Tier Limits`, `Starting Paid Price`, `Deployments`, `API / SDK`, `Open Source / License`, `MCP Support`, `No-Training Claim`, `Documented Limitations`, `Direct CTA`. Missing fields render `Not Verified`.
- **Mobile (`390px`):** Frozen left attribute column (`130px`) + horizontal swipeable tool columns (`175px` each) or 2-tool tab toggle.

---

## 11. Alternatives (`/alternatives/[slug]`)
- Hero summary of target tool (`"Verified Alternatives to [Tool]"`) + quick tabs (`All`, `Free Forever / No Card`, `Open Source`, `Self-Hosted`) + ranked `ToolCard` grid + quick `"Compare against [Tool]"` button on every card.

---

## 12. Collections (`/collections`, `/collections/[slug]`)
- Index of curated workflow stacks (`"Private Local Coding Stack"`, `"Zero-Cost Creator Kit"`) with tool preview avatars, item count, and owner/editorial badge. Detail page renders ordered stack items + optional curator notes + `"Copy to my collections"`.

---

## 13. User Dashboard (`/dashboard`) & 14. Saved Tools (`/dashboard/saved`)
- Left vertical dashboard nav (`Overview`, `Saved Tools`, `My Collections`, `Watchlist Alerts`, `My Submissions`, `Claimed Tools` [if vendor], `Settings`).
- `/dashboard/saved`: Filterable grid of bookmarked tools with quick `"Move to Collection"` and `"Price/Status Alert On/Off"` toggles.

---

## 15. Submit Tool (`/submit`) & 16. Tool Claim & Verification (`/claim/[slug]`)
- **`/submit`:** Clean single-column multi-section form (`Tool URL` first -> live canonical domain duplicate check to prevent duplicate errors; `Pricing Model` + `Pricing Source URL`; `Category` & `Deployments`; `Description`). Shows clear post-submit timeline (`Auto-fetch -> Human Review -> Published`).
- **`/claim/[slug]`:** Stepper UI: `1. Select Method (Domain Email / DNS TXT / HTML Meta Tag)` -> `2. Copy Token` -> `3. Run Live Verification` -> `4. Access Vendor Analytics & Diff Proposals`.

---

## 17. Admin Dashboard (`/admin`)
- KPI Strip (`Pending Submissions`, `Pending Revisions`, `Claim Requests`, `Stale/Dead Link Alerts`).
- **Moderation Split-Pane Queue:** Left side shows submitted/AI-extracted fields + verbatim `evidence_snippets` + `source_url`; right side shows live fetched metadata/HTTP status; bottom sticky bar: `[Approve & Publish] [Request Changes] [Merge Duplicate] [Reject]`.
- Sub-tabs: `Submissions`, `Revisions`, `Claims`, `Link Health`, `Sponsored Slots`, `Audit Logs`.

---

## 18. Login & Registration (`/login`, `/register`)
- Centered `420px` clean card: Google OAuth, GitHub OAuth, Magic Link / Email + Password, explicit explanation of what login unlocks (`Save stacks, submit tools, track price alerts — browsing remains 100% open`).

---

## 19. Pricing (`/pricing`)
- Two transparent audiences:
  1. **For Directory Users & Makers:** `100% Free` browsing, searching, comparing, and merit-based tool submissions (no pay-to-list or backlink requirements).
  2. **For Sponsors (Optional Visibility):** Fixed-slot `Home Spotlight`, `Category Top`, and `Weekly Digest Sponsor` cards with explicit editorial-independence rules (`Sponsored badge`, `rel="sponsored"`, zero organic ranking impact).

---

## 20. Blog & Editorial (`/editorial`, `/editorial/[slug]`)
- Clean magazine index (`Workflow Guides`, `Category Benchmarks`, `Data Integrity Reports`) with reading time, author, last-updated date, table of contents, and embedded verified `ToolCard` callouts.
