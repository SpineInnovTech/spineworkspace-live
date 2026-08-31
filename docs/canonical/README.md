# Canonical Documentation Root

This directory is the single authoritative documentation tree for IntegrateWise and
SpineWorkspace. It exists to enforce one rule:

> **CANON is where SpineWorkspace is going. ALIGNMENT is where the repository actually stands.
> A document describing the second may never redefine the first.**

## Why this directory exists

Before this tree, four documents in three roots each claimed canonical authority, and they
disagreed with each other and with the current Founder Canon. A newer founder decision could
therefore be silently overridden by an older repository artifact simply because the artifact was
checked in and said "frozen source of truth" at the top. See
[`24-GAP-REGISTER.md`](24-GAP-REGISTER.md) entry `G-08`.

## The two document classes

| Class | Purpose | May define architecture? | Documents |
|---|---|---|---|
| **Canon** | States the decided target architecture. | **Yes** — `00` only. | `00-INTEGRATEWISE-CANON.md` |
| **Alignment** | Reports the observed state of the repository at a commit. | **Never.** | `23-IMPLEMENTATION-ALIGNMENT.md`, `24-GAP-REGISTER.md` |

An alignment document is a measurement. When it disagrees with canon, that disagreement is a
**gap to close in code**, not an amendment to canon. Alignment documents are always stamped with
the commit they describe, because they go stale the moment the tree moves.

## Source precedence

When two sources conflict, the higher entry wins:

1. **Founder decisions** — the current Founder Canon, and any later founder decision.
2. **`00-INTEGRATEWISE-CANON.md`** and the ADRs under [`adr/`](adr/) — the recorded form of (1).
3. **The Aug 1 canonical freeze** — implementation baseline and architecture evidence, retained
   only where it does not conflict with (1) or (2).
4. **Earlier architecture documents and code** — supporting evidence.
5. **External market research** — validation and category framing only. Never redefines
   architecture.

## Rules

- `00-INTEGRATEWISE-CANON.md` is the **only** document permitted to redefine architecture.
  Everything else explains, measures, or implements one part of it.
- Changing canon requires an ADR under [`adr/`](adr/). Editing `00` without one is a defect.
- Superseded documents are stamped with a supersession banner pointing here. They are not
  deleted — lineage is evidence.
- Alignment documents carry a commit SHA and a date in their header. An alignment document
  without one is void.

## Current contents

```text
docs/canonical/
├── README.md                        this file — the doctrine
├── 00-INTEGRATEWISE-CANON.md        CANON · constitutional, the only definer
├── 23-IMPLEMENTATION-ALIGNMENT.md   ALIGNMENT · nine planes → real code
├── 24-GAP-REGISTER.md               ALIGNMENT · ranked gaps, canon vs code
└── adr/
    ├── ADR-2026-08-31-01-ai-workbench-supersedes-twin-workbench.md
    ├── ADR-2026-08-31-02-three-continuity-scopes.md
    └── ADR-2026-08-31-03-personal-contextual-spine.md
```

The numbering follows the Founder Canon's documentation suite (00–25). Slots not yet written are
deliberately absent rather than stubbed — an empty canonical document is worse than a missing one,
because it reads as decided.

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
