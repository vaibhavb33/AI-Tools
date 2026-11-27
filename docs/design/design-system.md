# Design System Specification

**Workstream:** UI/UX Design Lead (7+ Years Expertise Benchmark)  
**Working Prototype Identity:** `VeriStack` *(Working design name pending final brand lock in `ADR-0001`)*  
**Date:** 2026-11-27  
**Status:** Under Review (Phase 3 Gate)

---

## 1. Design Principles & Aesthetic Direction

- **Signal Over Noise:** High-clarity, Swiss-inspired grid precision with generous whitespace—avoiding the ad-cluttered 3-column sidebars of Toolify/AIxploria and the login-walled density of TAAFT.
- **Trust at First Glance:** Visually separate organic `Verified` badges from `Sponsored` labels; surface exact pricing honesty (`Free Forever`, `Free (No Card)`, `Freemium`, `Open Source`) without deceptive truncation.
- **Fast & Lightweight:** System-friendly geometric sans + monospace technical accents, zero heavy WebGL/animation bloat, CSS variables for instant light/dark theme switching with zero FOUC.

---

## 2. Typography

- **Primary UI Font:** `Plus Jakarta Sans` / `Inter` (`system-ui, -apple-system, sans-serif` fallback) — crisp legibility for dense directory cards and filter controls.
- **Technical / Numeric / Code Font:** `JetBrains Mono` (`ui-monospace, monospace` fallback) — used for `Cmd/Ctrl+K` shortcuts, pricing amounts, API/MCP badges, timestamps, and tabular metrics (`font-variant-numeric: tabular-nums`).

| Token | Size / Line-Height | Weight | Tracking | Usage |
|---|---|---|---|---|
| `--text-display` | `clamp(2rem, 3.5vw, 3rem)` / `1.12` | `700` | `-0.025em` | Homepage hero H1 |
| `--text-h1` | `1.875rem` (`30px`) / `1.2` | `700` | `-0.02em` | Tool detail H1, Category H1 |
| `--text-h2` | `1.375rem` (`22px`) / `1.3` | `600` | `-0.015em` | Homepage section headings |
| `--text-h3` | `1.0625rem` (`17px`) / `1.35` | `600` | `-0.01em` | Card titles, panel headings |
| `--text-body` | `0.9375rem` (`15px`) / `1.6` | `400` | `0` | Tool summaries, editorial body |
| `--text-sm` | `0.8125rem` (`13px`) / `1.45` | `400/500` | `0` | Card descriptions, filter labels |
| `--text-xs` | `0.75rem` (`12px`) / `1.35` | `500/600` | `0.01em` | Badges, timestamps, metadata (strict 12px floor) |

---

## 3. Color System (Light Primary + Optional Dark Theme)

Every foreground/background pairing targets **WCAG 2.1 AA (`>= 4.5:1` normal text, `>= 3:1` UI/large text)**.

| Semantic Token | Light Theme | Dark Theme | Purpose |
|---|---|---|---|
| `--bg-canvas` | `#F8FAFC` | `#0B0F17` | Page background |
| `--bg-surface` | `#FFFFFF` | `#121826` | Primary cards, modals, nav bar |
| `--bg-subtle` | `#F1F5F9` | `#1A2234` | Filter pills, code/kbd chips, table headers |
| `--bg-elevated` | `#FFFFFF` | `#1E293B` | Popovers, `Cmd+K` palette, dropdowns |
| `--text-primary` | `#0F172A` | `#F1F5F9` | Headings, primary copy |
| `--text-secondary` | `#475569` | `#94A3B8` | Card descriptions, secondary labels |
| `--text-muted` | `#64748B` | `#64748B` -> `#8494A8` (dark) | Timestamps, counts (AA compliant) |
| `--border-default` | `#E2E8F0` | `#263248` | Card & input hairlines (`1px`) |
| `--border-strong` | `#CBD5E1` | `#3B4A68` | Hover states, active filter borders |
| `--accent-primary` | `#2563EB` | `#3B82F6` | Primary CTA, active tab, focus ring |
| `--accent-primary-hover` | `#1D4ED8` | `#60A5FA` | Button hover |
| `--accent-primary-soft` | `#EFF6FF` | `rgba(59,130,246,0.14)` | Active pill fill, selected compare row |
| `--status-verified-bg` | `#ECFDF5` | `rgba(16,185,129,0.14)` | Verified badge & free-forever pill |
| `--status-verified-fg` | `#047857` | `#34D399` | Verified icon/text |
| `--status-warning-bg` | `#FFFBEB` | `rgba(245,158,11,0.14)` | Stale warning / Free trial / Sponsored tint |
| `--status-warning-fg` | `#B45309` | `#FBBF24` | Warning / Sponsored badge text |
| `--status-danger-bg` | `#FEF2F2` | `rgba(239,68,68,0.14)` | Error banner, archived/dead notice |
| `--status-danger-fg` | `#B91C1C` | `#F87171` | Validation errors, destructive buttons |

---

## 4. Spacing, Layout Grid, Radius & Elevation

- **Spacing Scale (`4px` base):** `4` (`xs`), `8` (`sm`), `12` (`md`), `16` (`base`), `20` (`lg`), `24` (`xl`), `32` (`2xl`), `48` (`3xl`), `64` (`4xl`).
- **Max Container Width:** `1280px` (`max-w-7xl`) with `16px` mobile / `24px` tablet / `32px` desktop horizontal gutters.
- **Border Radius:**
  - `--radius-sm`: `6px` (kbd hints, small tags)
  - `--radius-md`: `10px` (buttons, inputs, dropdowns)
  - `--radius-lg`: `14px` (tool cards, panels)
  - `--radius-xl`: `18px` (hero search box, modals)
  - `--radius-full`: `9999px` (pricing pills, filter chips, avatars)
- **Shadows (Light Theme; Dark uses subtle `1px` inner/outer borders instead of heavy drop shadows):**
  - `--shadow-sm`: `0 1px 2px rgba(15, 23, 42, 0.05)`
  - `--shadow-md`: `0 6px 20px -4px rgba(15, 23, 42, 0.08), 0 2px 6px -1px rgba(15, 23, 42, 0.04)`
  - `--shadow-modal`: `0 24px 48px -12px rgba(15, 23, 42, 0.22)`
- **Focus Ring (Accessibility):** `2px solid var(--accent-primary)` with `2px` offset (`outline-offset: 2px`) on all keyboard-focusable controls.

---

## 5. Core Primitive Specifications

### 5.1 Buttons
- **Variants:** `Primary` (solid `--accent-primary`), `Secondary` (surface + `--border-strong`), `Ghost` (transparent, hover `--bg-subtle`), `Verified/Success` (soft green CTA), `Danger` (destructive admin action).
- **Sizes:** `sm` (`32px` desktop / `36px` touch-expanded), `md` (`40px`), `lg` (`48px` hero/form submit). Mobile primary controls enforce minimum `44x44px` hit target.

### 5.2 Tool Cards
- Strict height-aligned card (`--bg-surface`, `1px solid var(--border-default)`, `--radius-lg`, `16px–20px` padding).
- Displays exact 8 required elements: `Logo (40x40px)`, `Name`, `Verification Indicator` (shield/check + hover/aria tooltip), `Category`, `Short Description (2-line clamp)`, `Pricing Label`, `Save Option` (bookmark + tabular count), `Compare Option` (`+ Compare` toggle).

### 5.3 Form Elements
- `40px`–`44px` height inputs with explicit visible `<label>`, helper text, inline error message (`aria-invalid="true"` + `aria-describedby`), and clear placeholder contrast.
- Search inputs support both **Keyword** and **Natural-Language Task** mode toggle (`Keyword` vs. `Describe a Task`) with debounced instant feedback.

### 5.4 Navigation & Icons
- **Iconography:** Unified `1.5px`–`1.75px` stroke geometric icon set (Lucide-compatible: `Search`, `ShieldCheck`, `Bookmark`, `GitCompare`, `SlidersHorizontal`, `ExternalLink`, `Sparkles`, `Sun/Moon`, `Menu`, `X`, `CheckCircle2`, `AlertTriangle`).
- **Top Bar:** Sticky `64px` header (`backdrop-filter: blur(12px)`), max 5 primary nav links + global `Search (Cmd/Ctrl+K)` button visible across **desktop, tablet, and mobile**.

---

## 6. System States (Loading, Empty, Error)

- **Loading States:**
  - Card grid skeletons matching exact card dimensions (`aspect/height` locked to prevent `CLS`).
  - Inline button spinners (`aria-busy="true"`) on bookmark, upvote, and submission actions; optimistic UI rollback on failure.
- **Empty States:**
  - *Zero search/filter results:* Clear explanation (`"No verified tools match all 4 active filters"`), list of active filter chips to remove individually, one-click `"Reset all filters"` button, and `"Submit a missing tool"` CTA.
  - *Empty saved tools / collections:* Onboarding prompt linking directly to `/tools` and `/categories`.
- **Error States:**
  - *Inline Form / Duplicate Error:* Actionable alert banner (e.g., `409 DUPLICATE_DOMAIN` links directly to existing tool profile or claim flow instead of generic `"Error"`).
  - *Network / API Error:* Non-blocking toast or card retry banner (`"Unable to load live search results — Retry"`).
  - *404 / Archived Dead Tool:* Helpful status explanation (`"This tool is no longer active as of YYYY-MM-DD"`) plus curated verified alternatives so users and crawlers never hit a dead end.
