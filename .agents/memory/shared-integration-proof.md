---
name: Shared integration proof
description: The user's required first functional proof and standards for claiming completion.
---

The first meaningful consolidation proof is one shared **My Connections** capability in Platform Console and Workbench, not a new dashboard.

- Both surfaces must use the same authoritative Gateway/Integration Manager connection state, with role-appropriate visibility and actions.
- A permitted disconnect in either surface must change authoritative state, and both surfaces must reflect that change after refresh or event invalidation.
- A local UI toggle is not evidence of a disconnected provider. Reconnect, authorization, errors, and audit must also reflect backend behavior.
- Do not duplicate connection state, entity identity, approval records, or execution history across the applications.
- Never claim a screen is functional solely because it renders.
- After proving shared functionality, the user's intended domain sequence is Account Success first, Sales second, to prove shared account identity, connector reuse, context, and governed execution before expanding.
- Completion evidence must distinguish functionality reused, new work, backend contracts exercised, tests passed/failed, blockers, and the next independently verifiable result.

**Why:** The supplied plan explicitly chooses cross-application authoritative connection state as the proof that assembly is working, and rejects screenshots alone as evidence.

**How to apply:** Use these acceptance criteria when implementation is authorized. Inspect actual existing connection paths before choosing what to share; do not assume a component called My Connections already exists or that provider authorization proves ingestion and synchronization.
