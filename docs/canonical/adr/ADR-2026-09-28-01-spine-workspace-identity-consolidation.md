# ADR-2026-09-28-01 — SpineWorkspace identity consolidation

**Status:** ACCEPTED — 2026-09-28 (founder decision, verbatim direction recorded)

**Supersedes:** the *brand* layer of `ADR-2026-09-04-04`
(SpineWorkspace-and-SpineWorkspace separation). That ADR's rationale —
"users buy a working environment, not infrastructure" — is preserved and
extended: the split name itself forced two top-level brands, so the
separation is collapsed rather than maintained.

## Context

SpineWorkspace originally named the thesis — integrate disconnected
enterprise systems. The product evolved past integration: business
context → governed truth → work → intelligence → approval → execution →
reconciliation → continuity. Integration is infrastructure underneath
that model, not the category-defining concept. Carrying two top-level
brands (SpineWorkspace → SpineWorkspace → Spine Fabric → Twin →
Workbench) forces a customer to learn the company name before the
architecture.

## Decision

**SpineWorkspace is the canonical identity.** It names the company-
facing brand, the product, the platform/runtime, the developer/docs
identity, the marketplace, and all domains, messaging, decks, demos, and
customer communication.

**Orthography:** the canonical written form is **"SpineWorkspace"**
(compact, one word) — enforced by boundary rule R18 across user-facing
surfaces, code identifiers, domains, and documentation. The spaced form
"Spine Workspace" may appear in informal prose where readability demands,
but is never the canonical brand rendering and remains a lint violation
in scanned surfaces.

Canonical hierarchy:

| Term                  | Meaning                                                                |
| --------------------- | ---------------------------------------------------------------------- |
| **SpineWorkspace**   | Company, brand, product, and platform (`spineworkspace.com`)           |
| **Spine**             | The governed contextual / business operating layer                     |
| **Spine Fabric**      | Context, truth, relationship, signal, and continuity fabric            |
| **Spine Workbench**   | The human work surface                                                 |
| **Spine Twin**        | The context-aware AI counterpart                                       |
| **Spine Marketplace** | MCP / plugins / connectors / capabilities                              |
| **Spine Runtime**     | Governance, orchestration, execution, observe/reconcile                |
| **Spine InnovLabs**   | Parent company / org name — the entity layer                           |
| **IntegrateWise**     | Legacy, legal, and historical reference only                           |

The conceptual model: SpineWorkspace *is* the platform; the Spine is
the contextual operating layer underneath the workspace. The Twin, the
connector layer, and AI are not the product — the workspace around
continuously assembled business context is the product.

## Explicitly not changed

- **Legal entity.** Spine InnovLabs is the parent company / org name
  (founder direction 2026-09-30). Registered legal wording
  ("IntegrateWise LLP") stands until the formal legal transition
  completes; documents that need the entity may use "SpineWorkspace, a
  Spine InnovLabs product" or retain the registered-entity wording where
  legal formality is required.
- **Code identifiers.** Package names (`@spineworkspace/*`), repo names,
  service identifiers, and the tenant slug `spineworkspace` remain until a
  dedicated mechanical migration. Prose and product vocabulary use
  "SpineWorkspace"; code symbol renames are a separate change class.
- **The Spine data model.** "Spine" the governed context substrate keeps
  its existing precise meaning within the hierarchy.

## Consequences

- Canonical docs, glossaries, ADRs, and agent output use the hierarchy
  above; "SpineWorkspace" appears only in legal/historical contexts.
- `18-CANONICAL-GLOSSARY.md` §Company/product terms updated accordingly.
- Prior phrasing ("SpineWorkspace platform powers SpineWorkspace") is
  retired: SpineWorkspace is the platform.
