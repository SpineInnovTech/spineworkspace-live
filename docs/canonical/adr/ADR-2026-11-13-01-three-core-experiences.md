# ADR-2026-11-13-01: Three core experiences for SpineWorkspace V1

**Status:** Accepted
**Date:** 2026-11-13
**Decider:** Founder
**Relates to:** ADR-2026-11-04-01 (two frontend tiers over one gateway),
ADR-2026-11-04-02 (separate hosts for platform control surfaces),
`docs/canonical/UI-UX-REFERENCE-GUIDE.md`

## Context

Earlier canon described "One Workbench" and treated the Twin as a mode or panel
inside it. The control surfaces have since moved into `apps/platform`, which
leaves the Twin's own working environment undefined.

## Decision

SpineWorkspace V1 is structured as three connected experiences on one Spine
Intelligence Platform:

1. **Human Workbench**: where people work (primary object: Work).
2. **Twin Workbench**: where AI works. It is a first-class workspace for the
   single role-aware Twin (primary objects: Work and `ContinuityRun`).
3. **Platform Console**: where the system is managed (primary objects:
   Configuration and runtime resources).

These are three experiences, not three platforms. They share identity, Work
identity, business context, governance and the Spine APIs. Human continuity and
Twin continuity stay separate. Twin Home can also appear in the Console's
Intelligence area without creating a second Twin.

The full specification is in
[`40-THREE-CORE-EXPERIENCES.md`](../40-THREE-CORE-EXPERIENCES.md).

## Consequences

- `UI-UX-REFERENCE-GUIDE.md` §6 rule 1 now reads together with doc 40. The
  Twin Workbench is no longer just a mode inside the Human Workbench.
- New Twin features are built as a workspace with these components: Assigned
  Work, Run Queue, Plans, Proposals, Run History and the others in doc 40 §2.
  They are not built as chat-panel extensions.
- No experience may add its own backend, identity system or Twin instance.
