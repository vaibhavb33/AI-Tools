# Internal Linking & Crawl Depth Architecture

**Workstream:** Technical SEO Lead (7+ Years Expertise Benchmark)  
**Date:** 2026-11-27  
**Status:** Phase 7 SEO Blueprint

---

## 1. Hub-and-Spoke Graph (Max 3 Clicks to Any Tool)

```mermaid
flowchart LR
    Home["/ Homepage"] --> CatHub["/categories (12 Parents)"]
    Home --> FreeHub["/tools/free & /tools/open-source"]
    Home --> Launches["/launches & /trending"]
    Home --> Editorial["/editorial (Guides)"]

    CatHub --> Cat["/categories/[parent]"]
    Cat --> Sub["/categories/[parent]/[sub]"]
    Sub --> Tool["/tools/[slug]"]
    Cat --> Tool
    Launches --> Tool

    Tool --> Alts["/alternatives/[slug]"]
    Tool --> Comp["/compare/[a]-vs-[b]"]
    Editorial --> Tool
    Editorial --> Comp
```

---

## 2. Automated Internal Linking Rules

1. **Homepage (`/`):** Links directly to all 12 parent categories, `/tools/free`, `/tools/open-source`, `/launches`, `/trending`, top curated `/collections/*`, and featured `/editorial/*` guides.
2. **Category & Subcategory Hubs:** Link upward via breadcrumbs, laterally to sibling subcategories, and downward to paginated `/tools/[slug]` profiles using descriptive `<a href>` anchor text (tool name—never `"Click here"` or `"View"` alone as the primary indexable anchor).
3. **Tool Profile Pages (`/tools/[slug]`):**
   - Breadcrumb links to Primary Category -> Subcategory.
   - Technical badges link to canonical hubs (`/tools/open-source` when `is_open_source = true`, `/tools/free` when free forever/no-card).
   - `Alternatives` block links to `/alternatives/[slug]` + top `4–6` verified alternative `/tools/[alt-slug]` pages.
   - `Compare with...` block links to the top `2–3` canonical `/compare/[a]-vs-[b]` pairs (alphabetically sorted slugs).
4. **Editorial Guides (`/editorial/[slug]`):** Every guide embeds verified tool callout cards linking to `/tools/[slug]` and `/compare/[a]-vs-[b]`, passing editorial authority directly into commercial directory pages.
5. **Orphan-Page Prevention:** Nightly/weekly SEO audit job queries `tools WHERE status = 'published'` to verify every tool belongs to `>= 1` active category and appears in `/categories/[slug]`, `/tools`, and `/sitemap.xml`.
6. **Outbound Link Attributes:**
   - Standard verified official tool links (`/out/[slug]` or direct): `rel="noopener noreferrer"` (policy on `nofollow` vs editorial `dofollow` governed by moderation tier, while **never** selling `dofollow` backlinks).
   - Sponsored placements: mandatory `rel="sponsored nofollow noopener"`.
