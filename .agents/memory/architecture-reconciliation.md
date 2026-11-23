---
name: Reconciling architecture sources
description: How to handle differences between the user's target plan and historical imported architecture decisions.
---

The imported repository is a historical snapshot, not proof of the latest accepted architecture. The user-supplied plan explicitly warns against treating its inventory baseline as current.

The attached documentation archive contains a July 27, 2026 update pack plus older July–September product and architecture documents, with duplicate “(1)” revisions. The pack itself says its update pack and mapping workbook supersede older materials within that snapshot, then versioned contracts/ADRs and fresh code/runtime evidence take precedence over frozen architecture and older specs. These are useful historical context, not current implementation proof; the repository snapshot includes later November ADRs and the user has supplied a newer target plan.

The user explicitly identified `SpineInnovTech/spineworkspace-live` main as the canonical source for Replit imports, resolving the older remote-identity ambiguity. Its November 23, 2026 README defines the repository as the Spine Intelligence Platform and says the Workbench and public site are being extracted; that statement is direction, not proof extraction is complete. The apps remain present in that source snapshot.

Older product documents still disagree about whether commercial workbenches belong inside the shared Human/Twin application. Do not silently treat those documents as aligned or use them to rebuild surfaces already owned elsewhere.

**Why:** The user adopted a Figma → GitHub → Replit pipeline, while architecture documents and repository boundaries have changed over time.

**How to apply:** Treat current GitHub main as the code source and Figma Make as an approved UI reference. Reconcile structural changes against the latest main and preserve Workbench/public-site surfaces until their canonical destination is confirmed. Label source and test evidence accurately; do not imply live deployment validation or integration proof.
