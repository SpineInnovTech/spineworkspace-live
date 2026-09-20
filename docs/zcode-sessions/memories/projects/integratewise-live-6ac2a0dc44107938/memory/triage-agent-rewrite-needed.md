---
name: triage-agent-rewrite-needed
description: Current triage-agent.md implements interrupter behavior; canonical
  role is Flow C intake boundary (classify/link/stage/route)
metadata:
  node_type: memory
  type: project
  originSessionId: sess_9e25de8d-3eb6-4d0e-96c0-6429f0989869
---

## Triage Agent Rewrite Required — Wrong Role Implemented

**Current `triage-agent.md`** implements "interrupter" behavior: activates when confidence < 70% OR urgency high, analyzes missing context, flags for expedited handling, requests clarification, routes to domain agents. **This role does not exist in canonical docs.**

**Canonical Triage Role (Doc 03 §1, §6; Doc 05):**

- **Flow C cognitive intake boundary** for AI/cognitive evidence
- Classifies incoming evidence, links to entities, detects duplicates/conflicts/ambiguity
- Evaluates materiality, sensitivity, freshness, completeness
- Proposes memory scope, stages candidates
- Routes to human review (reject/defer/repair/review)
- Emits durable audit trail
- **Never decides** — "Triage classifies. Governance decides. The Pipeline promotes."

**Required JSON output shape (Doc 03 §6):**

```json
{
  "classification": {},
  "linking": {},
  "canonical_review": {},
  "memory": { "scope": "personal|conversational|agent|organizational", "candidate": true },
  "governance": { "decision": "stage|reject|defer|repair|review", "reason": "" },
  "provenance": {},
  "confidence": {}
}
```

**Also missing canonical agents:**

- **Coworker** — contextual companion observing active-screen context, bridging Human Workbench ↔ Twin (Doc 01 §14, Doc 01 §39 hierarchy)
- **Hermes subagent rename** — rename to `reasoning-agent.md` (see `hermes-naming-collision`)

**Action:** Rewrite `triage-agent.md` to Flow C contract; create `coworker.md` per canonical spec; rename `hermes.md` → `reasoning-agent.md`.
