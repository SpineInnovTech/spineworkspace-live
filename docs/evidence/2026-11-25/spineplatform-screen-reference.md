# SpinePlatform screen reference map (batch 2026-11-25)

**Purpose:** Tie `apps/platform` UX (S001–S400 catalog) to the **SpineInnovTech/SpinePlatform** reference repo and the uploaded `SpinePlatform-main-2` archive.

## Canonical references

| Layer | Location | Use for Console work |
| --- | --- | --- |
| Org repo | [SpineInnovTech/SpinePlatform](https://github.com/SpineInnovTech/SpinePlatform) | Figma Make app, screen inventory, workbench manifest |
| Screen inventory (verified) | `docs/platform-screen-inventory.md` | Per-screen status: Figma Make vs `spineworkspace-live` `apps/platform` |
| S026 / Platform Home (fixture) | `apps/platform` — `PLATFORM_HOME_IDS`, `platform-home-*` | Implemented Console home; KPI strip + right rail |
| S026 (HTML catalog) | `apps/platform/lib/spine-screen-catalog/screen-registry.json` → `platform__s026__platform-home.html` | Layout reference in artifact tree |
| Figma Make home analogue | `src/App.tsx` → `PlatformOverview` | Interaction patterns (not wired to Gateway) |
| Workbench manifest | `docs/canonical-updates/2026-11-15/registry/reference-workbench-manifest.generated.md` | Platform-screen opens from domain workbench |

## Matrix excerpt (from `platform-screen-inventory.md` §1.6)

Console routes in **this** repo that map to spec screens the reference doc already traces:

- **Home / S026:** `/` — Board overview, KPI strip, activation hub layout
- **Integrate:** `/integrate`, `/integrate/marketplace`, connection detail — compare to Figma Make `IntegrationManager` (placeholder there; **Wired** here)
- **Govern / S233:** `/govern/approvals`, `/govern/approvals/[planId]` — compare to unreachable `ApprovalGate` in Figma Make Console surface

## Local archive (user upload)

Extracted at agent reference path: `/agent/repos/spineplatform-ref/SpinePlatform-main-2/` (not committed). Use for offline diff against `screen-registry.json` and `platform-screen-inventory.md`.

## Proof

- `Proof: n/a — design reference mapping; no runtime change from this doc alone`
- `Trace: SPINE-UI`
- Browser D/V: `pnpm exec playwright test --config tests/playwright/platform-console.config.ts` — 5/5 pass (`15-platform-console-local-proofs.ui.ts`, fixture session + mock gateway)