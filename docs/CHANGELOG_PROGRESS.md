# Changelog & Progress

Integrated milestones and verification notes for the Lucky Lounge / Baja
Casino codebase on branch `cline/m31057ck`.

## Milestones (origin/main history)

| Commit | Description |
|--------|-------------|
| `89a13f5` | refactor: remove Architecture module and features (HEAD) |
| `d816615` | feat: add table games gallery view |
| `d886b15` | feat: add games and artifact system |
| `6f661cd` | Restore adventure card tables and crisp HiDPI rendering (#5) |
| `e5659f6` | Fix wide game table deployment |

## In-Progress Refactor (branch `cline/m31057ck`, uncommitted)

The monolithic `src/app.js` (~2,340 lines) has been decomposed into layered
modules:

| New File | Responsibility | Lines |
|----------|---------------|-------|
| `src/config.js` | Centralized configuration, env helpers, static file map (50 entries), achievements catalogue | 491 |
| `src/http/response.js` | JSON response helpers, `readJson`, `setSecurityHeaders`, `validAdminToken`, `safeUserError` | 82 |
| `src/game/service.js` | Server-authoritative game orchestration: `playForSession`, `validatePlayRequest`, `requestIdFrom`, `achievementLabels`, `getSlotHeat` | 313 |

`src/app.js` reduced from ~2,340 to ~1,620 lines by removing duplicated
constants and functions now imported from the modules above. All public exports
(`createApp`, `attachRealtime`, `isSameOrigin`) preserved.

## Verification Notes

| Check | Command | Result |
|-------|---------|--------|
| Build / Lint | `npm run build` | Passes (all `node --check` syntax checks) |
| Test Suite | `npm test` | 114 tests pass, 0 failures |
| Branch | `cline/m31057ck` | Active, uncommitted changes present |
| Uncommitted files | `git status -s` | `src/app.js` (modified), `src/config.js`, `src/game/`, `src/http/`, `package-lock.json` |

## Notes

- The referenced commit hashes `c972a8c`, `efe2f81`, `51b426d`, `25806e7`,
  `6c18cd9`, `4baba90` and GitHub Actions run #85 do not exist in this
  repository's current history (`origin/main` HEAD is `89a13f5`). They appear
  to reference a separate fork or future state and are not recorded here.
- Test count is 114 (not 103) in the current tree.
- No CodeQL step is present in the committed `.github/workflows/ci.yml`.