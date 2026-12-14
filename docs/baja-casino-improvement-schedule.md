# Baja Casino Improvement Schedule

Status date: December 14, 2026

## Current Live Status

- `/api/health` reports SQLite integrity (`WAL`, foreign keys, `malformedState: 0`) and returns `200 OK`.
- The Slots Club (13 machines) and Table Room (8 table & quick-play modes) are served with the unified bluish-neon theme.
- Railway configuration (`railway.json`) specifies `numReplicas: 1`, `overlapSeconds: 0`, `startCommand: "npm run start"`, and `healthcheckPath: "/api/health"`.
- `www.baja-casino.com` should be verified in Cloudflare and Railway domain configuration before any public launch.

## Priority 0: Infrastructure and Deployment

1. Keep production deployed from `main` with zero-deploy overlap.
2. Use one replica for the current stateful SQLite-style prototype.
3. Configure persistent storage before enabling production authentication or database writes.
4. Keep the Node runtime and native dependencies on a compatible version.
5. Verify Cloudflare Full SSL mode, HTTPS redirects, WebSocket routing, and `/socket.io/*` cache bypass.
6. Verify all Railway custom-domain ownership and certificate records.

## Priority 1: Security

1. Remove demo or seeded credentials from public deployment instructions.
2. Require a secure administrator token and protect all admin routes.
3. Add email verification and password recovery before exposing accounts publicly.
4. Review session cookies, proxy trust, rate limits, CSP, CORS, and origin checks.
5. Remove or isolate any payment-labeled API that does not process real payments.
6. Add targeted security tests for authentication, admin access, and Socket.IO events.

## Priority 2: Product and Brand

1. **Completed:** Unified midnight cobalt & cyan-blue neon theme across Lounge, Slots Club, Table Room, Wallet, Login, Welcome, and Admin.
2. **Completed:** Defaulted UI strings to consistent English (`BajaI18n.getStoredLang() === "en"`) with an optional `#lang-toggle` Spanish switcher in the main lounge.
3. Add required trust pages: About, Terms, Privacy, Responsible Play, and Support before any public release.
4. **Completed:** Virtual-credit disclaimers (`Virtual credits only · Demo play with no real-money risk.`) displayed near play controls.

## Priority 3: Game Economy

1. Rebalance slot and wheel payout settings to match the intended RTP.
2. **Completed:** Persist operator-adjustable game settings safely across restarts (mode, maintenance, disabled games, banners, promo deals, support tickets, and validated `1–100` slot reel weights are stored in SQLite `operator_config` / operator tables and validated on reload).
3. **Completed:** Added deterministic and integration test coverage (`113` tests passing across 17 test files, including guest `/api/play` and SQLite rollback checks).
4. **Completed:** Added `jungle-slots` (Jungle Temple Riches), `norse-slots` (Asgard Thunder Reels), and `neon-royale` (Neon Royale Jackpot) with SVG cabinet fallbacks across all 13 machines.
5. Verify starting balances and reload behavior with focused gameplay tests.

## Priority 4: Performance

1. Measure Core Web Vitals on mobile and desktop.
2. Split large standalone game pages where appropriate.
3. Optimize 3D asset loading and canvas pixel scaling.
4. Add cache rules for static assets and bypass caching for API and Socket.IO traffic.

## Priority 5: Legal and Launch Readiness

1. Perform a legal review for Mexican and Baja California requirements.
2. Confirm that all gameplay uses virtual credits and is clearly entertainment-only.
3. Complete an accessibility and responsible-play review.
4. Run load, reconnect, mobile, and failure-mode testing before launch.
5. Verify backup, restore, and rollback procedures.

## Release Sequence

1. Confirm the apex domain and health endpoint.
2. Repair `www` DNS or redirect routing.
3. Harden and test authentication and database persistence.
4. Finish legal and trust pages.
5. Balance game economy and test payouts.
6. Optimize performance and complete production launch checks.
