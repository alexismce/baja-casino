# Known Issues & Visual Audit

## CI / Runtime Issues

| ID | Issue | Scope | Status |
|----|-------|-------|--------|
| CI-1 | Historical Node 22 socket/timer hang risk on long `npm test` runs | Test suite | Monitoring |
| CI-2 | Codespaces requires `0.0.0.0:3999` port-forwarding for local server access | Development | Known workaround |
| CI-3 | One warning annotation present on GitHub Actions workflow run #85 (referenced state; not present in current `origin/main` CI) | CI workflow | Inspect run #85 |
| CI-4 | No CodeQL step in committed `.github/workflows/ci.yml` | CI | Recommended addition |

## Screenshot Findings

### Screenshot 1 — Lucky Slots Cabinet

- **Reel symbol cropping/contrast**: Verify that reel symbols are fully visible within their cells; some symbols may be partially cropped at reel boundaries.
- **Residual emerald/dark tint**: Cabinet and header borders still carry emerald (`#10b981`) / dark green (`#0f1522`) tones that diverge from the target bluish-neon palette (`#091220`, `#5eead4`, `#38bdf8`).

### Screenshot 2 — Table Games Gallery (normal view)

- **Warm gold header border**: Header borders use warm gold/brass tones (`#eab308`, `#d8b66d`) instead of the target cyan/ice-blue (`#5eead4`, `#38bdf8`).
- **Card/filter accents**: Filter pill and active-state accents remain brass/gold rather than crisp cyan/ice-blue.

### Screenshot 3 — Table Games Gallery (zoomed-out view)

- **Narrow centered gallery framing**: Gallery is centered with narrow width over the full-bleed "WIN BIG, HAVE FUN!" backdrop, leaving large unused side areas.
- **Stacked/compressed filter controls**: Filter controls stack vertically on wider viewports where they could sit horizontally.

## Theme Delta (Current vs Target)

| Token | Current (emerald/gold) | Target (bluish-neon dark glass) |
|-------|----------------------|----------------------------------|
| Page background | `#080e0c` / `#0f1522` | `rgba(9, 18, 32, 0.86)` / `rgba(6, 12, 22, 0.94)` |
| Panel/glass surface | `rgba(16, 26, 23, 0.9)` | `backdrop-filter: blur(10px)` on dark slate |
| Border / divider | Brass `rgba(232, 201, 129, 0.36)` | Cyan `#5eead4` / `#38bdf8` |
| Active filter pill | Brass gradient | Cyan/ice-blue `rgba(94, 234, 212, 0.35)` |
| Hover glow | Brass/gold | Cyan/ice-blue |

Files affected by theme: `public/lounge-theme.css`, `public/shared-nav.css`,
`public/slots-club.css`, `public/styles.css`, `client/styles.css`,
`client/lounge-tables.css`.