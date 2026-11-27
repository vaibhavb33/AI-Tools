# Production Readiness Bug Register

**Workstream:** QA & Automation Lead  
**Last Updated:** 2026-11-27  
**Release Rule:** All **Critical** and **High** severity issues must be **Resolved & Verified (Retest Passed)** before production release.

---

| Bug ID | Severity | Component / Phase | Reproduction Steps | Expected Result | Actual Result | Required Fix | Retest Status |
|---|---|---|---|---|---|---|---|
| **BUG-001** | **Critical (Blocker)** | Application Build (Phases 4–8) | Inspect workspace `C:\Users\Admin\.gemini\antigravity\scratch\ai-tools-directory` for `package.json`, Next.js app, backend APIs, and SW. | Runnable Next.js + Supabase + Typesense + Inngest application exists and builds cleanly. | `package.json` does not exist (`False`); only `/docs` specifications and a static HTML UI prototype exist. | Complete Phase 4 (Frontend), Phase 5 (Backend/Search), Phase 6 (Automation), Phase 7 (Live SEO), and Phase 8 (PWA) implementations. | **Open (Blocked)** |
| **BUG-002** | **Critical (Blocker)** | Host Toolchain (`P2-5`) | Check `node`, `npm`, `pnpm`, `git`, `docker`, `playwright` on Windows host. | Supported Node.js LTS, package manager, Git, and Playwright test runner installed and on `PATH`. | All 6 CLI tools return `NOT FOUND`. | Install Node.js LTS, Git, and Docker Desktop (or provision CI runner) and verify versions. | **Open (Blocked)** |
| **BUG-003** | **High (Blocker)** | Infrastructure & Secrets (`ADR-0001/0002`) | Check environment configuration for Supabase, Typesense, Upstash Redis, Inngest, Resend, AI API, and Brand/Domain. | Provisioned staging services, `.env.local` contract, and confirmed canonical domain/brand. | Open decisions in `0001-open-project-decisions.md` remain unresolved; zero service credentials provisioned. | Stakeholder locks open decisions and provides staging service credentials. | **Open (Blocked)** |
| **BUG-004** | **High** | UI Prototype SEO Navigation (`docs/design/prototype/index.html`) | Inspect `docs/design/prototype/index.html` navigation actions (`navigate('tools')`, `navigate('tool-detail')`). | Production links must use crawlable `<a href="/...">` SSR/ISR routes per Technical SEO spec. | Prototype uses JS `onclick="navigate(...)"` view-switching for offline preview convenience. | Ensure Phase 4 Next.js implementation replaces all view-switching `onclick` handlers with real Next.js `<Link href="...">` URLs (tracked in `technical-seo-checklist.md`). | **Open (Tracked)** |
| **BUG-005** | **High (Blocker)** | Live Functional, Security & CWV Verification | Attempt to execute Playwright E2E, `@axe-core/playwright`, Rich Results Test, and Lighthouse CWV audits. | Passing automated unit/integration/E2E/security/CWV reports against live staging build. | Zero runtime tests possible until BUG-001 and BUG-002 are resolved. | Execute full test suites in `security-and-performance-qa-plan.md` & `pwa-test-plan.md` on staging build. | **Open (Blocked)** |
