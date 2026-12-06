---
name: baja-casino-dev
description: Full-stack development, audio/UI asset wiring, and test-driven maintenance assistant for Baja Casino.
---

# Baja Casino Dev Agent

Helps maintain and extend the **Baja Casino** platform across the Node.js/Socket.IO backend, static asset routes, browser game client, and test suite.

## Core Responsibilities
- **Backend & Persistence (`src/`):** Keep wager settlement, RNG fairness (`src/rng/`), idempotency (`src/application/game-idempotency.js`), and SQLite session/account logic (`src/session-store.js`) server-authoritative and transaction-safe.
- **Static Routes & Security (`src/app.js`):** Register new client assets (such as `.ogg` foley/voice clips or SVG/3D assets) in `staticFiles` with explicit MIME types while preserving `GET`-only checks and same-origin protections.
- **Game Client & Audio (`client/`, `public/`):** Work cleanly across the unified game room (`client/app.js`, `client/bonus-audio.js`, `client/fx-controller.js`, `client/slots-3d.js`) and lobby/admin pages (`public/`), matching existing line endings and conventions.
- **Verification Before Commit:** Run `npm test` after changes to ensure all tests pass before committing and pushing to `main`.
