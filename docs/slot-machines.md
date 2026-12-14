# Slot Machines

Lucky Lounge offers weighted, server-authoritative slot machines. Every spin outcome is calculated on the server using Node's cryptographically secure RNG (`src/rng/fairness.js`); the client only renders the returned grid and bonus results. All play uses virtual credits with no cash value.

Machine definitions live in `src/rng/slots.js` (`THEMED_SLOT_MACHINES`). Client-side presentation (titles, paytables, feature cards, artwork) lives in `public/slots-club.js` (`MACHINES` and `THEME_ALIASES`).

## Machine catalog

| ID | Title | Layout | Paylines | Type | Feature |
|---|---|---|---|---|---|
| `jungle-slots` | Jungle Temple Riches | 5×3 | 10 | Classic | Vine Wilds ×2 · Monkey Scatter Pays Anywhere |
| `norse-slots` | Asgard Thunder Reels | 5×3 | 15 | Classic | Thor's Hammer: Stacked Wild · Rune Bonus Wheel 1/14 |
| `neon-royale` | Neon Royale Jackpot | 5×4 | 40 | Variance | Neon Jackpot: Stacked Wild · Jackpot Scatter 500× |

Classic machines use a 5×3 grid. Variance machines (`isVariance: true`) use a 5×4 grid with stacked wilds and more paylines.

## Jungle Temple Riches (`jungle-slots`)

- **Layout / paylines:** 5×3, 10 paylines
- **Type:** Classic (`isVariance: false`)
- **Theme:** `jungle`
- **Artwork:** `/src/assets/images/slot_cabinet_jungle_1797013646763.jpg` (SVG vector fallback `/src/assets/images/slot_cabinet_jungle.svg`)
- **Feature:** Vine Wilds ×2 multiplier — Jungle Vine Wilds substitute and double line wins; 3+ Monkey Scatters pay anywhere.
- **Bonus:** Golden Scatter pays anywhere — 3+ triggers Free Bonus Spins with Vine Wild stacks (+2 spins per trigger).
- **Server config** (`src/rng/slots.js`): `scatterSymbol: "SCATTER"`, `maxFeatureMultiplier: 2`, `wheelOdds: 16`, no stacked wild columns.

## Asgard Thunder Reels (`norse-slots`)

- **Layout / paylines:** 5×3, 15 paylines
- **Type:** Classic (`isVariance: false`)
- **Theme:** `norse`
- **Artwork:** `/src/assets/images/slot_cabinet_norse_1797013648097.jpg` (SVG vector fallback `/src/assets/images/slot_cabinet_norse.svg`)
- **Feature:** Thor's Hammer: Stacked Wild — Hammer Wilds stack on the center reel and award a 1-in-14 Thunder Bonus Wheel spin.
- **Bonus:** Rune Wheel jackpots (Mini / Major / Grand). Hammer Wild stacks cover reels 2–4.
- **Server config**: `stackedWildCols: [2]`, `scatterSymbol: "SCATTER"`, `maxFeatureMultiplier: 3`, `wheelOdds: 14`.

## Neon Royale Jackpot (`neon-royale`)

- **Layout / paylines:** 5×4, 40 paylines
- **Type:** Variance (`isVariance: true`)
- **Theme:** `neon`
- **Artwork:** `/src/assets/images/slot_machine_neon_1797013645520.jpg` (SVG vector fallback `/src/assets/images/slot_machine_neon.svg`)
- **Feature:** Neon Jackpot: Stacked Wild — Stacked Neon Wilds expand on reels 2–4 across 40 paylines.
- **Bonus:** Jackpot Scatter pays up to 500× total bet and triggers Free Bonus Spins (+2 spins per trigger).
- **Server config**: `rows: 4`, `paylineCount: 40`, `stackedWildCols: [1, 2, 3]`, `scatterSymbol: "SCATTER"`, `maxFeatureMultiplier: 10`, `wheelOdds: 11`. Listed in `VARIANCE_SLOT_IDS`.

## Registration

Server (`src/rng/slots.js`):
- Added to `THEMED_SLOT_MACHINES` with `id`, `theme`, `name`, `rows`, `paylineCount`, `isVariance`, `weights`, `scatterSymbol`, `stackedWildCols`, and `maxFeatureMultiplier`.
- `neon-royale` is also added to `VARIANCE_SLOT_IDS` so it uses the 5×4 variance payline set (`PAYLINES_5X4`).

Client (`public/slots-club.js`):
- `THEME_ALIASES`: `"jungle-slots" → "jungle"`, `"norse-slots" → "norse"`, `"neon-royale" → "neon"`.
- `MACHINES.jungle`, `MACHINES.norse`, `MACHINES.neon` with `gameId`, title, payline count, artwork image path, symbol labels, feature cards, preview grid, and paytable.

## Artwork

| File | Machine | MIME type | Route |
|---|---|---|---|
| `src/assets/images/slot_cabinet_jungle_1797013646763.jpg` | Jungle Temple Riches | `image/jpeg` | `/src/assets/images/slot_cabinet_jungle_1797013646763.jpg` |
| `src/assets/images/slot_cabinet_norse_1797013648097.jpg` | Asgard Thunder Reels | `image/jpeg` | `/src/assets/images/slot_cabinet_norse_1797013648097.jpg` |
| `src/assets/images/slot_machine_neon_1797013645520.jpg` | Neon Royale Jackpot | `image/jpeg` | `/src/assets/images/slot_machine_neon_1797013645520.jpg` |
| `src/assets/images/slot_cabinet_jungle.svg` | Jungle Temple Riches (vector) | `image/svg+xml` | `/src/assets/images/slot_cabinet_jungle.svg` |
| `src/assets/images/slot_cabinet_norse.svg` | Asgard Thunder Reels (vector) | `image/svg+xml` | `/src/assets/images/slot_cabinet_norse.svg` |
| `src/assets/images/slot_machine_neon.svg` | Neon Royale Jackpot (vector) | `image/svg+xml` | `/src/assets/images/slot_machine_neon.svg` |

Both the 4:3 cabinet JPEG artwork and vector SVG routes are registered in `src/app.js` (`staticFiles` map) so the client can load them directly.

## Betting limits

- Slot line bets are whole virtual credits capped at 10 credits per line.
- Classic 5×3 machines offer 10 or 15 paylines; the variance 5×4 machine offers 40 paylines.
- Outcomes, payouts, and balances remain server-authoritative. This is a local virtual-credit demo, not a real-money gambling platform.