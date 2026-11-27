# Reusable Component Library Specification

**Workstream:** UI/UX Design Lead (7+ Years Expertise Benchmark)  
**Date:** 2026-11-27  
**Status:** Under Review (Phase 3 Gate)

Every UI component is modular, theme-aware via CSS design tokens, and maps directly to the `/api/v1` data contracts.

---

## 1. Layout & Navigation Components

| Component | Props / Inputs | Key States & Behavior | Accessibility |
|---|---|---|---|
| `SiteHeader` | `user?`, `activeRoute`, `onOpenSearch`, `theme` | Sticky `64px`; desktop 5-link nav + `Cmd+K` button; `<1024px` collapses nav to drawer while **keeping Search icon visible**. | `<nav aria-label="Main">`, skip link, `aria-expanded` on menu |
| `MobileNavDrawer` | `isOpen`, `onClose`, `categories[]` | Slide-over sheet with expandable categories accordion, auth actions, theme switch. | Focus trap, `Escape` closes, restores focus |
| `SiteFooter` | `categories[]` | 4-column link grid + provenance pledge + legal/disclosure links. | `<footer>` landmark |

---

## 2. Search & Filtering Components

| Component | Props / Inputs | Key States & Behavior | Accessibility |
|---|---|---|---|
| `HeroSearchBar` | `mode ('keyword' \| 'nl')`, `query`, `onSubmit` | Large hero search with mode switch (`Keyword` vs `Describe a task`) and quick-intent chips. | `<search>` role, visible label/placeholder |
| `SearchCommandModal` | `isOpen`, `onClose` | `Cmd/Ctrl+K` overlay; debounced (`180ms`) instant grouped results (`Tools`, `Categories`, `Comparisons`). | `role="dialog"`, `aria-modal="true"`, `aria-activedescendant` |
| `FilterSidebar` / `FilterDrawer` | `facets`, `activeFilters`, `onChange`, `onReset` | Multi-select checkboxes/pills (`Pricing`, `Deployments`, `Open Source`, `API`, `MCP`, `No Training`, `Verified`). Updates URL via `replaceState`. | `<fieldset>`/`<legend>`, live count announcement |
| `ActiveFilterChips` | `filters[]`, `onRemove`, `onClearAll` | Dismissible pills above results grid + `Clear all`. | Each chip has `aria-label="Remove filter X"` |

---

## 3. Directory & Tool Profile Components

| Component | Props / Inputs | Key States & Behavior | Accessibility |
|---|---|---|---|
| `ToolCard` | `tool: ToolSummary`, `isSaved`, `isComparing`, `onToggleSave`, `onToggleCompare` | Fixed-structure card displaying **all 8 required fields**: Logo (`40x40`), Name, Verified indicator, Category, 2-line Description, Pricing badge, Save toggle + count, Compare toggle. | Card title links to `/tools/[slug]`; separate buttons for Save & Compare (`aria-pressed`) |
| `SponsoredCard` | `placement`, `tool` | Visually distinct subtle tint + mandatory `Sponsored` pill; `rel="sponsored nofollow noopener"`. | Clear screen-reader `Sponsored` label |
| `VerificationBadge` | `status`, `lastVerifiedAt` | Verified shield/check icon + hover/focus popover showing exact `last_verified_at` date and source check note. | `aria-label` includes verification date |
| `PricingBadge` | `pricingModel`, `requiresCardForFree` | Color-coded semantic pill (`Free Forever`, `Free (No Card)`, `Freemium`, `Trial`, `Paid`, `Open Source`). | Non-color text label always present |
| `PricingTierTable` | `tiers[]`, `pricingSourceUrl` | Structured tier cards (`Plan`, `Price`, `Limits`) + clickable citation link to vendor pricing page. | Semantic headings & lists |
| `CompareTray` | `selectedTools[]`, `onRemove`, `onClear` | Sticky bottom bar appearing when `1..4` tools selected; links to `/compare?tools=...`. | `aria-live="polite"` selection updates |
| `CompareMatrix` | `tools[]` (2..4) | Responsive comparison table; missing values display `Not Verified`. Frozen attribute column on mobile. | `<th scope="col">` and `<th scope="row">` |

---

## 4. Form, Dashboard & System State Components

| Component | Props / Inputs | Key States & Behavior |
|---|---|---|
| `SubmissionForm` | `categories[]` | Real-time domain duplicate check, inline Zod field validation, loading spinner, actionable duplicate redirect link. |
| `ModerationDiffCard` | `submission / revision`, `liveSnapshot` | Side-by-side comparison of proposed changes vs. live site text & verbatim `evidence_snippets` + `Approve/Reject` bar. |
| `NewsletterSubscribeBox` | `variant ('inline' \| 'banner')` | Email input + double-opt-in confirmation state (`"Check your inbox"`). |
| `ToolCardSkeleton` | `count` | Exact-height shimmer placeholder preventing `CLS`. |
| `EmptyState` | `title`, `description`, `primaryAction`, `secondaryAction` | Illustrated/icon zero-state for empty search, empty saved list, or unverified section. |
| `ErrorBanner` | `code`, `message`, `onRetry` | Recoverable inline alert (`role="alert"`) with retry button. |
