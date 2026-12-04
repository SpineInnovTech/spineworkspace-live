# ADR-2026-12-02-06: The Platform is the product; every UI is a client

**Renumbered 2026-12-04** from ADR-2026-12-02-02, which an earlier ADR already held (first recorded 2026-12-02); content unchanged.
**Status:** Accepted — founder decision, recorded 2026-12-02
**Supersedes:** nothing. Narrows how the earlier UI briefs are read.

---

## Decision

**Spine Intelligence Platform is the product.** Every user interface is a client of it — including our own.

1. **Human Workbench is optional.** A customer may adopt it, decline it, or replace it. Its absence changes nothing
   about the Platform's completeness.
2. **A customer may demand a custom UI.** That is a supported outcome, not an exception: the Platform must expose
   enough contract for someone else to build the screens we did not build, without forking our code or our data.
3. **No authority lives in a UI.** Authentication is One Auth/Clerk; authorization is One Access through the Gateway;
   business truth is Spine Fabric; execution is Governance + Hermes. A UI that holds any of those is a defect.
4. **Our first-party UIs are reference clients, not the reference implementation.** Platform Console, Human Workbench,
   Operator Console and every domain Workbench consume the same contracts a customer's custom UI would.

## What the Platform must therefore expose

A custom UI is only possible if these are complete, documented and versioned:

| Contract                      | Purpose                                                                       | Current state                                                     |
| ----------------------------- | ----------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| One Auth (Clerk) identity     | sign-in, invitations, organisation selection                                  | exists                                                            |
| Application handoff           | audience-bound, single-use, credential-bound session transfer between origins | contract proven, Gateway routes landed, credential transport open |
| `packages/session`            | application-scoped cookie codec, purpose-bound, credential-bound              | exists                                                            |
| Projections and view specs    | the data contract a UI renders — entities, metrics, filters, layout           | engine exists; view specs exist as YAML; authoring UI missing     |
| Capabilities / `spine.invoke` | governed actions                                                              | registry and SDK exist                                            |
| Entity and context APIs       | Entity 360, context graph, related entities                                   | exists, partially wired                                           |
| Approval and execution        | propose → approve → execute → readback → reconcile                            | exists end to end only for the Hermes path                        |
| Freshness and provenance      | declared / observed / executed, sync times, lineage                           | partial; must be part of the contract, not the UI                 |
| Design tokens                 | so a client can look like us if it wants to                                   | `docs/design/*` + `packages/design-system`                        |
| Documentation                 | the API, SDK, MCP and schema reference a third party needs                    | Docs app exists; API/SDK reference incomplete                     |

## Consequences

- **The headless path is a first-class product surface**, not a by-product of the Workbench. Onboarding, keys,
  capability activation, usage and governance must be complete without any Workbench installed.
- **Projection is the UI contract.** A custom UI renders view specs; it does not query tables, hold mappings or
  re-implement entity resolution.
- **No per-customer Workbench forks.** A customer needing a different screen gets a view spec (or their own client), not
  a branch of our code.
- **Our UIs become replaceable and testable**: if the Console can be rebuilt from the public contracts, the contracts are
  complete; where it cannot, that is a gap in the Platform, not a feature of the Console.
- **Release independence**: a UI ships on its own cadence; the Platform's contracts are versioned and must not break
  clients silently.

## Anti-patterns this forbids

1. Business rules implemented only in a Workbench.
2. A UI reading a database directly, or holding a mapping store of its own.
3. A "custom UI" delivered as a fork of `apps/platform` or `apps/workbench`.
4. Capabilities that exist only as UI affordances and have no governed API behind them.
5. Treating Human Workbench adoption as a prerequisite for Platform value.

## Open question

The projection contract is the weakest link: the engine exists, but a third party cannot yet author and consume a view
without our help. Closing that is the highest-value Platform work after the handoff credential transport — it is what
makes "custom UI" real rather than contractual.
