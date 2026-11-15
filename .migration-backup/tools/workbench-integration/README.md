# Workbench Integration, Authorization & Runtime Validation

This directory holds **integration** artifacts for the Spine Workspace Human + AI
Workbench — the reconciliation, contracts, adapters, and authorization tests that
make the parallel session's views operate correctly on the real architecture.

> **Ownership:** this workstream owns *integration + authorization + runtime
> validation*. The parallel Genspark session owns `apps/web/components/domain-views/`
> (view implementation). We do **not** create or overwrite those components.

## Doctrine

- **Implementation authority = the repository**, not the Excel catalog. Registered
  views (`domain-view-runtime-registry.tsx`), the runtime index
  (`domain-view-runtime-index.ts`), domain estate, workbench shell, and capability
  contracts decide what exists.
- The **Excel catalog is a planning / coverage checklist**, not a build spec. The
  151 existing L1 entries are the navigation baseline; the 247 proposed entries are
  candidates to reconcile — **not** 247 pages to generate.
- **No fabricated implemented status.** A registered component is `implemented-unverified`
  (component exists), never "verified" until the live acceptance gate proves it.
- **Visible control ≠ authorized.** All UI data/actions must use verified tenant, user,
  role, account, and capability authority. Authorization is server-side.

## coverage-reconcile.ts

Classifies all **411** catalog entries (13 shared All Work + 151 native L1 + 247
proposed) against the **real** registry using the production
`hasRuntimeDomainView` classifier (imported, not reimplemented).

Run:

```bash
node_modules/.bin/tsx tools/workbench-integration/coverage-reconcile.ts
```

Outputs `coverage-report.json` + `coverage-report.md`.

### Current result

| Classification | Count | Meaning |
|---|---|---|
| shared-capability | 13 | shared "All Work" entry (one per domain; not in the 151) |
| implemented-verified | 0 | component + positive runtime-proof evidence (live acceptance gate) |
| implemented-unverified | 72 | a real component exists in the runtime registry |
| registered-only | 61 | routing key known to the runtime index, no registered component |
| alias | 18 | resolves to a canonical view via VIEW_ALIASES / domain alias |
| blocked | 24 | documented product exception forbids the cataloged destination |
| planned | 223 | proposed candidate with no registry presence (**not generated**) |

Native L1 split: `72 + 61 + 18 = 151` ✓ (preserves the established baseline).
Registry truth: 239 registered components across 25 domain keys.

**Blocked** entries (PV-PRODUCT-001…024) are blocked by the workbook's own
documented exception (Coverage Summary "Important Exception":
*"Engineering fallback, no native Product L1"*; Routing & Exceptions:
*"Currently opens Engineering L1; NO native Product L1"*). They are planning
signals requiring a product decision — not pages to generate. The platform
exception (*"Shared Platform & Admin groups, no native Work L1"*) does not block
its rows because their destinations are the shared Platform/Administration menus
the exception explicitly allows; the rule rejects any future Platform entry that
proposes a native Work L1 destination.

**"implemented-verified" is a gated category**: it requires positive runtime-proof
evidence per the mandate ("Do not claim completion from component existence
alone"). The workbook's Acceptance Tracker is entirely "Not Assessed", so zero
entries qualify until the live acceptance gate runs.

## Fixtures

`catalog.json`, `registry_keys.json`, `runtime_maps.json` are **snapshots** extracted
from the planning workbook and the repo source at reconciliation time. They are
inputs to the coverage report, not source of truth — regenerate when the registry or
catalog changes.
