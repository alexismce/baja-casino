# Known Issues & Visual Audit

## CI / Runtime Issues

| ID | Issue | Scope | Status |
|----|-------|-------|--------|
| CI-1 | Historical Node 22 socket/timer hang risk on long `npm test` runs | Test suite | Mitigated (`--test-force-exit` available when needed; `npm test` passes 113 tests cleanly) |
| CI-2 | Railway deployment overlap / SQLite write contention | Deployment | Resolved (`railway.json` sets `numReplicas: 1`, `overlapSeconds: 0`, `/api/health`) |
| CI-3 | Missing `setSlotWeights` export regression in `src/operator-controls.js` | Runtime startup | Resolved |
| CI-4 | No CodeQL step in committed `.github/workflows/ci.yml` | CI | Optional enhancement |

## Visual & UX Audit Findings (Resolved)

### 1 — Bluish-Neon Theme Unification (`public/*.css`, `client/*.css`, `client/app.js`, `public/slots-club.js`)

- **Residual green/gold tones:** **Resolved.** Updated `--ll-bg` (`#050b18`), `--ll-surface` (`#0a162d`), `--ll-surface-raised` (`#0e1f3d`), `--ll-felt` (`#0b2247`), `--ll-brass` (`#22d3ee`), `--ll-brass-bright` (`#3b82f6`), and `--ll-cream` (`#e6f4ff`), along with Phaser table felt, roulette wheel `#0 · Cobalt` accents, bonus wheel SVGs, and cyan/sky/ice-white win particles.
- **Accessibility & motion:** **Resolved.** Added and verified `@media (prefers-reduced-motion: reduce)` and `@media (prefers-contrast: more)` across `public/styles.css`, `public/lounge-theme.css`, and `client/styles.css`.

### 2 — 13-Cabinet Artwork & English Defaults (`public/slots-club.js`, `public/app.js`, `public/i18n.js`)

- **Missing/broken cabinet art boxes:** **Resolved.** Wired inline SVG fallback rendering (`buildCabinetFallbackSvg` / `attachCabinetArtFallback`) across all 13 slot machines in Slots Club and the main lounge floor strip.
- **Mixed Spanish UI strings:** **Resolved.** Defaulted `public/i18n.js` (`getStoredLang()`) to `"en"` while keeping the optional `#lang-toggle` switcher in the main lounge, and added visible `Virtual credits only · Demo play with no real-money risk.` disclaimers near play controls.

### 3 — Auth-Gating & Table Room Presentation (`public/lounge-shell.js`, `client/app.js`, `public/*.html`)

- **Unauthenticated bankroll leak:** **Resolved.** Applied `auth-loading` on `<body>`, `data-auth-only hidden` on balance/wallet controls, strict `scopeKey` isolation, and removed `seedCachedBalance()` from `public/slots-club.js`.
- **Table Room `setMode` & guest play:** **Resolved.** Guarded `disabledLobbyGames` and `window.requestAnimationFrame` in `setMode()`, preserved `Phaser.Scale.CENTER_BOTH` and fullscreen layout selectors, and verified guest `POST /api/play` across slots and table games.

## Implemented Theme Tokens

| Token | Prior (emerald/gold) | Implemented (bluish-neon midnight cobalt) |
|-------|----------------------|-------------------------------------------|
| Page background | `#080e0c` / `#0f1522` | `#050b18` / `#030712` |
| Panel / glass surface | `rgba(16, 26, 23, 0.9)` | `#0a162d` / `#0e1f3d` (`rgba(5, 11, 24, 0.94)`) |
| Card table felt | `#17352C` | `#0b2247` (`0x0b2247` / `0x103166` in Phaser) |
| Primary / win accent | Brass `#D8B66D` | Electric cyan `#22d3ee` & neon blue `#3b82f6` |
| Primary text | `#F4F1E8` | Ice white `#e6f4ff` (`#ffffff` in high contrast) |