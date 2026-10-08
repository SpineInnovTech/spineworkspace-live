# ADR-2026-10-08-01 — Context-first execution plan

**Status:** ACCEPTED — 2026-10-08 (founder correction of the nine-workstream plan)

**Does not change** [`00-SPINEWORKSPACE-SPINEINNOVLABS-CANON.md`](../00-SPINEWORKSPACE-SPINEINNOVLABS-CANON.md) or [`07-FULL-ARCHITECTURE-ASCII-MAP-AND-FLOWS.md`](../07-FULL-ARCHITECTURE-ASCII-MAP-AND-FLOWS.md). Those remain architecture authority.

**Related:**

- [`../CONTEXT-FIRST-MASTER-IMPLEMENTATION-PLAN.md`](../CONTEXT-FIRST-MASTER-IMPLEMENTATION-PLAN.md) — the plan this ADR adopts
- ADR-2026-10-06-03 — mandatory full architecture map (`07`)
- ADR-2026-10-06-01 — configuration fabric
- ADR-2026-10-07-02 — Workbench route assembly via `ActiveContextBundle`

---

## Context

A nine-workstream plan ordered work as: canon commit, gateway EffectiveConfig boot, release-control SHA housekeeping, then operator certification. That sequence is engineering hygiene. It does not represent the product mechanism.

The product mechanism is:

```text
Human intent
  → Spine Workspace discovers, assembles, and maintains relevant business context
  → Twin reasons over that context
  → humans retain decision authority
  → capabilities execute through Govern → Hermes
  → verified outcomes update Spine
  → Context Assembly rehydrates Work
```

Context Assembly is a governed runtime capability used by Workbench, Twin, agents, the projection engine, and continuity. It is not an incidental retrieval step between a database and the UI.

A merged PR, a passing local test, or a documented SHA is not product completion.

## Decision

1. **Execution order is M0 → M5** as defined in the context-first master plan: trusted foundation (compiled config + One Access isolation), then connected business context (flows D/A/B/C + Work graph), then Context Assembly as the primary workstream, then Workbench/Twin consumption, then the closed execution loop, then certification of a real Work journey.
2. **Status vocabulary is mandatory.** Every workstream item is reported as target / code present / wired / live-proven. “Implemented” without a live journey is not “done.”
3. **Customer Zero is one ordinary tenant** on the Dynamic Tenant Binding Fabric ([ADR-2026-10-08-02](ADR-2026-10-08-02-dynamic-tenant-binding-fabric.md)). It is not a product default, header fallback, host-key default, or a special first-customer implementation.
4. **Public product hosts are `*.spineworkspace.com`.** Parent is Spine InnovLabs. `integratewise.ai` is a retired domain, not a live product or parent host.
5. **Do not add role-specific views or additional agent implementations** as the next milestone until Context Assembly and governed execution are demonstrably connected on real Work.
6. **The prior nine-lane completion summary is hygiene evidence**, not a production gate.

## Consequences

- Agents follow [`CONTEXT-FIRST-MASTER-IMPLEMENTATION-PLAN.md`](../CONTEXT-FIRST-MASTER-IMPLEMENTATION-PLAN.md) after reading `00` and `07`.
- TEST lane T1–T3 remains evidence of the generic tenant lifecycle, not a first-customer special path.
- Gap register entries (including G-22) stay evidence of a slice; they do not close M2 or M5.
