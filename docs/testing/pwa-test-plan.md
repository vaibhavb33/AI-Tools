# PWA Verification & Test Plan

**Workstream:** QA & Automation Lead + Frontend/PWA Lead  
**Date:** 2026-11-27  
**Status:** Blocked on Phase 4/5/8 Implementation (`Node.js` & Playwright runtime required)

---

## 1. Automated & Manual Verification Matrix

| Test Area | Target Platforms / Tools | Pass Criteria | Execution Status |
|---|---|---|---|
| **Manifest Validity** | Chrome DevTools (`Application > Manifest`), Lighthouse PWA audit | Zero manifest errors; valid `name`, `short_name`, `start_url`, `display: standalone`, `192x192` + `512x512` + `maskable` icons HTTP 200 | Pending build |
| **Icon & Splash Assets** | Android Chrome, Desktop Chrome, iOS Safari | Crisp icon rendering without clipping in maskable safe-zone; `apple-touch-icon` `180x180` loads HTTP 200 | Pending icon generation |
| **Desktop Chrome Installability** | Chrome / Edge (Windows/macOS) | Install icon appears in omnibox; custom install banner triggers after engagement; launches in standalone window | Pending build |
| **Android Chrome Installability** | Android Chrome (real device / emulator) | WebAPK / A2HS installs cleanly, opens standalone, respects `theme_color` | Pending build |
| **Safari Installation Behavior** | iOS Safari / macOS Safari | `Add to Home Screen` instructional sheet displays cleanly when `beforeinstallprompt` unsupported; standalone launch works | Pending build |
| **Prompt Dismissal Respect** | Playwright + DevTools | Dismissing install prompt sets `pwa_install_dismissed_at` and suppresses re-display across reloads for 30 days | Pending build |
| **Offline Previously Viewed Pages** | Playwright (`context.setOffline(true)`) + DevTools | Cached `/tools/[slug]` and `/categories/[slug]` render offline; unvisited routes show branded `/offline` fallback | Pending build |
| **Sensitive Route Cache Exclusion** | DevTools Cache Storage inspection + Playwright | `/dashboard/*`, `/admin/*`, `/api/v1/me`, and auth tokens never appear in SW Cache Storage | Pending build |
| **Offline Live Search & External Links** | Playwright offline emulation | Search UI & outbound CTAs clearly notify user that internet connection is required (no unhandled JS error) | Pending build |
| **Reconnection Recovery** | Playwright (`setOffline(true)` -> `setOffline(false)`) | Offline banner transitions to `"Back online"` and retries live search cleanly | Pending build |
| **Service Worker Update & Cache Invalidation** | Chrome DevTools (`Update on reload` / simulated build v2) | New SW enters `waiting`; update prompt appears; clicking `Refresh` activates v2 and deletes stale v1 caches | Pending build |
