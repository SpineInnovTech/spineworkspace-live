# Canonical Documentation Root

This directory is the single authoritative documentation tree for SpineWorkspace and
SpineWorkspace. It exists to enforce one rule:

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

## Target structure

The Founder Canon (Appendix B) prescribes this set. Slots not yet written are **deliberately
absent rather than stubbed** — an empty canonical document is worse than a missing one, because it
reads as decided.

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
That numbering came from a **superseded** documentation suite, not the Founder Canon. The set above
is the canonical one: 00–18, with alignment and the gap register as a **single** document at `17-`.

## Known migration debt

Two items are recorded here rather than fixed, because both are disruptive moves that deserve
their own change:

- **ADR numbering collides.** Two independent sequences both start at `ADR-001`:
  `apps/docs/internal/adr/decision-register.md` (001–014) and
  `apps/web/public/docs/adr/001-007`. New ADRs in this tree use date-namespaced IDs
  (`ADR-2026-08-31-NN`) so they cannot collide with either. Merging the two legacy sequences into
  this tree is unfinished work.
- **Three documentation roots remain.** `docs/` (5 files), `apps/docs/` (1,921),
  `apps/web/public/docs/` (661). Consolidating them is tracked as `G-08`.
