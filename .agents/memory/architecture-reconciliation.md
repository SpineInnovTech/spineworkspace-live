---
name: Reconciling architecture sources
description: How to handle differences between the user's target plan and historical imported architecture decisions.
---

The imported repository is a historical snapshot, not proof of the latest accepted architecture. The user-supplied plan explicitly warns against treating its inventory baseline as current.

The attached documentation archive contains a July 27, 2026 update pack plus older July–September product and architecture documents, with duplicate “(1)” revisions. The pack itself says its update pack and mapping workbook supersede older materials within that snapshot, then versioned contracts/ADRs and fresh code/runtime evidence take precedence over frozen architecture and older specs. These are useful historical context, not current implementation proof; the repository snapshot includes later November ADRs and the user has supplied a newer target plan.

The supplied target makes the in-repository Workbench the single Human/Twin application. An older accepted frontend decision in the imported documentation instead leaves commercial workbenches outside that application and defers its eventual scope. This is a real difference in intended product boundaries; do not silently adopt the older arrangement or claim the documents already agree.

Repository identity also differs between the supplied plan and imported naming rules. Do not infer which remote or organization is canonical from an old document alone.

**Why:** Different generations of architecture material coexist, and choosing the wrong one could rebuild already-owned surfaces or migrate from the wrong source.

**How to apply:** Treat the user's supplied target as direction, but reconcile it with the latest canonical source before structural migration. Verify referenced inventory documents and decisions actually exist. Explicitly label source review as source review—not live deployment validation, integration proof, or completion of the broader plan.
