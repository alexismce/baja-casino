# Lucky Lounge — Project Overview

A local, virtual-credit casino-style game demo built with Node.js ES modules,
Express, and Socket.IO. All play uses virtual credits with no cash value. Game
outcomes are calculated server-side with Node's cryptographically secure RNG.

## Repository Layout

```
/workspace (lucky-lounge-demo)
├── server.js                 # HTTP + Socket.IO server entry point
├── package.json              # Dependencies, scripts, Node >=22 engine
├── package-lock.json
├── railway.json              # Railway deployment configuration
├── .env.example              # Environment variable template
├── .gitignore
├── README.md                 # User-facing runbook and security scope
├── STYLE-GUIDE.md            # Visual design tokens and conventions
├── src/
│   ├── app.js                # HTTP router, Socket.IO handlers, static file map
│   ├── config.js             # Centralized configuration, constants, static map
│   ├── session-store.js      # SQLite (better-sqlite3) session/account/wallet store
│   ├── operator-controls.js  # Maintenance mode, disabled games, deals, support tickets
│   ├── auth.js               # Password hashing (scrypt), credential validation
│   ├── games.js              # Game rule engine (slots, roulette, coin, dice, scoring)
│   ├── blackjack.js          # Server-authoritative Blackjack (deal/hit/stand/split/double)
│   ├── table-games.js        # Baccarat, Craps, Three Card Poker, Roulette
│   ├── video-poker.js        # Video Poker deal/draw/payout
│   ├── rng/
│   │   ├── fairness.js       # Cryptographically secure random integers
│   │   └── slots.js          # Weighted slot reels, paytables, themed machines
│   ├── application/
│   │   └── game-idempotency.js  # Idempotent instant-game command hashing
│   ├── game/
│   │   └── service.js        # Server-authoritative game orchestration layer
│   └── http/
│       └── response.js       # JSON response helpers, security headers, admin tokens
├── public/
│   ├── index.html            # Main lounge
│   ├── app.js                # Lobby controller
│   ├── shared-nav.css        # Shared 3-zone top navigation
│   ├── lounge-theme.css      # Unified theme tokens
│   ├── slots-club.css        # Slots Club cabinet styles
│   ├── styles.css            # Lobby and table presentation styles
│   ├── login.html / login.js / login.css
│   ├── wallet.html / wallet.js / wallet.css
│   ├── admin.html / admin.js / admin.css
│   └── welcome.html / welcome.js / welcome.css
├── client/
│   ├── index.html            # Table room / table games gallery
│   ├── app.js                # Table room client controller
│   ├── styles.css            # Client-specific styles
│   ├── lounge-tables.css     # Table game felt/card styling
│   ├── slots-layout.css      # Slot layout styles
│   ├── artifacts.js
│   ├── slot-presentation.js
│   ├── slots-3d.js
│   ├── fx-controller.js
│   └── bonus-audio.js
├── tests/
│   ├── app.test.js           # HTTP API, Socket.IO, static routes, auth
│   ├── server-startup.test.js
│   ├── session-store.test.js
│   ├── blackjack.test.js
│   ├── games.test.js
│   ├── table-games.test.js
│   ├── video-poker.test.js
│   ├── fx-controller.test.js
│   ├── slot-animation.test.js
│   ├── soundtracks.test.js
│   ├── app-loading.test.js
│   └── ...
├── test/
│   ├── operator-controls.test.js
│   ├── operator-controls-http.test.js
│   └── lobby-event-broadcast.test.js
├── scripts/
├── installer/
├── docs/
│   ├── PROJECT_OVERVIEW.md   # (this file)
│   ├── CHANGELOG_PROGRESS.md
│   ├── KNOWN_ISSUES_AND_VISUAL_AUDIT.md
│   ├── TODO.md
│   ├── baja-casino-improvement-schedule.md
│   ├── github-actions-metadata-reference.md
│   └── project-structure.md
└── .github/
    └── workflows/
        └── ci.yml

## Technology Stack

| Layer | Technology | Version |
|-------|-----------|---------|
| Runtime | Node.js (ES modules) | >=22 |
| HTTP Server | Node `node:http` | built-in |
| Realtime | Socket.IO | ^4.8.4 |
| Database | SQLite via better-sqlite3 (WAL mode) | ^13.0.3 |
| Password Hashing | Node `node:crypto` scrypt | built-in |
| RNG | Node `node:crypto` randomInt (unbiased) | built-in |
| Frontend | Vanilla JS + Phaser 4 + Babylon.js 9 (optional 3D) | Phaser ^4.2.1 |
| Test Runner | Node `node:test` | built-in |
| Styling | CSS custom properties (dark theme) | — |

## Key Routes

| Route | Purpose | Auth |
|-------|---------|------|
| `/` | Main lounge / lobby | Optional (guest or account) |
| `/slots-club` (also `/arcade`) | Slots Club game room | Optional |
| `/table-room` (also `/client`, `/tables`) | Table games gallery (Phaser) | Optional |
| `/wallet` (also `/cashier`) | Cashier wallet: cards, banks, refill, withdrawal | Account required |
| `/login` (also `/account`) | Login / registration | Public |
| `/admin` | Operator console | ADMIN_TOKEN when set |
| `/api/play` | Instant game play (HTTP) | Session cookie |
| `/api/state` | Session state retrieval | Session cookie |
| `/api/admin/*` | Admin controls | ADMIN_TOKEN header |
| `/api/health` | Health check (SQLite integrity) | Public |

## Socket.IO Events

All realtime game actions use same-origin Socket.IO with session validation:
- `place_bet` — instant game play (slots, roulette, coin, dice, baccarat, craps, threecard, fortune-slots, themed slots)
- `blackjack_deal` / `blackjack_hit` / `blackjack_stand` / `blackjack_split` / `blackjack_double` — server-authoritative Blackjack
- `video_poker_deal` / `video_poker_draw` — Video Poker
- `game_error` — validation/game errors pushed to client

## CI Configuration

`.github/workflows/ci.yml` runs `npm ci` + `npm test` on a Node 22/24 matrix
(`fail-fast: false`). The `lint` script is identical to `build` (`node --check`

## Design System

Theme tokens live in `public/lounge-theme.css` (shared), `public/shared-nav.css`
(3-zone top nav + bankroll pill + currency switcher), `public/slots-club.css`,
`public/styles.css`, `client/styles.css`, and `client/lounge-tables.css`.
`STYLE-GUIDE.md` documents the core aesthetic: dark lounge, green-black
surfaces, warm gold accents, deep green felt, cream type, restrained ruby
accents.

## Security & Scope

- Server-authoritative outcomes; client cannot choose results
- Same-origin Socket.IO handshake + restrictive CSP headers
- HttpOnly, SameSite session cookies (1-year max age)
- Per-session rate limiting (20 requests / 10s window)
- Virtual credits only — not approved for public deployment
- Admin APIs disabled unless `ADMIN_TOKEN` (32+ chars) is configured

See `README.md` "Security and scope" and the Railway staging checklist for
deployment constraints.
on all server and client JS entry points).
```