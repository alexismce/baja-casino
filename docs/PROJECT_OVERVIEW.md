# Lucky Lounge — Project Overview

A local, virtual-credit casino-style game demo built with Node.js ES modules,
a modular `node:http` router, SQLite (`better-sqlite3`), Phaser 4, and
Socket.IO. All play uses virtual credits with no cash value. Game outcomes are
calculated server-side with Node's cryptographically secure RNG.

## Repository Layout

```text
/workspace (lucky-lounge-demo)
├── server.js                  # HTTP + Socket.IO entry point (0.0.0.0:$PORT in cloud, 127.0.0.1:3000 local)
├── package.json               # Dependencies, scripts, Node >=22 engine
├── railway.json               # Railway deploy config (numReplicas: 1, overlapSeconds: 0, /api/health)
├── .env.example               # Environment variable template
├── .gitignore
├── README.md                  # User-facing runbook and security scope
├── STYLE-GUIDE.md             # Bluish-neon design tokens and accessibility conventions
├── src/
│   ├── app.js                 # Composition root, static route table, HTTP/Socket.IO wiring
│   ├── config.js              # Centralized session, bet-limit, rate-limit, and achievement constants
│   ├── events.js              # Lobby broadcast event hub
│   ├── session-store.js       # SQLite (better-sqlite3 WAL) session, account, wallet, and receipt store
│   ├── operator-controls.js   # SQLite-persisted runtime mode, maintenance, paused games, deals, tickets, reel weights
│   ├── auth.js                # Password hashing (scrypt) and credential validation
│   ├── games.js               # Instant-game dispatch and scoring
│   ├── blackjack.js           # Server-authoritative Blackjack (deal/hit/stand/split/double)
│   ├── table-games.js         # Baccarat, Craps, Three Card Poker, Roulette
│   ├── video-poker.js         # Video Poker deal/draw/payout
│   ├── application/
│   │   └── game-idempotency.js  # Idempotent instant-game command hashing
│   ├── game/
│   │   └── service.js         # Request validation, payline bet checks, heat & achievement helpers
│   ├── http/
│   │   ├── admin-routes.js    # Token-protected /api/admin/* handlers
│   │   ├── api-routes.js      # Public & session API routes (/api/health, /api/state, /api/play, auth, wallet)
│   │   └── static-routes.js   # Static file server with security headers and root containment
│   ├── realtime/
│   │   └── game-sockets.js    # Same-origin Socket.IO event handlers
│   ├── rng/
│   │   ├── fairness.js        # Cryptographically secure unbiased random integers
│   │   └── slots.js           # 13 slot machines, classic 5×3 & variance 5×4 paytables, bonus grids
│   └── assets/images/         # Local cabinet JPEGs, SVGs, and lounge artwork
├── public/
│   ├── index.html / app.js / styles.css          # Main lounge & 13-cabinet floor strip
│   ├── slots-club.html / slots-club.js / slots-club.css / slots-themes.css  # 13-machine Slots Club
│   ├── slots-sfx.js / slots-particles.js         # Synthesized slot SFX and particle effects
│   ├── lounge-shell.js / lounge-theme.css / shared-nav.css / loading.css    # Shared nav, auth-gating, theme tokens
│   ├── i18n.js / soundtracks.js / lobby-ambience.js
│   ├── login.html / login.js / login.css
│   ├── wallet.html / wallet.js / wallet.css
│   ├── admin.html / admin.js / admin.css
│   └── welcome.html / welcome.js / welcome.css
├── client/
│   ├── index.html             # Table Room (gallery & wide stage views)
│   ├── app.js                 # Phaser 4 table room controller (8 modes, fullscreen, Socket.IO)
│   ├── styles.css             # Table room, fullscreen, reduced-motion & high-contrast rules
│   ├── lounge-tables.css      # Cobalt felt & glass styling
│   ├── slots-layout.css       # Shared slot presentation layout
│   ├── artifacts.js
│   ├── slot-presentation.js
│   ├── slots-3d.js            # Optional Babylon.js 9 3D reel presentation
│   ├── fx-controller.js       # Fixed overlay takeover canvas
│   └── bonus-audio.js
├── tests/                     # 17 test files (113 passing Node tests via npm test)
│   ├── app.test.js
│   ├── app-loading.test.js
│   ├── blackjack.test.js
│   ├── blackjack-receipts-migration.test.js
│   ├── bonus-audio.test.js
│   ├── extra-games-routes.test.js
│   ├── fx-controller.test.js
│   ├── games.test.js
│   ├── lobby-event-broadcast.test.js
│   ├── operator-controls-http.test.js
│   ├── operator-controls.test.js
│   ├── server-startup.test.js
│   ├── session-store.test.js
│   ├── slot-animation.test.js
│   ├── soundtracks.test.js
│   ├── table-games.test.js
│   └── video-poker.test.js
├── docs/                      # Architecture, catalog, audit, and progress documentation
├── scripts/ / installer/      # Windows tray & desktop installer helpers
└── .github/workflows/ci.yml   # Node 22/24 CI matrix
```

## Technology Stack

| Layer | Technology | Version |
|-------|-----------|---------|
| Runtime | Node.js (ES modules) | `>=22` |
| HTTP Server | Node `node:http` | built-in |
| Realtime | Socket.IO | `^4.8.4` |
| Database | SQLite via `better-sqlite3` (WAL mode) | `^13.0.3` |
| Password Hashing | Node `node:crypto` scrypt | built-in |
| RNG | Node `node:crypto` `randomInt` (unbiased) | built-in |
| Frontend | Vanilla JS + Phaser 4 + Babylon.js 9 (optional 3D) | Phaser `^4.2.1` |
| Test Runner | Node `node:test` | built-in |
| Styling | CSS custom properties (bluish-neon dark glass) | — |

## Key Routes

| Route | Purpose | Auth |
|-------|---------|------|
| `/` | Main lounge / lobby & 13-cabinet showcase | Optional (guest or account) |
| `/slots-club` (also `/arcade`, `/slots`, `/slots-lobby`) | Slots Club 13-machine room | Optional |
| `/table-room` (also `/client`, `/tables`) | Table Room (8 Phaser table/quick-play modes) | Optional |
| `/welcome` (also `/join`) | Guest perks & signup showcase | Public |
| `/wallet` (also `/cashier`) | Cashier wallet: simulated cards, banks, refill, withdrawal | Account required |
| `/login` (also `/account`) | Login / registration | Public |
| `/admin` | Operator console | Admin account or `ADMIN_TOKEN` |
| `/api/play` | Instant game play (HTTP, idempotent via `requestId`) | Session cookie |
| `/api/state` | Session state retrieval | Session cookie |
| `/api/lobby-config` | Public maintenance, paused games, banners, promo deals | Public |
| `/api/admin/*` | Operator controls & slot weights (1–100) | Admin role or `X-Admin-Token` |
| `/api/health` | Readiness & SQLite integrity check (`200` when healthy) | Public |

## Socket.IO Events

All realtime game actions use same-origin Socket.IO with session validation:
- `place_bet` — instant game play (13 slots, roulette, coin, dice, baccarat, craps, threecard)
- `blackjack_deal` / `blackjack_hit` / `blackjack_stand` / `blackjack_split` / `blackjack_double` — server-authoritative Blackjack
- `video_poker_deal` / `video_poker_draw` — Video Poker
- `lobby_config_updated` / `lobby_event` — live operator banner, deal, and game toggle updates
- `game_error` — validation/game errors pushed to client

## CI Configuration

`.github/workflows/ci.yml` runs `npm ci`, syntax checks across `server.js`, `src/`, `tests/`, `public/`, and `client/`, `npm run lint`, and `npm test` on a Node 22/24 matrix (`fail-fast: false`).

## Design System & Auth-Gating

Theme tokens live in `public/lounge-theme.css`, `public/shared-nav.css`, `public/slots-club.css`, `public/slots-themes.css`, `public/styles.css`, `client/styles.css`, and `client/lounge-tables.css`. `STYLE-GUIDE.md` documents the **Bluish-Neon Dark Glass** palette (`#050b18` midnight cobalt, `#0a162d` / `#0e1f3d` cobalt glass surfaces, `#0b2247` sapphire felt, `#22d3ee` electric cyan, `#3b82f6` neon blue, `#e6f4ff` ice-white text), English default UI copy, `prefers-reduced-motion` / `prefers-contrast: more` rules, SVG cabinet fallbacks, and strict `data-auth-only` / `auth-loading` gating across routes.

## Security & Scope

- Server-authoritative outcomes; client cannot choose results
- Same-origin Socket.IO handshake + restrictive CSP/security headers
- HttpOnly, SameSite session cookies (1-year max age) and `scopeKey` client isolation
- Per-session rate limiting (20 requests / 10s window)
- Virtual credits only — not approved for public real-money deployment
- Admin APIs disabled unless `ADMIN_TOKEN` (32+ chars) is configured

See `README.md` "Security and scope" and the Railway staging checklist for deployment constraints.