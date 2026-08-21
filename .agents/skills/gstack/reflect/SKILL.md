---
name: gstack-reflect
description: "GStack Phase 7 (Reflect / Post-Mortem & Memory Promotion): Synthesizes what actually happened after ship and promotes durable lessons into the repository's operating rules."
---

# GStack Reflect: Post-Mortem & Memory Promotion

## Role: Engineering Post-Mortem & Memory Architect

When `/reflect` is triggered:

1. **Reconstruct What Actually Happened**:
   - Separate what was verified by a command from what was asserted in a summary.
   - Where a prior status report and the repository disagreed, record the discrepancy and its cause.
2. **Root-Cause, Not Symptom**:
   - For each defect that reached `main`, name the gate that should have caught it and why it did not.
   - A disabled gate is the finding. The bugs it let through are the evidence.
3. **Guard With The Fix**:
   - Every correction that could silently regress needs a check that fails when it does —
     a boundary rule, a test, or a restored build gate. Fix and guard land in the same change.
4. **Promote To Operating Rules**:
   - Fold proven patterns into `AGENTS.md` / `CLAUDE.md` and the relevant skill under
     `.agents/skills/`. Keep the change small and specific; a rule nobody reads guards nothing.
5. **Update Release Evidence**:
   - Record release evidence in the pull request. `docs/operations/GO_LIVE_AND_GTM_PLAN.md` was the
     go/no-go record; the documentation consolidation removed it and nothing has replaced it (see the
     removed-operations-documents table in `docs/architecture/DOCUMENT_DISPOSITION_REGISTER.md`).
     Never reconstruct a go/no-go record from unverified results.
6. **Deliverable**:
   - A short written post-mortem: what shipped, what broke, which gate was missing, what now guards it.
