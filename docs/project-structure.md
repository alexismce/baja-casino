# Lucky Lounge Project Structure

```text
baja-casino/
├── server.js                      # HTTP + Socket.IO server entry point
├── package.json                   # Node >=22 engine, scripts, and dependencies
├── railway.json                   # Railway build and single-replica deployment config
├── public/                        # Lounge, Slots Club, Wallet, Login, Admin, Welcome pages
│   ├── index.html / app.js / styles.css
│   ├── slots-club.html / slots-club.js / slots-club.css / slots-themes.css
│   ├── slots-sfx.js / slots-particles.js
│   ├── lounge-shell.js / lounge-theme.css / shared-nav.css / loading.css
│   ├── i18n.js / soundtracks.js / lobby-ambience.js
│   ├── login.html / login.js / login.css
│   ├── wallet.html / wallet.js / wallet.css
│   ├── admin.html / admin.js / admin.css
│   └── welcome.html / welcome.js / welcome.css
├── client/                        # Phaser 4 & Babylon.js Table Room client
│   ├── index.html / app.js / styles.css
│   ├── lounge-tables.css / slots-layout.css
│   ├── artifacts.js / bonus-audio.js / fx-controller.js
│   ├── slot-presentation.js / slots-3d.js
│   └── assets/                    # Local SVG symbols and OGG audio effects
├── src/                           # Server-authoritative backend & assets
│   ├── app.js                     # Route registry, middleware, Socket.IO wiring
│   ├── config.js                  # Shared server constants & achievements
│   ├── events.js                  # Live lobby broadcast events
│   ├── session-store.js           # SQLite (WAL) accounts, sessions, wallets, receipts
│   ├── operator-controls.js       # SQLite-persisted operator config, tickets, reel weights
│   ├── auth.js                    # Scrypt password hashing and validation
│   ├── games.js / blackjack.js / table-games.js / video-poker.js
│   ├── application/game-idempotency.js
│   ├── game/service.js            # Play validation & orchestration helpers
│   ├── http/                      # admin-routes.js, api-routes.js, static-routes.js
│   ├── realtime/game-sockets.js
│   ├── rng/                       # fairness.js, slots.js (13 machines & paytables)
│   └── assets/images/             # Cabinet JPEGs, SVGs, and lounge artwork
├── tests/                         # Node built-in test runner suites (17 test files)
└── docs/                          # Project docs, visual audit, catalog, and schedule
```

## Ownership rules

- `public/lounge-theme.css`, `public/shared-nav.css`, and `public/lounge-shell.js` own the shared bluish-neon design tokens, 3-zone navigation bar, currency/balance pill, and `auth-loading` / `data-auth-only` visibility rules.
- `public/index.html` and `public/app.js` own the main lounge catalog and 13-cabinet showcase strip.
- `public/slots-club.html` and `public/slots-club.js` own the 13-machine Slots Club interface, SVG cabinet fallbacks, payline previews, and bonus wheel animations.
- `client/index.html` and `client/app.js` own the Phaser 4 Table Room gallery and stage views across all 8 table & quick-play modes.
- `src/http/*`, `src/game/service.js`, `src/realtime/game-sockets.js`, and `src/session-store.js` own server-authoritative game state, SQLite transactions, idempotency, and security checks.

## Adding a slot or table game

1. Register server rules/paytables in `src/rng/slots.js` (slots) or `src/table-games.js` / `src/games.js` (tables), and validate in `src/game/service.js`.
2. Add any new static artwork routes in `src/app.js` (`staticFiles` map) and inline SVG fallback metadata in `public/slots-club.js` / `public/app.js`.
3. Add client presentation in `public/slots-club.js` (Slots Club) or `client/app.js` (Table Room).
4. Add virtual-credit disclaimers (`Virtual credits only · Demo play with no real-money risk.`) and avoid real-money wagering labels.
5. Add unit/integration assertions in `tests/`.

