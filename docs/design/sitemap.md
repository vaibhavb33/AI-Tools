# Information Architecture & Sitemap

**Workstream:** UI/UX Design Lead (7+ Years Expertise Benchmark)  
**Date:** 2026-11-27  
**Status:** Under Review (Phase 3 Gate)

---

## 1. Sitemap & Route Inventory (All 20 Required Pages/Experiences)

| # | Page / Experience | Route | Primary Audience | Indexing Policy |
|---|---|---|---|---|
| 1 | **Homepage** | `/` | All visitors | `index, follow` |
| 2 | **Explore All Tools** | `/tools` | Discovery visitors | `index, follow` (base); `noindex` on >1 facet query param |
| 3 | **Category Hub & Category Listing** | `/categories`, `/categories/[slug]` | Intent browsers & SEO | `index, follow` |
| 4 | **Subcategory Listing** | `/categories/[parent]/[sub]` | Niche task browsers & SEO | `index, follow` |
| 5 | **Individual AI Tool Profile** | `/tools/[slug]` | Evaluators & SEO | `index, follow` (410/noindex if `archived_dead` after grace period) |
| 6 | **New AI Launches** | `/launches` | Early adopters | `index, follow` |
| 7 | **Trending Tools** | `/trending` | Repeat visitors | `index, follow` |
| 8 | **Search Results & `Cmd+K` Overlay** | `/search?q=...` + Global Modal | Task & keyword searchers | `noindex, follow` (prevents internal search spam indexing) |
| 9 | **Advanced Filters** | Drawer (Mobile/Tablet) & Sidebar (`/tools`, `/categories/*`) | Power filterers | Query-param filter combos `noindex, follow` |
| 10 | **Tool Comparison** | `/compare` & `/compare/[a]-vs-[b]` | Buyers & evaluators | Canonical `/compare/[a]-vs-[b]` `index, follow`; `?tools=` `noindex` |
| 11 | **Tool Alternatives** | `/alternatives/[slug]` | Switchers & SEO | `index, follow` |
| 12 | **Collections** | `/collections` & `/collections/[slug]` | Curated workflow seekers | Editorial collections `index`; user private/public `noindex` |
| 13 | **User Dashboard** | `/dashboard` | Logged-in users & vendors | `noindex, nofollow` (Auth gated) |
| 14 | **Saved Tools** | `/dashboard/saved` | Logged-in users | `noindex, nofollow` (Auth gated) |
| 15 | **Submit Tool** | `/submit` | AI founders & contributors | `index, follow` (form submission auth-gated/verified) |
| 16 | **Tool Claim & Verification** | `/claim/[slug]` | Tool owners / founders | `noindex, nofollow` |
| 17 | **Admin Dashboard** | `/admin` (+ `/admin/queues`, `/admin/links`, `/admin/sponsored`, `/admin/audit`) | Staff (`moderator`, `admin`, `super_admin`) | `noindex, nofollow` (RBAC gated) |
| 18 | **Login & Registration** | `/login`, `/register` | Returning & new users | `noindex, nofollow` |
| 19 | **Pricing (Sponsorship & Directory Policy)** | `/pricing` | SaaS founders & advertisers | `index, follow` |
| 20 | **Blog & Editorial Pages** | `/editorial`, `/editorial/[slug]` | Organic learners & B2B buyers | `index, follow` |

---

## 2. Information Architecture Diagram

```mermaid
flowchart TD
    Home["/ Homepage (Hero Search + Curated Discovery)"]
    Home --> Explore["/tools (Explore All + Advanced Filters)"]
    Home --> Cats["/categories (12 Parent Hubs)"]
    Home --> Launches["/launches (Today / Week / Month)"]
    Home --> Trending["/trending (7d / 30d / All Time)"]
    Home --> Compare["/compare (2-4 Tool Matrix)"]
    Home --> Editorial["/editorial (Guides & Benchmarks)"]

    Cats --> CatPage["/categories/[slug]"]
    CatPage --> SubCat["/categories/[parent]/[sub]"]

    Explore --> ToolDetail["/tools/[slug] (Provenance Profile)"]
    CatPage --> ToolDetail
    Launches --> ToolDetail
    Trending --> ToolDetail

    ToolDetail --> Alts["/alternatives/[slug]"]
    ToolDetail --> ComparePair["/compare/[a]-vs-[b]"]
    ToolDetail --> Claim["/claim/[slug] (Domain Verification)"]

    Home --> SearchModal["Global Cmd+K Search / /search"]
    Home --> Collections["/collections & /collections/[slug]"]
    Home --> Submit["/submit (Free Merit Submission)"]
    Home --> Pricing["/pricing (Sponsored Slots & Editorial Policy)"]

    Auth["/login & /register"] --> Dash["/dashboard"]
    Dash --> Saved["/dashboard/saved"]
    Dash --> UserCols["/dashboard/collections"]
    Dash --> Vendor["/dashboard/vendor (Claims & Analytics)"]
    Dash --> Admin["/admin (RBAC Moderation & Audit)"]
```

---

## 3. Global Navigation Structure

### Top Header (Desktop `>=1024px`)
- **Left:** Brand Logo (`VeriStack`)
- **Center Nav (5 items max):** `Explore` (`/tools`), `Categories` (`/categories` dropdown of 12 parents), `Launches` (`/launches`), `Compare` (`/compare`), `Editorial` (`/editorial`)
- **Right Actions:** `Search ⌘K` trigger pill, `Submit Tool` (`/submit`, subtle ghost/secondary link), Theme Toggle (`Light / Dark`), `Sign In` / User Avatar Dropdown (`/dashboard`, `/dashboard/saved`, `/admin` if staff).

### Professional Footer (4 Columns + Legal Strip)
- **Column 1 (Brand & Mission):** Logo, concise provenance pledge (*"Every listing verified against official vendor sources — zero fabricated features or ratings."*), social links, RSS feed link.
- **Column 2 (Discover):** Explore All Tools, Categories, New Launches, Trending, Tool Comparisons, Collections.
- **Column 3 (For Makers):** Submit a Tool (Free), Claim Your Listing, Sponsorships & Pricing (`/pricing`), Verification Standards.
- **Column 4 (Resources & Legal):** Editorial & Guides (`/editorial`), Privacy Policy, Terms of Service, Affiliate & Sponsorship Disclosure, Takedown / Report Dead Link.
