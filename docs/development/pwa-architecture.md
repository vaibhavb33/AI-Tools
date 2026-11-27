# Progressive Web App (PWA) Architecture Specification

**Workstream:** Frontend & PWA Engineering Lead  
**Date:** 2026-11-27  
**Status:** Pre-Implementation Spec — Live build, icon generation, and browser install testing blocked on `Node.js` toolchain (`P2-5`) and Phase 4/5 app scaffolding

---

## 1. Web App Manifest (`app/manifest.ts` → `/manifest.webmanifest`)

Configured dynamically via Next.js Metadata Route (`MetadataRoute.Manifest`) once brand name/domain (`ADR-0001`) are locked:

```json
{
  "name": "VeriStack — Verified AI Tools Directory",
  "short_name": "VeriStack",
  "description": "Discover, filter, and compare verified AI tools with transparent pricing and deployment specs.",
  "start_url": "/?source=pwa",
  "scope": "/",
  "display": "standalone",
  "orientation": "portrait-primary",
  "background_color": "#F8FAFC",
  "theme_color": "#2563EB",
  "categories": ["productivity", "utilities", "developer"],
  "icons": [
    { "src": "/icons/icon-192.png", "sizes": "192x192", "type": "image/png", "purpose": "any" },
    { "src": "/icons/icon-512.png", "sizes": "512x512", "type": "image/png", "purpose": "any" },
    { "src": "/icons/icon-maskable-512.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable" }
  ],
  "shortcuts": [
    { "name": "Explore Tools", "url": "/tools", "icons": [{ "src": "/icons/shortcut-explore-96.png", "sizes": "96x96" }] },
    { "name": "New Launches", "url": "/launches", "icons": [{ "src": "/icons/shortcut-launches-96.png", "sizes": "96x96" }] }
  ]
}
```

### Required Icons & Apple/Splash Assets
- **Standard & Maskable Icons:** `192x192`, `512x512`, `maskable-512x512` (with >= 10% safe-zone padding), plus `96x96` shortcut icons.
- **Safari / iOS Support:** `apple-touch-icon` (`180x180` PNG, opaque background), `apple-mobile-web-app-capable: yes`, `apple-mobile-web-app-status-bar-style: default`, and `apple-touch-startup-image` media-queried splash screens where supported.
- **Asset Generation Plan:** Generate deterministically from master vector SVG via `sharp` during Phase 4/8 build setup (blocked until `Node.js` is installed).

---

## 2. Service Worker Caching & Privacy Boundaries (`public/sw.js` via Serwist / Workbox)

### 2.1 Strict Cache-Exclusion Rules (Security & Privacy)
The Service Worker **MUST NEVER** cache:
- Authenticated or sensitive routes: `/dashboard/*`, `/admin/*`, `/claim/*`, `/login`, `/register`
- Authenticated/mutating APIs: `/api/v1/me`, `/api/v1/vendor/*`, `/api/v1/admin/*`, `/api/v1/collections/*`, `/api/v1/submissions`, `/api/v1/newsletter/*`
- Any request carrying `Authorization` headers, Supabase auth session tokens, or `Cache-Control: private` / `no-store`
- Outbound tracking redirects: `/out/*`

### 2.2 Caching Matrix for Public Routes & Assets

| Resource Type | Strategy | Cache Name & Limits | Offline Behavior |
|---|---|---|---|
| **Static Build Assets** (`/_next/static/*`, fonts, CSS, icons) | **Cache First** (immutable hashed) | `static-v1`, max 150 entries | Served instantly offline |
| **Verified Tool Logos & Media** (Supabase Storage public CDN) | **Stale-While-Revalidate** | `media-v1`, max 200 entries, 7d TTL | Cached logos remain visible offline |
| **Previously Viewed Public Pages** (`/`, `/tools`, `/tools/[slug]`, `/categories/[slug]`, `/launches`, `/trending`, `/compare/[a]-vs-[b]`, `/alternatives/[slug]`) | **Network First** (3s timeout -> cache fallback -> `/offline` shell) | `pages-v1`, max 60 entries, 24h TTL | Previously visited tool profiles & category lists remain readable offline |
| **Live Search (`/api/v1/search`)** | **Network Only** | None | Returns clean offline indicator (`"Live search requires an internet connection"`) |

### 2.3 Safe Service Worker Updates & Cache Invalidation
- **No Silent Force-Reload:** New SW installs in `waiting` state (`skipWaiting` is **not** called automatically on install to prevent mismatched Next.js chunk hashes mid-session).
- **User-Controlled Update Toast:** When a new SW enters `waiting`, display a non-intrusive toast: `"A new version is available — [Refresh]"` which sends `{ type: 'SKIP_WAITING' }` and reloads cleanly on `controllerchange`.
- **Cache Versioning:** Bump precache manifest hashes automatically per build (`@serwist/next`), and purge legacy `pages-*` / `static-*` caches on `activate`.

---

## 3. Non-Intrusive Installation & Offline UX

### 3.1 Install Prompt Governance (`beforeinstallprompt`)
1. Intercept `beforeinstallprompt` and stash the event without auto-showing immediately on landing.
2. Surface a subtle banner/pill only after meaningful engagement (e.g., `>= 2` page views or `1` saved/compared tool) — **never** on `/submit`, `/login`, or `/admin`.
3. **Cooldown on Dismissal:** If the user dismisses the prompt, persist timestamp in `localStorage` (`pwa_install_dismissed_at`) and suppress for **30 days** (`>= 14–30 days`). Hide permanently once `appinstalled` or `display-mode: standalone` is detected.
4. **Safari / Unsupported Browsers Fallback:** Provide a small `"Install App"` menu item in the footer/user menu opening a clean instructional modal (*"In Safari, tap Share → Add to Home Screen"*).

### 3.2 Offline & Reconnection UX
- Persistent top/bottom subtle status bar when `navigator.onLine === false`:
  - `"You are offline — showing previously viewed pages. Live search and external tool links require a connection."`
- Disable or clearly annotate `Visit Official Site ↗` and `Live Search` controls when offline.
- When `online` event fires, display brief `"Back online"` confirmation and allow retry of failed search/data fetches.
