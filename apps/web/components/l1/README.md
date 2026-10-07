# L1 department layer (`components/l1`)

L1 is the **implementation layer** for department workbenches — not a single `l1/domain` folder. Each sub-domain is a top-level directory:

```
components/l1/<domain>/
  views/*.tsx          # routable surfaces (canonical import via domain-views shims)
  *-workbench.tsx      # department shell / tabs
  *-views.tsx          # bundled donor components
  *-data.ts            # fixtures / hydration helpers
  dashboard.tsx        # legacy entry surfaces
```

## Relationship to other trees

| Layer | Path | Role |
|--------|------|------|
| **Canonical view imports** | `components/domain-views/<pkg>/views/` | SSOT import path; re-exports L1 until migration completes |
| **Projection adapters** | `components/domain-views/<pkg>/*-adapter.tsx` | `DomainViewAdapter` + donor runtime bindings |
| **Spine projections** | `lib/projection-registry/` | Manifests, view-bindings, canvas, Twin, pipelines |
| **IW shell** | `components/iw/` | Common sidebar: Home, My Work, Communications, Personal, Work (role SSOT), Platform (incl. Administration, Admin, Paywall) — `iw/config/nav.ts` |
| **Platform app** | `apps/platform/` | Integration Manager, marketplace, governance, admin APIs |

## Work (domain view modules in sidebar)

- **Work** section lists every `domain-views/<domain>/views/*` module for the role (e.g. Account 360, CS Today, …).
- Each row opens `DomainWorkSidebarView` (truth + canvas), not a generic workbench shell.
- **View (truth)** — L1/domain-views surfaces over canonical Spine entities and work state (tables, boards, dashboards).
- **Canvas (context)** — Coda-like manifest blocks + spatial context (`iw/views/iw-work-canvas-panel.tsx`); grows with compose, memory, and Twin — not a second sidebar destination.
- **View 1 … View N** = modules in `domain-views/<domain>/views/*.tsx` (`DOMAIN_VIEWS_SSOT`), e.g.
  `account-success/views/cs-today-view.tsx`, `account-360-view.tsx`, … — **one sidebar row per module**, not ordinal labels.
- SSOT sync also emits `domain-view-ssot-loaders.generated.tsx` (runtime fallback) and `domain-views-catalog.ts`.
- Route supplements in `domain-route-manifest.ts` extend authorized routes; IW **Work** nav lists SSOT modules only (`work-surface-index.ts`).
- SSOT view ids ↔ Spine manifest ids: `domain-view-spine-bridge.ts` (Canvas tab uses manifest ids).

Regenerate: `node scripts/sync-domain-views-ssot.mjs` (or `pnpm sync:domain-views` from repo root when defined).
