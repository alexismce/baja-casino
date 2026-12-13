# TODO — Lucky Lounge / Baja Casino

Actionable checklist grouped by Priority. File targets reference `/workspace`.

---

## P0 — CI / Annotations & Verification

| # | Task | File Targets | Owner / Scope | Verification Criteria |
|---|------|-------------|---------------|----------------------|
| P0-1 | Inspect the 1 warning annotation on GitHub Actions workflow run #85 and resolve root cause | `.github/workflows/ci.yml` | CI / infra | Run #85 shows 0 warnings/annotations |
| P0-2 | Confirm `npm run lint` passes with 0 syntax errors across all entry points | `package.json` (lint script), all `src/`, `public/`, `client/` JS | Dev | `npm run build` exits 0 |
| P0-3 | Confirm full test suite passes with 0 failures | `tests/`, `test/` | Dev | `npm test`: pass = 114 (current), fail = 0 |
| P0-4 | Restart local server on `PORT=3999` and verify 200 OK on key routes | `server.js` | Dev/QA | `curl -I http://0.0.0.0:3999/` → 200; same for `/slots-club`, `/table-room`, `/shared-nav.css`, `/lounge-theme.css` |
| P0-5 | Commit the in-progress refactor (`src/config.js`, `src/http/`, `src/game/service.js`, `src/app.js`) to branch `cline/m31057ck` | `src/` | Dev | `git status -s` clean on branch; `git log` shows refactor commit |

---

## P1 — /table-room Neon Unification & Zoom-Out Framing

| # | Task | File Targets | Owner / Scope | Verification Criteria |
|---|------|-------------|---------------|----------------------|
| P1-1 | Shift `client/lounge-tables.css` surfaces to bluish-neon dark glass (`#091220` / `#0f1522`, `backdrop-filter: blur(10px)`) | `client/lounge-tables.css` | Frontend | Table room renders with midnight slate background, cyan borders |
| P1-2 | Replace warm gold (`#eab308`, `#d8b66d`) header/filter accents with cyan/ice-blue (`#5eead4`, `#38bdf8`) | `client/lounge-tables.css`, `public/shared-nav.css` | Frontend | Filter pills and header borders are cyan, not brass |
| P1-3 | Widen Table Games Gallery from narrow centered framing to full-bleed over "WIN BIG, HAVE FUN!" backdrop | `client/index.html`, `client/styles.css`, `client/lounge-tables.css` | Frontend | Gallery uses full viewport width; no excessive side margins |
| P1-4 | Unstack filter controls on wide viewports (horizontal layout instead of stacked) | `client/styles.css`, `client/lounge-tables.css` | Frontend | Filter controls display in a row on screens > 780px |
| P1-5 | Preserve DOM IDs, routes, and test assertions (`class="demo-badge">DEMO`, `.table-gallery-grid`, mobile wide-stage `720:440`) | All CSS + HTML + tests | Frontend | `npm test` still 114 pass / 0 fail after theme changes |
| P1-6 | Ensure `public/shared-nav.css` and `public/lounge-theme.css` cascade cleanly on `/`, `/slots-club`, `/table-room` without stale rules winning | `public/shared-nav.css`, `public/lounge-theme.css` | Frontend | All three routes load correct CSS; no overridden/duplicate rules |

---

## P2 — Slots Cabinet Reel Polish

| # | Task | File Targets | Owner / Scope | Verification Criteria |
|---|------|-------------|---------------|----------------------|
| P2-1 | Verify reel symbol cropping/contrast on Lucky Slots cabinet | `public/slots-club.css`, `public/styles.css` | Frontend/QA | Symbols fully visible in reel cells; adequate contrast |
| P2-2 | Remove residual emerald/dark tint around cabinet/header borders | `public/slots-club.css` | Frontend | Cabinet borders use cyan/ice-blue, not emerald/gold |
| P2-3 | Confirm jackpot ticker accents use crisp cyan/ice-blue | `public/slots-club.css` | Frontend | Ticker accents are `#5eead4` / `#38bdf8` |

---

## P3 — Docs & Release Hygiene

| # | Task | File Targets | Owner / Scope | Verification Criteria |
|---|------|-------------|---------------|----------------------|
| P3-1 | Create `docs/PROJECT_OVERVIEW.md` (architecture, routes, tech stack, CI) | `docs/PROJECT_OVERVIEW.md` | Docs | File exists; routes match `server.js` + `src/app.js` |
| P3-2 | Create `docs/CHANGELOG_PROGRESS.md` (milestones + verification) | `docs/CHANGELOG_PROGRESS.md` | Docs | File exists; commit history reflected |
| P3-3 | Create `docs/KNOWN_ISSUES_AND_VISUAL_AUDIT.md` (CI + screenshot findings) | `docs/KNOWN_ISSUES_AND_VISUAL_AUDIT.md` | Docs | File exists; screenshots 1–3 documented |
| P3-4 | Create `docs/TODO.md` (this file, prioritized checklist) | `docs/TODO.md` | Docs | File exists; P0–P3 groups present |
| P3-5 | Run `git status -s` and `npm run lint` to confirm docs introduce no tree/syntax issues | `docs/`, root | Docs | `git status -s` shows only intended new files; `npm run build` exits 0 |

---

## Definition of Done

- [ ] P0-1 through P0-5 complete
- [ ] P1-1 through P1-6 complete with theme verified on `/`, `/slots-club`, `/table-room`
- [ ] P2-1 through P2-3 complete
- [ ] P3-1 through P3-5 complete
- [ ] `npm test` → 114 pass / 0 fail
- [ ] `npm run build` → exits 0
- [ ] All changes committed to `cline/m31057ck` (not `main`)