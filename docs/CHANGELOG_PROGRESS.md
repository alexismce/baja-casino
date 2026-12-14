# Changelog & Progress

Integrated milestones and verification notes for the Lucky Lounge / Baja Casino codebase.

## Completed Architecture & Feature Milestones

- **Backend Modularization (`src/`):** Extracted `src/config.js`, `src/game/service.js`, `src/http/admin-routes.js`, `src/http/api-routes.js`, `src/http/static-routes.js`, `src/realtime/game-sockets.js`, and `src/application/game-idempotency.js` while preserving public exports (`createApp`, `attachRealtime`, `isSameOrigin`) in `src/app.js`.
- **SQLite Operator Persistence (`src/operator-controls.js`):** Persists runtime mode, maintenance state, disabled games, warning banners, promo deals, support tickets, and validated `1–100` slot reel weights in SQLite across restarts, with real-time Socket.IO `lobby_config_updated` / `lobby_event` broadcasts.
- **Slots Club 13-Machine Expansion (`src/rng/slots.js`, `public/slots-club.js`, `public/app.js`):** Added `jungle-slots`, `norse-slots`, and `neon-royale` (`5×4`, 40 paylines) alongside classic `5×3` and high-variance `5×4` cabinets, with inline SVG fallback artwork (`buildCabinetFallbackSvg` / `attachCabinetArtFallback`) for all 13 cabinets.
- **Bluish-Neon Visual Refresh:** Unified all pages and Phaser canvases onto midnight cobalt (`#050b18`, `#0a162d`, `#0e1f3d`), deep sapphire table felt (`#0b2247`), electric cyan (`#22d3ee`), neon blue (`#3b82f6`), and ice-white text (`#e6f4ff`), with `prefers-reduced-motion: reduce` and `prefers-contrast: more` rules.
- **Auth-Gating, English Default & Guest Play:** Added `auth-loading` + `data-auth-only` gating across HTML routes, removed unauthenticated `localStorage` balance seeding (`seedCachedBalance`), defaulted `public/i18n.js` to English (`"en"`) with optional `#lang-toggle`, added virtual-credit disclaimers near play controls, guarded `setMode` for Table Room gallery/stage switching, and verified guest `POST /api/play` and Socket.IO play across slots and table games.
- **Railway Deployment Hygiene:** Configured `railway.json` for single-replica zero-overlap deploys (`"numReplicas": 1`, `"overlapSeconds": 0`, `"startCommand": "npm run start"`, `"healthcheckPath": "/api/health"`) with `engines.node >= 22`.

## Verification Notes

| Check | Command | Result |
|-------|---------|--------|
| Build / Syntax | `npm run build` | Passes (`node --check` on server & client entry points) |
| Lint | `npm run lint` | Passes (0 errors) |
| Test Suite | `node --test --test-force-exit tests/*.test.js` | 113 tests pass, 0 failures across 17 test files |
| Readiness Probe | `GET /api/health` | Returns `200 OK` with `{ ok: true }` and SQLite WAL integrity check |