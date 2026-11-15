---
name: Developer Studio product direction
description: Proposed user experience and guardrails for SpineWorkspace Developer Studio.
---

The attached proposal recommends a **visual-first, domain-aware builder** as the default Developer Studio experience:

- Day-one flow: describe a view, generate from approved components, preview with authorized context, visually refine, validate permissions, obtain approval, and publish into the existing Workbench.
- Replit-like engineering tools—manifests, projection contracts, API mappings, code changes, tests, diffs, and release workflows—belong in an advanced mode.
- Agentic Home remains shared orchestration; conversational chat supports the Studio but does not define its primary interface.
- Developer Studio should be reachable from Platform Console and authorized domain Workbench contexts, with Twin assistance during building.
- Reuse the canonical design system, Domain Registry, Projection Engine, Gateway, One Access, Twin, and governance. Generated apps must not introduce separate identity, connector state, canonical business truth, or uncontrolled publishing.
- An external Replit or Lovable generation integration is a separate decision; verify APIs, repository behavior, security, and operations before choosing one.

**Status: Proposed; pending reconciliation with current ADRs and implementation.** Do not treat this direction as an accepted architecture decision or start implementing it solely from the proposal.

**Why:** The user supplied this as an architectural proposal, and its own status explicitly leaves acceptance pending. The imported repository has later ADRs and implementation material that must be reconciled first.

**How to apply:** When the main repository is ready, check the latest canonical ADRs/specifications and the user's intended release scope, then record a decision before building or changing the Studio.
