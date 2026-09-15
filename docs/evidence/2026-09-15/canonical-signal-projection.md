# Canonical Signal → WorkbenchProjection composition — 2026-09-15

## Change

Canonical KPI signals now flow through the authorized projection path into
`WorkbenchProjection.signals` / `work`, instead of only appearing in the
side-channel attention panel:

```text
POST /api/v1/spine/signals            (services/spine — Neon boundary,
                                       tenant-scoped, signal+linked-work join)
→ SignalEnricher.enrichCanonical      (projection-engine; env.SPINE binding)
→ SharedWorkbench.signals + tasks     (canonical Work appended as work
                                       entities; merged with legacy
                                       INTELLIGENCE signals, canonical wins
                                       on id collision)
→ mapToWorkbenchProjection            (SignalCard extended: lifecycle,
                                       coverage, quality, confidence,
                                       freshness, evidence refs, linkedWork)
→ Account360View                      (signal cards render lifecycle,
                                       evidence basis, linked Work owner/
                                       status/verification)
```

The Account page continues to render only the compiled WorkbenchProjection —
no component-level fetch was added.

## Proof

- `npx vitest run` — 76/76 (packages/projection-engine; incl. 4 new
  `enrichCanonical` tests + canonical-SignalCard mapper test)
- `npx tsc --noEmit` — clean: packages/contracts, packages/projection-engine,
  services/spine, apps/web

## Boundary — what this does NOT prove

- The `SPINE` service binding is optional in the Gateway env; where unbound,
  the canonical lane degrades to legacy INTELLIGENCE signals only. Binding
  `SPINE` in the deployment config is a separate (L3) step — until then the
  canonical lane is unexercised in any deployed environment.
- `wb.tasks` now mixes entity-derived work and canonical signal-linked Work;
  both are dedupe-free by construction today (disjoint id spaces) but there
  is no merge policy if they ever collide.
- No screenshot/visual verification has been run — render paths are
  typecheck- and fixture-covered only.
- The legacy `/v1/signals` lane remains active; intelligence signals without
  KPI provenance still surface alongside canonical conditions.

## Trace

SPINE-SIG → SPINE-PROJ → SPINE-UI
