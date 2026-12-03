# Console design system — extracted from the 1920 console set + coded registry

**Status:** authoritative for `apps/platform` (the customer-visible Platform Console).
**Sources:** `IIXHbMP5woZS4O0niwMh` (1920 console screens), `tBykTs0T1H8rfLTkqb7y` (1440 management screens), and
`Pm8OPC1phTS2h0BRASEg` (coded registry). Marketing is a separate system — see `marketing-design-system.md`.
**Distinct from the Operator Console**, which is dark and internal-only (`components/operations/operator-console.module.css`).

## 1. What the frames settle

- Light application UI. Canvas white, section alternation `slate-50`, one ink (`#0b1437`), one accent (`indigo-600`).
- Fixed left rail ~190 px, carrying three facts before navigation: `ORGANIZATION`, `WORKSPACE`, `ENVIRONMENT`.
  This is a security boundary made visible, not decoration — keep it on every screen.
- Top bar: breadcrumb → environment tabs (`Production / Staging / Sandbox`) → global search → `Docs` → `Marketplace` → bell.
- Page header: title, one scope sentence, a live status pill, and a time window. Never a hero, never marketing copy.
- KPI strip: 4–6 tiles, each `label / figure / delta / sparkline`. The figure is `text-3xl` ink, the label is 11 px
  uppercase mono, the delta is small and quiet.
- **Panels carry the machine key** in a slate header bar: `CONNECTIONS HEALTH` + owning module on the left, an action on
  the right. Same convention as marketing — one design language across both products.
- Density: 12–13 px in tables, 14 px body, 24 px section gaps. Row height ~34 px.

## 2. Tokens

| Token | Value | Use |
| --- | --- | --- |
| `ink` | `#0b1437` | Headings, figures, dark panels |
| `canvas` | white | Content |
| `canvas-alt` | `#f8fafc` (`slate-50`) | Rail, panel headers, alternating bands |
| `rule` | `#e2e8f0` (`slate-200`) | Every border |
| `rule-soft` | `#f1f5f9` (`slate-100`) | Table row dividers |
| `body` | `#475569` | Body copy |
| `muted` | `#64748b` | Labels, mono keys |
| `faint` | `#94a3b8` | Timestamps, captions |
| `accent` | `#4f46e5` | Active nav, primary action, links |
| `accent-surface` | `#eef2ff` | Selected nav item, verified chip |
| `rule-accent` | `#e0e7ff` | Chip border |
| `accent-strong` | `#4338ca` | Chip text |

Type: Inter (400/500/600/700) + JetBrains Mono (400/500) for keys, ids, `as_of`, counts. Radii 8 (inputs, buttons),
12 (tiles), 16 (panels). One shadow level (`shadow-sm`). Focus: `0 0 0 4px #e0e7ff` + 2 px accent border.

## 3. The three states every figure must carry

The console shows operational claims, so every number is labelled:

| State | Meaning | Treatment |
| --- | --- | --- |
| **Read** | Served from a committed inventory or a live contract | plain figure |
| **Declared** | Present in configuration, not observed at runtime | figure + `declared` chip |
| **Not measured** | No contract exists | `—` + the contract name that would fill it |

Never render a figure that is neither read nor declared. Never render a delta without a period.

## 4. Components

1. `ConsoleRail` — org/workspace/environment facts, grouped nav, product principle pinned at the bottom, operator identity.
2. `EnvironmentTabs` — Production / Staging / Sandbox, read-only in this build (no switching until the Gateway exposes it).
3. `PageHeader` — title, scope line, status pill, time window.
4. `KpiTile` — label, figure, delta, optional sparkline, state chip.
5. `Panel` — slate header bar with `snake_case` key + owner + action; body; optional footer bar.
6. `DataTable` — 11–13 px, hairline rows, first column carries the name and a mono id underneath.
7. `StateChip` — the three-word vocabulary above.
8. `Ladder` — the availability rail (declared → discovered → deployed → bound → authenticated → executable → verified),
   carried over from the Operator Console so the two surfaces speak the same language.
9. `EmptyContract` — the honest panel for a screen with no backend: names the contract, renders nothing.

## 5. The PLT-vs-ARC decision

Every platform screen exists twice: current `PLT-*` and `ARC-*` v1, and the current one is 4–24% *smaller* while the
marketing pages moved the other way. Decision taken here: **build the current `PLT-*` structure, but restore the
density the v1 archive shows** — the rail facts, the KPI deltas, the panel footers. Treat `ARC-*` as a content checklist,
not as a file to copy. If a `PLT-*` screen is missing a panel that `ARC-*` has, that panel is missing from the design,
not deliberately removed.

## 6. Route map (frame → existing route → action)

| Frame | Route today | Action |
| --- | --- | --- |
| PLT-HOME-001 Platform Overview | `/` (ConsoleHome) | keep; `/control-plane` carries the wired control-plane read (`/overview` is a retired URL that redirects to `/`) |
| PLT-INT-001 Integration Manager | `/integrate`, `/integrate/hosts`, `/connections`, `/connectors` | merge four routes into one screen |
| PLT-RTE-001 Routes & Mapping | `/integrate/connection-health`, `/configure/mappings` | one screen |
| PLT-CFG-001 Configuration Manager | `/configuration`, `/configure/*` | `/configuration` becomes the screen |
| PLT-CAP-001 Capability Fabric & MCP Pool | `/capabilities`, `/capabilities/mcp-pool` | one screen |
| PLT-MCP-001 / PLT-CON-001 / PLT-PKG-001 | `/capabilities/mcp-marketplace`, `/integrate/marketplace`, `/extensions` | three marketplace screens |
| PLT-HST-001 Connected AI Hosts | `/hosts` (redirects to `/integrate/hosts`) | own route |
| PLT-ORG-001 Organization & Workspaces | `/admin/organizations`, `/admin/workspaces` | one screen, two tabs |
| PLT-ACT-001 Activation Manager | `/activation`, `/integrate/activate` | one screen |
| PLT-SFS-001…023 Spine Fabric | `/spine`, `/context/*`, `/memory` | 15 screens; six routes today |
| ADM-CT-001 Control Tower | `/admin` | stub — needs design |
| AI-TWN-001/002, AI-CNV-001/002, AI-AGT-001/002 | `apps/agentic-home` (no host) | build the shell first |
| WB-SHELL-001 + WB-* | none | **not designed** — 6 KB placeholder only |

## 7. Wiring rules

- A screen reads through `lib/services/*` Gateway clients or a committed inventory in `lib/**/**.generated.*`. It never
  invents a number and never calls a provider directly.
- Anything not served renders `EmptyContract` with the contract name — never a zero, never a spinner that resolves to
  nothing.
- Role gate on the server (`getViewer`), never in the client. Internal-control surfaces admit `admin` and `operator`.
- `SAMPLE DATA` chips on anything illustrative; the console must label samples exactly as the marketing site does.
