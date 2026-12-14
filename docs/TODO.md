# TODO — Lucky Lounge / Baja Casino

Checklist grouped by Priority.

---

## P0 — Verification, Deploy Config & Stability

| # | Task | File Targets | Status | Verification Criteria |
|---|------|-------------|--------|----------------------|
| P0-1 | Confirm `npm run lint` and `npm run build` pass with 0 syntax errors | `package.json`, `server.js`, `src/`, `public/`, `client/` | Done | Both commands exit `0` |
| P0-2 | Confirm full test suite passes with 0 failures | `tests/*.test.js` | Done | `113 pass / 0 fail` |
| P0-3 | Verify `/api/health` readiness endpoint returns `200 OK` | `src/http/api-routes.js` | Done | `GET /api/health` returns `{ ok: true }` |
| P0-4 | Enforce single-replica zero-overlap Railway deploy config | `railway.json`, `package.json` | Done | `numReplicas: 1`, `overlapSeconds: 0`, `engines.node: ">=22"` |

---

## P1 — Bluish-Neon Unification, Auth-Gating & Presentation

| # | Task | File Targets | Status | Verification Criteria |
|---|------|-------------|--------|----------------------|
| P1-1 | Unify midnight cobalt (`#050b18`, `#0a162d`, `#0e1f3d`), sapphire felt (`#0b2247`), and electric cyan/blue (`#22d3ee`, `#3b82f6`) theme across Lounge, Slots Club, and Table Room | `public/*.css`, `client/*.css`, `client/app.js`, `public/slots-club.js` | Done | Consistent cobalt/cyan-blue styling across all routes and Phaser tables |
| P1-2 | Enforce `prefers-reduced-motion: reduce` and `prefers-contrast: more` rules | `public/styles.css`, `public/lounge-theme.css`, `client/styles.css` | Done | Verified by `tests/app.test.js` |
| P1-3 | Gate account credits/wallet behind `auth-loading` & `data-auth-only hidden` and remove unauthenticated `localStorage` leaks | `public/*.html`, `client/index.html`, `public/lounge-shell.js`, `public/slots-club.js`, `client/app.js` | Done | Signed-out users never see leaked balances; `scopeKey` isolation preserved |
| P1-4 | Default UI strings to English (`"en"`) and display virtual-credit disclaimers near play controls | `public/i18n.js`, `public/slots-club.html`, `client/index.html` | Done | English default verified; disclaimers visible |
| P1-5 | Preserve DOM/CSS/JS test contracts (`Phaser.Scale.CENTER_BOTH`, `#game-fullscreen`, `animateBalanceElement`) | `client/index.html`, `client/app.js`, `tests/app.test.js` | Done | All regression tests pass |

---

## P2 — Slots Club 13-Cabinet Polish

| # | Task | File Targets | Status | Verification Criteria |
|---|------|-------------|--------|----------------------|
| P2-1 | Render SVG cabinet fallbacks for all 13 slot machines (zero blank boxes) | `public/slots-club.js`, `public/app.js`, `src/assets/images/` | Done | `buildCabinetFallbackSvg` & `attachCabinetArtFallback` wired to all 13 cards |
| P2-2 | Deduplicate `preloadSlotAssets` and verify variance RNG & SQLite reel weights | `public/slots-club.js`, `src/operator-controls.js` | Done | Single `preloadSlotAssets` definition; weights persist across restarts |

---

## P3 — Documentation & Optional Future Hardening

| # | Task | File Targets | Status | Verification Criteria |
|---|------|-------------|--------|----------------------|
| P3-1 | Sync `README.md`, `STYLE-GUIDE.md`, `docs/PROJECT_OVERVIEW.md`, `docs/project-structure.md`, `docs/slot-machines.md`, `docs/CHANGELOG_PROGRESS.md`, `docs/KNOWN_ISSUES_AND_VISUAL_AUDIT.md`, and `docs/TODO.md` | `README.md`, `STYLE-GUIDE.md`, `docs/*.md` | Done | Docs match codebase and verified metrics |
| P3-2 | Add optional CodeQL static-analysis job to GitHub Actions workflow if public exposure is planned | `.github/workflows/ci.yml` | Pending (optional) | CodeQL workflow passes |