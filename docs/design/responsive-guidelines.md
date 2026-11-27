# Responsive & Accessibility Guidelines

**Workstream:** UI/UX Design Lead (7+ Years Expertise Benchmark)  
**Date:** 2026-11-27  
**Status:** Under Review (Phase 3 Gate)

---

## 1. Breakpoint System (Mobile-First Tailwind Scale)

| Tier | Breakpoint | Target Devices | Grid Columns (Cards) | Filter UX |
|---|---|---|---|---|
| **Mobile (Base)** | `< 768px` (verified at `390x844` & `360x800`) | Smartphones | `1 column` | Full-height Slide-over Filter Drawer (`Filters (N)`) + horizontal scrollable quick-pricing pills |
| **Tablet** | `768px – 1023px` (`md`) | iPads, small laptops | `2 columns` | Slide-over Filter Drawer + compact top sort bar |
| **Desktop** | `1024px – 1279px` (`lg`) | Laptops | `2–3 columns` (with `260px` sidebar) | Persistent Left Filter Sidebar (`260px`) + Main Grid |
| **Wide Desktop** | `>= 1280px` (`xl`) | Monitors (`1280px` max container) | `3 columns` (with `280px` sidebar) | Persistent Left Filter Sidebar (`280px`) + `3-col` Grid |

---

## 2. Critical Small-Screen (`390px`) Patterns

1. **Always-Accessible Search (Fixing Product Hunt's Mobile Omission):**
   - On `< 1024px`, top bar displays: `[Logo]   [Search Icon Button] [Theme] [Menu ☰]`. Tapping the Search icon opens the full-screen `Cmd+K` instant search overlay with auto-focused input and sticky close button (`44x44px`).
2. **Hamburger Navigation Drawer:**
   - Houses `Explore Tools`, `Categories` (expandable accordion), `New Launches`, `Trending`, `Compare`, `Collections`, `Editorial`, `Submit Tool`, `Pricing`, and `Sign In / Dashboard`.
3. **Filter Drawer Without Horizontal Overflow:**
   - Quick filter chips (`Free Forever`, `Open Source`, `API`, `Verified`) use `overflow-x: auto; scrollbar-width: none;` inside a constrained container (`max-width: 100%`) with subtle fade mask—never pushing page `scrollWidth` past viewport width.
   - Advanced filter button opens a bottom/side sheet with sticky `Apply (N results)` and `Clear all` footer.
4. **Tool Comparison Table on Mobile (`/compare`):**
   - Desktop renders a multi-column sticky-header matrix (`2–4` tools side-by-side).
   - On mobile (`< 768px`), switches to a **2-column sticky-header swipeable/selectable view** (selecting Tool A vs. Tool B tabs or horizontal scroll with **frozen Attribute label column** `position: sticky; left: 0`) so attributes remain legible without squishing columns below `140px`.
5. **Sticky Compare Tray:**
   - When `>= 1` tools are selected for comparison, a compact floating bottom bar (`56px` height, safe-area inset aware) shows selected logos (`1/4` to `4/4`) + `"Compare Now"` CTA without blocking primary card buttons.
6. **Admin Dashboard on Tablet/Mobile:**
   - Moderation tables collapse into stacked review cards with explicit `"View Source Snapshot"` and `"Approve / Reject"` action bars (`>= 44px` tap targets).

---

## 3. Accessibility & Performance Checklist (WCAG 2.1 AA)

- **Keyboard Navigation:** `Cmd/Ctrl + K` opens search; `ArrowUp/ArrowDown` moves through grouped results; `Enter` navigates; `Escape` closes modals/drawers and restores focus to trigger element.
- **Landmarks & Headings:** One `<h1>` per page, logical `<h2>`/`<h3>` hierarchy, `<header>`, `<nav aria-label="Main">`, `<main>`, `<footer>`, and a visually hidden `"Skip to main content"` link as first focusable element.
- **Live Regions:** Search result count updates (`"Showing 42 verified tools"`) announced via `aria-live="polite"`.
- **Touch Targets & Contrast:** Minimum `44x44px` interactive hit area on mobile controls; contrast `>= 4.5:1` for text and `>= 3:1` for borders/icons in both Light and Dark themes.
- **Motion Sensitivity:** All transitions (`150ms–200ms ease-out`) wrapped in `@media (prefers-reduced-motion: reduce)` fallbacks.
- **Zero Layout Shift (`CLS < 0.05`):** Explicit width/height (`40x40`) on tool logos, fixed-aspect screenshot placeholders (`16/9`), and SSR-rendered initial lists.
