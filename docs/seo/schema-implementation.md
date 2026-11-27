# Structured Data (JSON-LD) Specification

**Workstream:** Technical SEO Lead (7+ Years Expertise Benchmark)  
**Date:** 2026-11-27  
**Status:** Phase 7 SEO Blueprint (Pending live validation via Google Rich Results Test & Schema Markup Validator once Next.js build is deployed)

> **Strict Integrity Rule:** JSON-LD must reflect **only verified database fields**. Never emit fabricated `aggregateRating`, `reviewCount`, `price`, or `author` fields. All JSON-LD blocks must match visible on-page content.

---

## 1. Schema Mapping by Page Template

| Route Template | Emitted JSON-LD Types | Conditions / Guardrails |
|---|---|---|
| **Global / Root** (`/`) | `Organization`, `WebSite` (with `SearchAction`) | Uses confirmed brand name & canonical origin URL |
| **Category / Subcategory / Use Case** | `BreadcrumbList`, `ItemList` | `ItemList` lists visible page items only |
| **Tool Profile** (`/tools/[slug]`) | `BreadcrumbList`, `SoftwareApplication` | `offers` emitted **only** when `pricing_model` / `starting_price_usd` is verified; `aggregateRating` omitted until authentic verified reviews exist |
| **Alternatives** (`/alternatives/[slug]`) | `BreadcrumbList`, `ItemList` | Links to canonical `/tools/[alt-slug]` |
| **Editorial / Guides** (`/editorial/[slug]`) | `BreadcrumbList`, `Article` | Includes real `datePublished`, `dateModified`, and named `author` |

---

## 2. Canonical JSON-LD Templates

### 2.1 `Organization` + `WebSite` + `SearchAction` (Homepage `/`)
```json
{
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": "https://example.com/#organization",
      "name": "VeriStack",
      "url": "https://example.com",
      "logo": "https://example.com/logo.png"
    },
    {
      "@type": "WebSite",
      "@id": "https://example.com/#website",
      "url": "https://example.com",
      "name": "VeriStack AI Tools Directory",
      "publisher": { "@id": "https://example.com/#organization" },
      "potentialAction": {
        "@type": "SearchAction",
        "target": {
          "@type": "EntryPoint",
          "urlTemplate": "https://example.com/search?q={search_term_string}"
        },
        "query-input": "required name=search_term_string"
      }
    }
  ]
}
```
*(Note: Replace `https://example.com` and `VeriStack` with the approved brand/domain from `ADR-0001` before production.)*

### 2.2 `BreadcrumbList` (All Nested Pages)
```json
{
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  "itemListElement": [
    { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://example.com/" },
    { "@type": "ListItem", "position": 2, "name": "Coding & MCP", "item": "https://example.com/categories/coding-mcp" },
    { "@type": "ListItem", "position": 3, "name": "Tool Name", "item": "https://example.com/tools/tool-slug" }
  ]
}
```

### 2.3 `SoftwareApplication` (`/tools/[slug]`)
- **Conditional `offers` rule:**
  - If `pricing_model IN ('free_forever', 'free_no_card', 'open_source_byok')`: emit `"price": "0", "priceCurrency": "USD"`.
  - If `starting_price_usd !== null`: emit verified starting price + `USD`.
  - Otherwise omit `offers` rather than guessing `0` or arbitrary prices.
- **No Fake `aggregateRating`:** Do **not** include `aggregateRating` in v1.0 until real, anti-fake verified reviews meet Google's minimum count and visible on-page review requirements.

```json
{
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  "name": "Verified Tool Name",
  "applicationCategory": "DeveloperApplication",
  "operatingSystem": "Web, macOS, Linux",
  "description": "Verified concise description matching visible profile summary.",
  "url": "https://example.com/tools/tool-slug",
  "sameAs": "https://official-vendor-domain.com",
  "dateModified": "2026-11-27T00:00:00Z",
  "offers": {
    "@type": "Offer",
    "price": "0",
    "priceCurrency": "USD"
  }
}
```

### 2.4 `Article` (`/editorial/[slug]`)
```json
{
  "@context": "https://schema.org",
  "@type": "Article",
  "headline": "Article Title",
  "datePublished": "2026-11-27T00:00:00Z",
  "dateModified": "2026-11-27T00:00:00Z",
  "author": { "@type": "Person", "name": "Editorial Author Name" },
  "publisher": { "@id": "https://example.com/#organization" },
  "mainEntityOfPage": "https://example.com/editorial/article-slug"
}
```

---

## 3. Pre-Release Validation Gate

Once Phase 4/5 staging routes are live, QA & SEO Leads must test representative URLs from every template (`/`, `/categories/[slug]`, `/tools/[slug]`, `/alternatives/[slug]`, `/editorial/[slug]`) in:
1. **Google Rich Results Test** (zero critical errors on `BreadcrumbList`, `SoftwareApplication`, `Article`).
2. **Schema Markup Validator (`validator.schema.org`)** (zero syntax/type warnings).
3. Automated CI JSON-LD unit tests verifying `aggregateRating` is never emitted with `0` or synthetic values.
