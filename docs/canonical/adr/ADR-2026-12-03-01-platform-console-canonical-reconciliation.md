# ADR-2026-12-03-01: `apps/platform` is the canonical Platform Console; the Lovable console is reconciled into it

**Status:** PROPOSED — requires founder acceptance. It amends, and does not override, ADR-2026-11-26-02 §4.
**Date:** 2026-12-03
**Decider:** Founder direction (2026-12-03): "The target canonical Platform Console is `apps/platform` within `SpineInnovTech/spineworkspace-live`. Reconcile the existing served Lovable Console and frozen `apps/platform` implementation… Preserve the best existing functionality from both implementations. Do not rebuild from scratch. Prepare the ADR amendment required to unfreeze the canonical application. Do not deploy or replace the served Console yet."
**Amends:** [ADR-2026-11-26-02](ADR-2026-11-26-02-development-hosting-authority-three-planes.md) §4 ("the Platform console is the live Lovable app … `apps/platform` … is frozen as a release target")
**Evidence:** [`docs/operations/console-reconciliation.md`](../../operations/console-reconciliation.md) (measured 2026-12-03)

## Context

Two implementations of the same product exist:

|                        | Canonical `apps/platform`            | Served Lovable console                                                             |
| ---------------------- | ------------------------------------ | ---------------------------------------------------------------------------------- |
| Pages / surfaces       | 156 `page.tsx`                       | 144 routes + 59 module slugs (140 platform surfaces)                               |
| Distinct Gateway calls | 28                                   | **134**                                                                            |
| Components             | 163                                  | 47                                                                                 |
| Shared component names | 1                                    | 1                                                                                  |
| Served at              | — (frozen as release target)         | `platform.spineworkspace.com` (`spineworkspace-platform` Worker, build 2026-11-24) |
| Source repository      | `SpineInnovTech/spineworkspace-live` | `NirmalPrinceJ/archive-to-app-bridge-85`                                           |

The two are complementary rather than duplicative: the Lovable console is contract-rich, canonical is page- and component-rich. Keeping both as "the console" is the one outcome that cannot be governed — two release authorities, two identity integrations and two definitions of the same screen.

## Decision

1. **`apps/platform` in `SpineInnovTech/spineworkspace-live` is the canonical Platform Console.** It is the single source, the single release target and the single place a screen is defined.
2. **The Lovable console is preserved as a design/build accelerator, not as the served authority.** Its implementation is reconciled into canonical per surface; nothing is rebuilt from scratch, and nothing is deleted before its behaviour is ported.
3. **Reconciliation is four-level and recorded:** route (§2), component (§5), contract (§6) and functionality (§7) of the reconciliation document. The port takes the **richer behaviour** and keeps the **canonical file path**.
4. **`apps/platform` is unfrozen as a release target only when Phase 0's exit criteria are met** — the ten functionality diffs recorded, this ADR **accepted**, and preservation branches pushed. Until then `FROZEN_RELEASE_TARGETS.platform` stays in force and no deployment occurs.
5. **Bitbucket Pipelines is the release authority** for this repository (CircleCI retired). Today the pipeline runs required gates and a manual mirror; it does **not** publish. Adding a publish step is a separate, approved change, and production upload remains manual until then.
6. **The served console is not replaced by this ADR.** Replacement requires a separate cutover decision with rollback evidence: current version id, domain inventory before/after, and an authenticated end-to-end proof on the canonical build.

## Consequences

**Positive**

- One console definition, one contract surface, one release authority — the Platform can be completed rather than forked again.
- The 134 Gateway paths the served console already speaks become available to the canonical screens; the 163 canonical components become available to the ported screens.
- The ten-screen manual diff (§7) is bounded work, not a rewrite.

**Negative / costs**

- Until porting completes, two implementations remain in the tree pair and must not both publish.
- Canonical screens that currently read 28 paths will need contract adoption before they match the served console's depth.
- The Lovable publish path must be switched off before canonical publishes, or two release authorities will fight over `spineworkspace-platform`.

**Neutral**

- `apps/platform` remains frozen _as a release target_ until this ADR is accepted; the code is not frozen, so reconciliation work can proceed now.

## Alternatives considered

1. **Keep the Lovable console as canonical.** Rejected: it lives outside the canonical repository, so contracts, tests and release authority would stay split — the condition the founder's constraints forbid.
2. **Keep both, publish both.** Rejected: two authorities, one Worker, the exact drift ADR-2026-11-26-02 §4 was written to prevent.
3. **Rebuild the console from the UX Pilot index.** Rejected by the founder's direction: recover and reconcile, do not regenerate.

## Open items this ADR does not settle

- Which of the two implementations wins for each of the ten duplicated screens (needs the §7 diffs).
- Whether the 94 Lovable-only platform surfaces are ported, archived, or were never product screens (many are legacy `/console/*` and `/marketing/*` routes).
- The cutover date and the fate of the `spineworkspace-platform` Worker's current build (2026-11-24).
