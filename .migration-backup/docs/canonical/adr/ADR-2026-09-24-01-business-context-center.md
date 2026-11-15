# ADR-2026-09-24-01 — Business Context Center, Spine SSOT, Twin Embedded

**Date:** 2026-09-24
**Status:** Accepted
**Decision-makers:** Founder
**Supersedes:** Any prior implication that Spine is a data warehouse, Twin is a separate Workbench, or evidence is the architectural center.

---

## Context

The product architecture has been proven end-to-end: projected Work → Work detail → Twin proposal → handoff → outcome → reconciliation → projection refresh → Work RESOLVED. With the governed execution loop now closed, three architectural clarifications must be frozen before the UI build begins — otherwise the UI risks rebuilding older models (separate Twin Workbench, evidence-first screens, full data replication).

---

## Decision

### Rule 1: Business Context is the center

The canonical hierarchy governing all product surfaces:

```text
WHAT MATTERS
→ Goals / Objectives / Priorities

WHY IT MATTERS
→ KPIs / Targets / Business Impact

CURRENT STATE
→ Canonical Business State

ATTENTION
→ Signals / Risks / Deviations

WORK
→ Work / Decisions / Commitments / Actions

EVIDENCE
→ Supporting observations / verification

SOURCE
→ Native source system / deeper detail
```

Every UI surface, every projection, every Twin context assembly, and every Spine Tool must express this hierarchy. A screen that leads with evidence, source data, or raw entities before establishing **what matters** and **why** is architecturally wrong.

### Rule 2: Spine Fabric is the SSOT of Business Context, not a data warehouse

Source systems retain native data. Spine stores the minimum canonical business truth required for:

- Business Context (goals, KPIs, entities, relationships, state)
- Work (outcomes, owners, progress, decisions)
- Continuity (personal, work, organizational memory)
- Governance (approvals, policy, authority)
- AI context (assembled context for Twin reasoning)

The ingestion model is:

```text
Relevant observation
→ acquire
→ normalize / resolve
→ reconcile
→ canonical Spine state
```

NOT:

```text
source → copy everything → Spine
```

Spine stores canonical Business Context. Native detail (full Salesforce records, complete email threads, raw deployment logs, source code) remains in the source system. Spine references it; Spine does not replicate it.

### Rule 3: One Spine Workbench, contextual Twin

`apps/web` is the sole SpineWorkspace frontend (confirmed by PR #229 retiring `apps/workspace`).

Twin is embedded around Business Context and Work. Twin is **not** a separate user-facing Workbench or product area.

The product surface is:

```text
Business Context
→ Work
→ contextual Twin (where needed)
→ governed proposal/action
```

Not:

```text
Human Workbench ↔ separate AI Workbench
```

Twin can still have an internal agent/runtime representation (`services/twin-orchestrator`, `services/twin-local`), but the user experience is one Workbench where Twin appears contextually within Work items, proposals, and attention surfaces.

---

## Consequences

1. **UI hierarchy is fixed.** Every screen follows: What Matters → Why It Matters → Current State → Attention → Work → Twin → Evidence → Source. The Work Detail component (PR #228) is the first reference implementation to upgrade to this pattern.

2. **Spine Tools expand.** Five new semantic tools support the hierarchy: `get_goals`, `get_kpis`, `get_signals`, `get_work`, `get_evidence`. The existing `get_context` becomes the composed response across these dimensions.

3. **"Twin Workbench" as a product surface is superseded.** The term may persist in internal documentation describing the Twin's agent-level view, but it must not appear as a user-facing navigation area, sidebar section, or product feature name.

4. **Evidence is supporting information, not the center.** Evidence answers "why do we believe this?" — not "what matters to the business?" Evidence screens drill down from Work, not the other way around.

5. **Full data replication is architecturally wrong.** Any ingestion path that copies complete source records into Spine without canonical reduction must be corrected. Spine references sources; it does not warehouse them.

---

## Related

- `docs/canonical/00-SPINEWORKSPACE-SPINEWORKSPACE-CANON.md` — master canon (supplements, does not replace)
- `docs/canonical/01-SPINEWORKSPACE-OPERATING-MODEL.md` — operating model
- `docs/canon/RUNTIME_FLOWS.md` — product loop (update required: hierarchy)
- `docs/canon/ECOSYSTEM_MAP.md` — ecosystem layers
- PR #228 — Work detail + Twin proposal seam (first reference implementation)
- PR #229 — apps/workspace retirement (sole frontend confirmed)
- PR #231 — runtime safety closure

---

## Proof

This ADR is a docs-only architectural decision. No runtime behavior changes.

Proof: docs-only change; no runtime behavior affected.
Boundary: existing canonical documents that reference "Twin Workbench" as a product surface or "Spine stores all operational data" are now superseded by this ADR but have not yet been rewritten.
Trace: SPINE-DOC → SPINE-UI
