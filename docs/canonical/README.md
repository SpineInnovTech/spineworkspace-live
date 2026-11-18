# Canonical Documentation Root

This directory governs the architecture documentation for **SpineWorkspace**, the product of
**Spine InnovTech Private Limited**. It exists to enforce one rule:

> **CANON is where SpineWorkspace is going. ALIGNMENT is where the repository actually stands.
> A document describing the second may never redefine the first.**

## Why this directory exists

Before this tree, four documents in three roots each claimed canonical authority, and they
disagreed with each other and with the current Founder Canon. A newer founder decision could
therefore be silently overridden by an older repository artifact simply because the artifact was
checked in and said "frozen source of truth" at the top. See
[`17-IMPLEMENTATION-ALIGNMENT-AND-GAP-REGISTER.md`](17-IMPLEMENTATION-ALIGNMENT-AND-GAP-REGISTER.md) entry `G-08`.

## The two document classes

| Class         | Purpose                                                   | May define architecture? | Documents                                         |
| ------------- | --------------------------------------------------------- | ------------------------ | ------------------------------------------------- |
| **Canon**     | States the decided target architecture.                   | **Yes** — `00` only.     | `00-SPINEWORKSPACE-SPINEINNOVLABS-CANON.md`        |
| **Alignment** | Reports the observed state of the repository at a commit. | **Never.**               | `17-IMPLEMENTATION-ALIGNMENT-AND-GAP-REGISTER.md` |

An alignment document is a measurement. When it disagrees with canon, that disagreement is a
**gap to close in code**, not an amendment to canon. Alignment documents are always stamped with
the commit they describe, because they go stale the moment the tree moves.

## Source precedence

When two sources conflict, the higher entry wins:

1. **Founder decisions** — the current Founder Canon, and any later founder decision.
2. **`00-SPINEWORKSPACE-SPINEINNOVLABS-CANON.md`** and the ADRs under [`adr/`](adr/) — the recorded form of (1).
3. **The Aug 1 canonical freeze** — implementation baseline and architecture evidence, retained
   only where it does not conflict with (1) or (2).
4. **Earlier architecture documents and code** — supporting evidence.
5. **External market research** — validation and category framing only. Never redefines
   architecture.

## Rules

- `00-SPINEWORKSPACE-SPINEINNOVLABS-CANON.md` is the **only** document permitted to redefine
  architecture. Everything else explains, measures, or implements one part of it.
- Every file must declare whether it is **canonical**, a **downstream implementation
  specification**, an **evidence/readiness report**, or **archived history**.
- Changing canon requires an ADR under [`adr/`](adr/). Editing `00` without one is a defect.
- Superseded documents are stamped with a supersession banner pointing here. They are not
  deleted — lineage is evidence.
- Alignment documents carry a commit SHA and a date in their header. An alignment document
  without one is void.

## Reconciliation deliverables → canonical owner (2026-11-15)

Recorded by [ADR-2026-11-15-02](adr/ADR-2026-11-15-02-canonical-documentation-reconciliation.md)
(PROPOSED). Existing owners were updated first; new documents exist only where no owner existed. The
2026-07-27 archive is historical reference below every row here (record S-01 in the
[Decision and Supersession Register](DECISION-AND-SUPERSESSION-REGISTER.md)); imported copies are under
[`archive/2026-07-27-canonical-update-pack/`](archive/2026-07-27-canonical-update-pack/).

| Deliverable | Canonical owner | Class |
| --- | --- | --- |
| Canonical Product Architecture | [`00`](00-SPINEWORKSPACE-SPINEINNOVLABS-CANON.md), [`07`](07-FULL-ARCHITECTURE-ASCII-MAP-AND-FLOWS.md); boundary restatement in ADR-2026-11-15-02 §2 | Canon |
| Platform Architecture | [`07`](07-FULL-ARCHITECTURE-ASCII-MAP-AND-FLOWS.md), [`08`](08-SPINEWORKSPACE-FULL-UNIFIED-ASCII-ARCHITECTURE-MAP.md), `../canon/SERVICE_AND_CAPABILITY_CATALOG.md`, ADR-2026-11-13-01 | Canon / operating pack |
| Human Workbench Specification | [`44` Part A](44-HUMAN-AND-AI-WORKBENCH-SPECIFICATION.md), [`UI-DOCTRINE.md`](UI-DOCTRINE.md) | Downstream spec |
| Twin (AI) Workbench Specification | [`44` Part B](44-HUMAN-AND-AI-WORKBENCH-SPECIFICATION.md), ADR-2026-08-31-01 | Downstream spec |
| Domain Registry | [`45` §2](45-DOMAIN-ROLE-AND-SUPER-ROLE-REGISTRY.md), [`DOMAIN-SHELL-IA-FULL-PARITY-V2.md`](DOMAIN-SHELL-IA-FULL-PARITY-V2.md) | Downstream spec |
| Role and Super-Role Registry | [`45` §3–§5](45-DOMAIN-ROLE-AND-SUPER-ROLE-REGISTRY.md) | Downstream spec (super-roles proposed) |
| Workbench Master Registry | [`43`](43-WORKBENCH-MASTER-REGISTRY.md) + [`registry/`](registry/) (generated) | Downstream spec + alignment |
| Projection and Configuration Specification | [`42`](42-ROLE-AND-CROSS-DOMAIN-PROJECTION.md) (§10 layering), ADR-2026-11-05-01, [`PROJECTION-COVERAGE-CANON.md`](PROJECTION-COVERAGE-CANON.md) | Downstream spec |
| Developer Studio Specification | [`46`](46-DEVELOPER-STUDIO-AND-AGENTIC-HOME.md) | Downstream spec (proposed) |
| Adaptive Workbench Specification | [`35`](35-THREE-ADAPTIVE-INTELLIGENCE-LAYERS.md) (§9 Auto-Tuning), ADR-2026-11-13-02 | Canonical target + proposed §9 |
| Integration and MCP Specification | [`41`](41-CONNECTION-FABRIC-AND-ACCOUNT-ENTITY-FABRIC.md), [`33`](33-SPINE-NETWORK-MCP-CATALOG-MODEL.md), [`06`](06-CONNECTOR-SCHEMA-CAPABILITY-CONTINUITY-6.1.md), [`09`](09-CAPABILITY-FABRIC-AND-ADK.md), ADR-2026-11-15-01 | Downstream specs |
| Identity and Governance Specification | [`29`](29-UNIFIED-AUTHENTICATION-GRAPH.md), [`26`](26-HOST-IDENTITY-FEDERATION.md), `../canon/ACCESS_AND_PROFILES.md`, ADR-2026-11-03-01, ADR-2026-09-04-10/-11 | Downstream specs |
| Memory and Continuity Specification | [`38`](38-HOST-CONNECTED-WORKBENCH-AND-MEMORY-CANON.md), [`24`](24-CONTINUITY-RESOURCE-GRAPH.md), [`36`](36-SPINE-CONTINUITY-AND-MCP-FORENSIC-RECOVERY.md), ADR-2026-09-16-01 | Downstream specs |
| Billing and Entitlements Specification | [`47`](47-BILLING-AND-ENTITLEMENTS.md) | Downstream spec |
| Implementation Status Matrix | [`IMPLEMENTATION-STATUS-MATRIX-2026-11-15.md`](IMPLEMENTATION-STATUS-MATRIX-2026-11-15.md), [`17`](17-IMPLEMENTATION-ALIGNMENT-AND-GAP-REGISTER.md) | Alignment |
| Documentation Update Register | [`DOCUMENTATION-UPDATE-REGISTER.md`](DOCUMENTATION-UPDATE-REGISTER.md) | Evidence register |
| Decision and Supersession Register | [`DECISION-AND-SUPERSESSION-REGISTER.md`](DECISION-AND-SUPERSESSION-REGISTER.md) | Evidence register |

## Original target structure (historical scaffold, not a live inventory)

The Founder Canon (Appendix B) prescribed the following initial slots. This is a **historical
scaffold**, not a current inventory or an approval register. Subsequent numbered documents
through at least `39-` exist; their titles or numbering do **not** grant independent authority
to redefine `00`. Each must declare its class and be governed by an accepted ADR if it changes
an architectural decision. Missing slots should not be created as empty canonical stubs.

```text
docs/canonical/
  00-SPINEWORKSPACE-SPINEINNOVLABS-CANON.md          ✅ written
  01-PRODUCT-AND-EXPERIENCE.md
  02-BUSINESS-CONTEXT-SPINE.md
  03-HUMAN-WORKBENCH-AND-PERSONAL-MEMORY.md
  04-AI-WORKBENCH-TWIN-AGENTS-AND-AI-MEMORY.md
  05-WORK-CONTINUITY-AND-HANDOFF.md
  06-IDENTITY-CONFIG-INTEGRATION-DISCOVERY-ACTIVATION.md
  07-FULL-ARCHITECTURE-ASCII-MAP-AND-FLOWS.md          ✅ written (ingestion, four flows, YAML, linking, entry, loop)
  07-INGESTION-FOUR-FLOWS-AND-GOVERNED-WRITES.md      ✅ supersession pointer → 07-FULL-ARCHITECTURE (ADR-2026-10-06-03)
  08-PROJECTION-UI-AND-CONTEXT-COMPOSITION.md
  09-CAPABILITY-FABRIC-AND-ADK.md
  10-GOVERNANCE-AUTHORITY-AND-APPROVAL.md
  11-HERMES-EXECUTION-AND-PROVIDERS.md
  12-SYNC-VERIFICATION-RECONCILIATION.md
  13-MEMORY-KNOWLEDGE-EVIDENCE-AND-PRIVACY.md
  14-MCP-CONTINUITY-BRIDGE-MARKETPLACE-SDK.md
  15-SECURITY-TENANCY-AUDIT-OBSERVABILITY.md
  16-ONBOARDING-CUSTOMER-ZERO-AND-GO-LIVE.md
  17-IMPLEMENTATION-ALIGNMENT-AND-GAP-REGISTER.md   ✅ written
  18-CANONICAL-GLOSSARY.md
  19-PRIMITIVE-BOUNDARIES.md                         ✅ written
  20-AWS-ARCHITECTURE-MAPPING.md                     ✅ written
  34-SPINE-FABRIC-ADAPTIVE-CONTEXT-INTELLIGENCE-ACIE.md ✅ written (ACIE engine)
  35-THREE-ADAPTIVE-INTELLIGENCE-LAYERS.md              ✅ written (Fabric, Workbench, Twin)
  contracts/
  adr/                                              ✅ includes ADR-2026-10-06-03 (07 map), ADR-2026-10-07-01 (adapter planes), ADR-2026-10-15-01 (adaptive layers)
  archive/
```

### Numbering note

An earlier draft of this tree used a 00–25 scheme with alignment split across `23-` and `24-`.
That numbering came from a **superseded** documentation suite, not the Founder Canon. The
original 00–18 scaffold and its `17-` alignment register remain a useful lineage map; documents
`19-` onward are evaluated by **class, governing ADR, lifecycle status and evidence**, not by
a higher number or a `final`/`frozen` filename. See the dated maintenance evidence under
`docs/evidence/` for proposed register updates; the Coda Canonical Document Register remains
the lifecycle control surface until a governance decision changes it.

## Known migration debt

Two items are recorded here rather than fixed, because both are disruptive moves that deserve
their own change:

- **ADR numbering collides.** Two independent sequences both start at `ADR-001`:
  `apps/docs/internal/adr/decision-register.md` (001–014) and
  `apps/web/public/docs/adr/001-007`. New ADRs in this tree use date-namespaced IDs
  (`ADR-2026-08-31-NN`) so they cannot collide with either. Merging the two legacy sequences into
  this tree is unfinished work.
- **Three documentation roots remain under consolidation.** The original survey recorded
  `docs/` (5 files), `apps/docs/` (1,921) and `apps/web/public/docs/` (661); those are **historical
  snapshot counts**, not the present-day inventory. Consolidation is tracked as `G-08`.
