# BajaCasino.com



BajaCasino.com is a virtual-credit gaming platform inspired by Baja California, entertainment, hospitality, gaming culture, and the casino experience. It includes weighted slots, server-authoritative Blackjack with hit/stand/split/double-down actions, single-number roulette, Video Poker, coin toss, and exact-face Dice Roll. All play uses virtual credits with no cash value under a unified Baja-inspired identity.

## Requirements

- Node.js v22.0.0 or newer (`engines.node >= 22` in `package.json`)
- Node dependencies installed with `npm install`
- PostgreSQL (production) via `DATABASE_URL`, or SQLite (local dev) via `DATABASE_PATH`

## Run locally

Start the Node.js server directly:

```sh
npm start
```

For headless operation (CI, VPS, service managers):

```sh
npm run server
```

Restart the server automatically during development:

```sh
npm run dev
```

The server binds to `0.0.0.0` automatically when a cloud/Railway environment is detected (or when `HOST` is set) and uses Railway's `PORT`. The default for a directly run local server is `0.0.0.0:3000`. Open [http://127.0.0.1:3000](http://127.0.0.1:3000) for the responsive lounge lobby.

Set `DATABASE_PATH` to use a different SQLite file. The database is created at `data/casino.db` on first launch. Back up the database file (and do not commit it) to preserve local demo data.

**Reminder:** Add `data/casino.db` to your `.gitignore` file to prevent accidental commits of the database.

Serve the client through the app; do not open `client/index.html` or `public/index.html` as a `file://` page. The client must share the backend origin so the session cookie and same-origin Socket.IO checks work.

## Environment variables

Copy `.env.example` to `.env` and configure as needed. Production (`NODE_ENV=production`) requires:

| Variable | Purpose |
|----------|---------|
| `NODE_ENV` | Set to `production` to enable production hardening |
| `PORT` | HTTP listen port (default `3000`) |
| `HOST` | Bind address (default `0.0.0.0`) |
| `DATABASE_URL` | PostgreSQL connection string (SSL required in production) |
| `DATABASE_REPLICA_URL` | Optional read replica for offloading read traffic |
| `DATABASE_PATH` | SQLite file path (fallback when `DATABASE_URL` is absent) |
| `SESSION_SECRET` | Session signing secret, 32+ characters (required in production) |
| `ADMIN_TOKEN` | Operator API token, 32+ characters (required in production) |
| `ENABLE_DEMO_WALLET` | Set `true` to enable simulated Cashier Wallet endpoints |
| `DB_POOL_MAX` | Maximum PostgreSQL connection pool size (default `10`) |
| `BACKUP_ENCRYPTION_KEY` | Key for encrypting at-rest sensitive fields |

## Database architecture

The platform uses a dual-engine persistence layer:

- **PostgreSQL (production):** Primary database on Railway. Uses SSL, connection pooling (`pg`), Row-Level Security (RLS) on financial tables, and an append-only SHA-256 hash-chain audit log. Schema is defined in `migrations/001_financial_and_core.sql`.
- **SQLite (local dev / single-replica fallback):** `better-sqlite3` with WAL mode and foreign keys enforced, stored at `DATABASE_PATH` (default `data/casino.db`).

When `DATABASE_URL` is configured, the store automatically uses PostgreSQL. Otherwise it falls back to SQLite. The `/api/health` endpoint reports the active driver (`postgres` vs `sqlite`).

## Available npm scripts

| Script | Purpose |
|--------|---------|
| `npm start` / `npm run server` | Start the Node.js HTTP + Socket.IO server |
| `npm run start:headless` | Headless server without watch mode |
| `npm run dev` | Start the server with auto-restart on file changes |
| `npm run build` | Syntax-check all server and client entry points |
| `npm run lint` | Same syntax checks as `build` |
| `npm test` | Run the Node test suite |

## Deployment (Railway)

This is a local virtual-credit demo, **not approved for public deployment without separate consent**. Deploy on Railway using the committed `railway.json` (Railpack V3 / Runtime V2, single replica, zero overlap, `/api/health` healthcheck).

### Railway production config

The committed `railway.json` specifies:

- `build`: `RAILPACK` builder, `V3` build environment, `buildCommand: "npm run build"`, `watchPatterns` scoped to `server.js`, `src/**`, `public/**`, `client/**`, `migrations/**`, `package.json`, `package-lock.json`, `railway.json`
- `deploy`: `V2` runtime, `numReplicas: 1`, `sleepApplication: false`, `startCommand: "npm run start"`, `healthcheckPath: "/api/health"`, `healthcheckTimeout: 30`, `restartPolicyType: "ON_FAILURE"`, `restartPolicyMaxRetries: 10`, `ipv6EgressEnabled: false`
- `multiRegionConfig`: `us-west2` with 1 replica

Set the environment variables from `.env.example` in your Railway project, including `DATABASE_URL` (PostgreSQL), `SESSION_SECRET`, and `ADMIN_TOKEN` (both 32+ characters in production).

### Health endpoint

`GET /api/health` returns:

- `200` when the database is reachable and integrity checks pass
- `503` when database connectivity or integrity fails
- Unauthenticated probes receive a minimal readiness body: `{ status, timestamp, driver }`
- Requests with a valid `X-Admin-Token` or admin session receive full diagnostics: driver, pool stats, integrity, foreign-key status, malformed session count, ledger invariant, connected sockets, memory, uptime, and load

The landing page presents an original, responsive game catalog with CSS-drawn game-specific cover artwork, category filters, and a search field. Search matches each card's visible name and description; `/` focuses the field when the player is not already typing in a form control. Category and search filters can be combined. The catalog reports the current number of matching cards and provides an empty state when there are no matches. The lobby also supports local email/password accounts, sign-in, and sign-out. Creating an account transfers the current anonymous demo-credit balance to that account; signing into an existing account loads its saved balance and active Blackjack hand. Accounts, progress, and achievements are stored in the same SQLite database.
Account progress includes every supported mode—Slots, Blackjack, Roulette, Coin Toss, Dice Roll, and Video Poker—so all completed rounds contribute consistently to play counts and the three-game exploration achievement.
Email is only used as a sign-in identifier. Passwords are securely hashed before being stored in the database; no plain-text passwords are saved. There is no email verification, password reset, or email delivery, so use a unique password and do not expose this demo to the public internet. The leaderboard only lists players who opted in, and displays their chosen name and best virtual-credit balance. The daily reward adds 100 virtual credits once per UTC day; it has no streak or wagering requirements. Achievements track play milestones and completing the Slots pattern puzzle, not wager volume. The puzzle's fixed demo-credit bonus is awarded only for a complete row or column. Sharing uses the browser's native share sheet when available, otherwise it copies a link.

### Role-based accounts and login identification

Sign-in supports either a username or an email address (`POST /api/auth/login` with `identifier` or `email`). Accounts carry a database `role` (`'user'` or `'admin'`), and all login forms exclude hardcoded demo credential autofill buttons. Passwords are stored as `scrypt` salt/hash pairs in SQLite.

### Demo accounts

The local SQLite database is seeded with three demo accounts so you can explore signed-in play without registering:

| Account | Username | Password | Role |
|---------|----------|----------|------|
| `admin@baja.local` | `admin` | `TJ 1 2 3 4 5 6 678` | admin |
| `rios@baja.local` | `rios` | `12345678` | admin |
| `test@baja.local` | `test` | `test` | user |

There is no separate `"demo/demo"` account. These accounts exist only in the local development database (`data/casino.db` by default) and are **disabled when `NODE_ENV=production`** — in production you must register your own account and configure `SESSION_SECRET` and `ADMIN_TOKEN` (32+ characters each). Passwords are stored as salted `scrypt` hashes; no plain-text credentials are saved. Use a unique password and do not expose this demo to the public internet.

To register your own account, use the Register page or `POST /api/auth/register` with a valid email, username, display name, and password (12–128 characters). Registering transfers the anonymous guest demo-credit balance to the new account; signing into an existing account loads its saved balance.

## Demo wallet integration

The signed-in wallet API remains available for controlled purchase-flow simulations, but it is intentionally not exposed in the lobby or player profile. It can add or remove 1–10,000 virtual credits through PayPal and bank transfer labels; no provider is contacted, no payment information is collected, no money changes hands, and credits cannot be redeemed. Removing credits simulates a withdrawal; it does not pay winnings. The last 20 simulations are persisted per account in SQLite, and replaying the same request ID does not apply an operation twice. Reload any separately open game-room tab to refresh its displayed balance. This is not a real payment integration or a foundation approved for real-money play.

## Client feedback and sound

The client uses a midnight-cobalt and electric cyan-blue neon lounge style, with sapphire/cobalt felt table surfaces, crisp ice-white typography, English default UI copy (with an optional `#lang-toggle` Spanish switcher in the main lounge), and visible virtual-credit disclaimers near play controls. Slots display a 5×3 or 5×4 symbol grid, 10–40 fixed paylines depending on the machine, and a 3×3 crossword-style bonus puzzle, with inline SVG cabinet artwork fallbacks so all 13 machines render cleanly without blank boxes. Controls give a brief visual press response, and the interface cue follows the saved sound preference. Reels begin in a short left-to-right cascade and keep moving until each stops, left to right in 300ms increments, with a short physical bounce and synthesized tick. A failed request cancels the animation; only server-reported symbols are shown as outcomes. Winning paylines and the top-box lights pulse gently for a few beats. The per-line wager and total payline cost are shown before each spin. Classic and cinematic reels are alternate presentations of Lucky Slots, not separate games. Fortune Wheel is an optional server-selected bonus. Catalog search and category filters can be combined and work without external assets. Other in-game feedback includes staggered Blackjack card deals and a dealer-card reveal, an orbiting roulette ball with speed-responsive pocket clicks, bouncing dice and coin animations, and a restrained coin-and-spark burst on wins. Motion and contrast respect `prefers-reduced-motion: reduce` and `prefers-contrast: more`.

The game room also includes a cinematic presentation layer with animated auroras, light beams, whole-page bonus impacts, falling neon sparks and coins, and an expanding depth-styled win halo. The high-bet reel presentation uses Babylon.js physically based materials, lighting, clear-coat frame surfaces and neon glow around winning lines. All symbol artwork is local. Bonus fanfares combine low-frequency impact, ascending synthesized tones, coin-like highlights, and optional dramatic voice without external audio files.

Full-screen takeovers run in a dedicated fixed canvas above every game rather than inside Phaser or Babylon. A central controller sequences comets, descending fire meteors, radial fireworks, shockwaves, trails and impact sparks, while an AnalyserNode makes visual glow respond to synthesized rocket whistles and filtered-noise explosions. Effects use adaptive device-pixel-ratio and particle caps, clean up automatically, respect Experience Lab intensity/music controls and reduced-motion preference, never block controls, and can be skipped with Escape.

The in-room **Experience Lab** adds three saved visual themes, an effect-intensity control, separate music and sound-effect switches, optional device haptics, high-contrast mode, and stereo audio panning. A local-session dashboard tracks rounds, wins, best payout, and session RTP, while a 5,000-credit showcase meter visualizes net wins only; neither feature changes bets, odds, or payouts. The meter and statistics reset with the browser session. A keyboard-accessible quick tour explains the unified machine, while the bonus vault provides a staged server-confirmed reveal without new randomness or player choices that could affect the server payout.

Sound is enabled by default unless the player previously turned it off; browsers require a user gesture before audio can start. The landing page and game room offer five original, locally synthesized tracks: Gold Lounge, Velvet Night, Midnight Keys, Arcade Lights, and Neon Nights. Tracks add rhythmic bass and percussion; in the game room the arrangement changes with the selected game, active play, and bonus reveals. The selected track and adjustable volume are shared and saved locally. The game room adds distinct cues for card deals and reveal, slot reels, roulette pockets, dice bounces, coin flips, wins, losses, and pushes. Confirmed puzzle and Fortune Wheel bonuses trigger a bass-and-coin fanfare alongside a brief neon-accented result panel. A wheel award is announced only when revealed; a 2× award means twice the line bet, not necessarily a net win. The game room's **Arcade voice** switch optionally adds an original, exaggerated on-device announcer for slot bonuses, Blackjack confrontations, Video Poker results, roulette hits, dice rolls, and coin tosses. It is off by default, saved locally, requires sound to be on, and selects only an on-device English browser voice. The 2× announcement includes a quieter spoken repeat as an echo-style effect; the browser's voice itself is not processed through an audio echo. If no local voice is available, the fanfare and visual result still work. Muting or setting volume to zero stops an active announcement; volume changes otherwise apply to the next announcement. Disabling sound fades out the ambience and stops its oscillators. Synthesized music and effects require no external audio files. Game feedback remains visible when sound is off, and reduced motion removes the decorative panel animation. These effects are presentation only: results and payouts continue to come from the server. The game uses virtual credits only and does not add real-money wagering or pressure-based play mechanics.

## Operator console

The operator console is available at `/admin`. All `/api/admin/*` endpoints require either an authenticated session whose account has `role === "admin"`, or a valid `ADMIN_TOKEN` (>= 32 characters) sent via the `X-Admin-Token` header. Unauthenticated requests return `401` and non-admin user sessions return `403`. Do not commit or share `ADMIN_TOKEN`.

The console shows connected Socket.IO clients, current wallet credits, and estimated maximum unsettled Blackjack and Video Poker payouts. These are virtual-credit exposure metrics, not real-money liabilities. It can change slot reel weights from 1 to 100 per symbol for both slot games; changes take effect immediately and are persisted in SQLite so they survive server restarts. Each payline pays 1×, 2×, or 3× the per-line stake for a left-to-right match of three, four, or five symbols. A complete row or column in the bonus grid pays one additional per-line stake for that match. Fortune Wheel Slots additionally triggers an independent wheel on 1 in 20 spins; its six equally likely awards are 1×, 2×, 3×, 5×, 8× and 10× the line bet. The server selects and settles the award once with the spin. With default weights, theoretical RTP is about 13.18% for Lucky Slots and 15.60% for Fortune Wheel Slots, assuming independent symbols. The dashboard updates both estimates when weights change; they are not guarantees of results.

## Test

```powershell
npm test
```

The automated suite checks static routes and game links, API validation and authorization, Socket.IO game flows, game rules and payouts, SQLite persistence and legacy-schema migrations, and transaction rollback behavior.

## Visual style guide

The shared UI palette, typography, spacing, icon, motion, and sound conventions are documented in [STYLE-GUIDE.md](./STYLE-GUIDE.md). Apply the same tokens to the main lounge, Phaser client, and operator console when adding interface elements.

## Security and scope

- Game outcomes are calculated on the server with Node's cryptographically secure, unbiased `crypto.randomInt`; client code cannot choose outcomes. The `src/rng/fairness.js` helper is a secure RNG, not a verifiable "provably fair" protocol (i.e., players cannot independently audit or verify the fairness of each outcome after the fact, as is possible with some cryptographic fairness systems).
- Blackjack cards are dealt from a shuffled 52-card server-side deck. The dealer hole card stays hidden until the hand resolves; hand totals, bust checks, dealer draws, and payouts remain server-side.
- Slots use a weighted server-side symbol strip and an independent row/column pattern bonus in `src/rng/slots.js`. Classic machines use a 5×3 grid with 10 or 15 paylines; the variance machine (`neon-royale`) uses a 5×4 grid with 40 paylines and stacked wilds. The browser only renders the returned grid and bonus results. The server caps each slot line bet at 10 credits.
- Dice Roll selects one of six outcomes with the server's secure RNG; the browser animation only displays the server response.
- Phaser 4 handles table presentation, while Babylon.js 9 handles the optional WebGL 3D reel presentation. Neither renderer chooses results, calculates hand totals or payouts, or manages credits; server responses determine displayed outcomes and balances. Roulette outcome generation and payouts remain in the existing server game engine.
- The client uses CSS effects, Phaser tweens and restrained particles, plus optional synthesized lounge music, interface/game cues, and room tone via the browser Web Audio API. Audio starts after a browser-permitted user gesture; turning sound off fades out the ambience and stops its melody scheduler and oscillators. Reduced-motion preferences disable decorative animation. There are no external audio, image, video, or CDN assets.
- The server validates game names, bet sizes, and game-specific choices. Bets are whole virtual credits; non-slot plays are capped at 100 credits and slot line bets at 10 credits (payline count varies by machine: 10 or 15 for classic 5×3, 40 for the 5×4 variance machine).
- Sessions use a random, one-year HttpOnly, SameSite cookie. Socket connections require an active database session and same-origin handshake; the app applies restrictive browser security headers, request-size limits, and a per-session rate limit.
- **This project is intended for local demo use only. Do not expose it to the public internet, as it lacks the security, authentication, and operational controls required for production environments.**
- SQLite transactions persist wallet changes and active Blackjack state atomically. Production wallets still need authenticated accounts, operational backups, and appropriate security and compliance controls.
- This is a local demo, not a production gambling or payments platform. It has no deposits, cash-outs, or real-money wagering. Accounts and balances are local to this database; do not expose it to the public internet as-is.
- Blackjack supports deal, hit, stand, one split, and double down. The dealer draws to 17; split Aces receive one card each, and re-splitting is not implemented.
- Video Poker uses a shuffled 52-card deck and a server-side hold/draw and payout flow. The maximum royal-flush payout is 250x the bet.
- Admin controls are disabled unless `ADMIN_TOKEN` is configured. Operator settings—including mode, maintenance state, paused games, banners, promo deals, support tickets, and validated 1–100 slot reel weights—persist in SQLite across restarts; protect the token and do not expose this local demo to the public internet.
