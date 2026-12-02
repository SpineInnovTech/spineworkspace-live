# Master Screen Registry (`config/screens/`)

One registry for every screen in Spine Workspace: seven shared applications, the shared application shell, the
13 domain Human Workbenches, screen states and cross-application journeys. It is the founder's target inventory
(2026-12-02, ADR-2026-12-02-02) connected to evidence: UX Pilot designs, page files and page contracts. It is the
single screen ID scheme for Figma, UX Pilot, Lovable and frontend engineering.

Report: [`docs/frontend/screen-registry.md`](../../docs/frontend/screen-registry.md), generated, never edited.

## Files

| File | Holds |
| --- | --- |
| `applications.yaml` | Applications, UX Pilot design additions, shared shell, screen states, journeys |
| `mkt.yaml`, `auth.yaml`, `plt.yaml`, `fab.yaml`, `ai.yaml`, `adm.yaml`, `doc.yaml` | Each application's navigation groups and screens |
| `wb.yaml` | Common Human Workbench screens and the 296 domain-specific screens |

## IDs

- `<APP>-<GROUP>-<SCREEN>`, derived from the names, for example `PLT-INTEGRATION-MANAGER-CONNECTION-HEALTH`.
- The founder's explicit IDs where given: `AUTH-01`…`AUTH-20`, `ONB-01`…`ONB-33`, `MKT-D01`…`MKT-D13`.
- Domain screens: `WB-<domain>-<SCREEN>`, for example `WB-D04-ACCOUNT360`.
- `SHELL-*`, `STATE-*`, `JRN-*` for shell components, states and journeys.

Renaming a screen or group changes its ID; keep names stable once a screen has a design or a page.

Older schemes are cross-referenced, not replaced: UX Pilot frame codes (`PLT-HOME-001`) in `designs`, page
contracts (`PL01`…`PL42`) in `contracts`. The S001–S400 catalog in `apps/admin/src/lib/spine-screen-catalog/` is
not yet cross-referenced.

## Evidence fields (per group, or per screen where given)

| Field | Meaning | Checked against |
| --- | --- | --- |
| `designs` | UX Pilot designs of record | Frame codes in `docs/design/master-design-freeze/README.md`, or `designAdditions` |
| `candidates` | UX Pilot screens outside the freeze, by name | Not checkable by ID; never counts as designed |
| `routes` / `route` | Page files that exist today in `implementedIn` | The app's `app/` tree |
| `elsewhere` | Page files in another application | That app's `app/` tree |
| `targetRoute` | A proposed route, not yet evidence | Reported as present, dynamic or absent |
| `contracts` | PL page contracts | `docs/build-prompts/platform-page-manifest.json` |

Every cited design, route and contract must exist, or the check fails. Binding, authenticated test and deployment
stay `pending-verification` until a check can prove them; nothing here marks a screen complete.

## Commands

```bash
node scripts/screens/registry.mjs --write   # validate and regenerate the report
node scripts/screens/registry.mjs           # validate and confirm the report is current (CI)
node scripts/screens/registry.mjs --json    # the registry as JSON
```
