# Lucky Lounge Style Guide

## 1. Core aesthetic

**Theme:** A cohesive bluish-neon dark glass lounge built on deep midnight cobalt surfaces (`#050b18`, `#0a162d`, `#0e1f3d`), deep sapphire/cobalt card table felt (`#0b2247`), electric cyan (`#22d3ee`) and neon blue (`#3b82f6`) borders and highlights, and crisp ice-white typography (`#e6f4ff`). Let the game and cabinet artwork provide personality while avoiding flashing strobes, pressure-driven gambling language, or imagery that suggests real-money play.

## 2. Typography

- **Display:** `Georgia, "Palatino Linotype", "Book Antiqua", Palatino, serif` (`--ll-font-display`) for hero titles, section headers, and cabinet titles (`.font-display`).
- **Interface:** `Inter, "Segoe UI", system-ui, -apple-system, BlinkMacSystemFont, sans-serif` (`--ll-font-body`) for body copy, controls, forms, and operator data.
- **Numeric / Monospace:** `"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace` (`--ll-font-mono`) with `tabular-nums` for balances, bets, and payouts.
- Keep typography local-first; do not add remote font dependencies.

## 3. Color palette

Tokens live in `public/lounge-theme.css`:

| Role | Token | Value | Use |
| --- | --- | --- | --- |
| Page background | `--ll-bg` | `#050b18` | Midnight cobalt canvas across all routes |
| Deep backdrop | `--ll-bg-deep` | `#030712` | Deep vignette and cabinet wells |
| Surface | `--ll-surface` | `#0a162d` | Cards, navigation glass, and panels |
| Raised surface | `--ll-surface-raised` | `#0e1f3d` | Elevated lounge surfaces and interactive cards |
| Deep felt | `--ll-felt` | `#0b2247` | Sapphire/cobalt card table felt areas |
| Primary neon accent | `--ll-brass` | `#22d3ee` | Electric cyan actions, active states, and win highlights |
| Secondary neon accent | `--ll-brass-bright` | `#3b82f6` | Neon blue hover highlights and borders |
| Deep blue accent | `--ll-brass-dim` | `#1d4ed8` | Subtle gradient stops and focus rings |
| Ice white | `--ll-cream` | `#e6f4ff` | Primary high-contrast text |
| Muted sky text | `--ll-muted` | `#8bb8e8` | Secondary labels and helper text |
| Loss / alert accent | `--ll-loss` | `#f472b6` | Errors and restrained loss accents |
| Warning accent | `--ll-warn` | `#f5b942` | Operator maintenance/warning banners |
| Subtle border | `--ll-border` | `rgba(34, 211, 238, 0.24)` | Card and panel dividers |

Do not rely on color alone to communicate status.

## 4. Interaction and accessibility

- Interactive elements use a clear 2px cyan focus outline with a 2px offset.
- Use `0.2s ease-in-out` transitions for hover and focus feedback. Avoid transitions that delay input or obscure state changes.
- Respect `prefers-reduced-motion: reduce`: disable CSS animation/transition loops, Phaser tweens, roulette/reel motion, and particle bursts.
- Support `prefers-contrast: more`: switch `--ll-cream` to `#ffffff`, intensify borders (`rgba(125, 211, 252, 0.65)`), and sharpen focus outlines across both `public/*` and `client/*`.
- Sound is enabled by default unless previously disabled and starts after a browser-permitted user gesture. Keep music and cues non-intrusive, fade ambience in and out, and stop audio scheduling and oscillators after sound is disabled. Keep all game feedback available as visible text.
- Auth-gating: Apply `auth-loading` on `<body>` until `/api/state` resolves, and gate account bankroll/wallet controls behind `data-auth-only hidden` so unauthenticated visitors never see stale or leaked credits.
- Default all UI strings to English across Lounge, Slots Club, and Table Room, keeping the `#lang-toggle` switcher in the main lounge optional.

## 5. Layout and components

- Use a centered, responsive content column with clear hierarchy, 8–12px radii for controls, and 16–24px radii for cards and primary panels.
- Primary actions use electric cyan-to-neon-blue accents with high-contrast dark text; secondary actions use cobalt glass surfaces with crisp cyan borders.
- Keep the virtual-credit disclaimer (`Virtual credits only · Demo play with no real-money risk.`) visible near play controls in both Slots Club and Table Room.
- Support `/` as a search shortcut on the lounge catalog only when focus is not in an input, textarea, select, or editable element.
- **Slots Club (`/slots-club`):** Displays 13 machines (9 classic 5×3 cabinets with 10–15 paylines + 4 high-variance 5×4 cabinets with 25–40 paylines), interactive payline previews, a 3×3 bonus puzzle, and optional Fortune Wheel. Per-line bet is capped at 1–10 virtual credits.
- **Table Room (`/table-room`):** Hosts 8 Phaser-rendered table & quick-play games (`blackjack`, `baccarat`, `roulette`, `poker`, `threecard`, `craps`, `dice`, `coin`) with gallery (`roomView: "gallery"`) and wide table stage (`roomView: "stage"`) views using `Phaser.Scale.CENTER_BOTH` and responsive fullscreen controls.

## 6. Icons, imagery, and sound

- Every slot cabinet in the 13-machine floor strip and Slots Club uses local cabinet artwork in `src/assets/images/` backed by inline SVG fallbacks (`buildCabinetFallbackSvg` / `attachCabinetArtFallback`) so zero blank boxes appear if an image fails to load.
- Use cobalt-sapphire felt (`0x0b2247`, `0x103166`) and cyan/neon-blue highlights (`0x22d3ee`, `0x3b82f6`) in Phaser table canvases, wheel accents (`#0 · Cobalt`), dice/coin markers, and card backs.
- 3D high-bet reel presentation (`client/slots-3d.js`) uses local symbol artwork with graceful fallback to 2D Phaser/DOM reels when WebGL is unavailable.
- Full-screen takeovers (`client/fx-controller.js`) run in a dedicated fixed `pointer-events: none` canvas above every game, cap particles by intensity and device density, stop on `Escape` or `prefers-reduced-motion`, and clean up every timer/audio/particle resource.
- Keep sound cues and optional five-track synthesized lounge music local via the Web Audio API without external audio or font CDNs.

## 7. Motion and tactile feedback

- Use deliberate physical cues: staggered Blackjack card deals, left-to-right slot reel stops with a brief bounce, speed-responsive roulette pocket clicks, bouncing dice, flipping coins, and brief win bursts using cyan/sky/ice-white particles (`[0x22d3ee, 0x3b82f6, 0x7dd3fc, 0xe6f4ff]`).
- Credit increases animate smoothly via `animateBalanceElement` with tabular numerals and strict `scopeKey` isolation between `"guest"` and signed-in accounts.
- Keep all motion and audio strictly presentational; the server remains authoritative for outcomes, payouts, idempotency (`requestId`), and balances.

