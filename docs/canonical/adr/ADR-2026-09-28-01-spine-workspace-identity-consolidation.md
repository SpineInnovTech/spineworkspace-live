# ADR-2026-09-28-01 — Spine Workspace identity consolidation

**Status:** ACCEPTED — 2026-09-28 (founder decision, verbatim direction recorded)

**Supersedes:** the *brand* layer of `ADR-2026-09-04-04`
(IntegrateWise-and-SpineWorkspace separation). That ADR's rationale —
"users buy a working environment, not infrastructure" — is preserved and
extended: the split name itself forced two top-level brands, so the
separation is collapsed rather than maintained.

## Context

IntegrateWise originally named the thesis — integrate disconnected
enterprise systems. The product evolved past integration: business
context → governed truth → work → intelligence → approval → execution →
reconciliation → continuity. Integration is infrastructure underneath
that model, not the category-defining concept. Carrying two top-level
brands (IntegrateWise → SpineWorkspace → Spine Fabric → Twin →
Workbench) forces a customer to learn the company name before the
architecture.

## Decision

**Spine Workspace is the canonical identity.** It names the company-
facing brand, the product, the platform/runtime, the developer/docs
identity, the marketplace, and all domains, messaging, decks, demos, and
customer communication.

Canonical hierarchy:

| Term                  | Meaning                                                                |
| --------------------- | ---------------------------------------------------------------------- |
| **Spine Workspace**   | Company, brand, product, and platform (`spineworkspace.com`)           |
| **Spine**             | The governed contextual / business operating layer                     |
| **Spine Fabric**      | Context, truth, relationship, signal, and continuity fabric            |
| **Spine Workbench**   | The human work surface                                                 |
| **Spine Twin**        | The context-aware AI counterpart                                       |
| **Spine Marketplace** | MCP / plugins / connectors / capabilities                              |
| **Spine Runtime**     | Governance, orchestration, execution, observe/reconcile                |
| **IntegrateWise**     | Legacy, legal, and historical reference only                           |

The conceptual model: Spine Workspace *is* the platform; the Spine is
the contextual operating layer underneath the workspace. The Twin, the
connector layer, and AI are not the product — the workspace around
continuously assembled business context is the product.

## Explicitly not changed

- **Legal entity.** IntegrateWise LLP continues until a methodical legal
  transition. Documents that need the entity keep wording such as
  "Spine Workspace, operated by IntegrateWise LLP."
- **Code identifiers.** Package names (`@integratewise/*`), repo names,
  service identifiers, and the tenant slug `integratewise` remain until a
  dedicated mechanical migration. Prose and product vocabulary use
  "Spine Workspace"; code symbol renames are a separate change class.
- **The Spine data model.** "Spine" the governed context substrate keeps
  its existing precise meaning within the hierarchy.

## Consequences

- Canonical docs, glossaries, ADRs, and agent output use the hierarchy
  above; "IntegrateWise" appears only in legal/historical contexts.
- `18-CANONICAL-GLOSSARY.md` §Company/product terms updated accordingly.
- Prior phrasing ("IntegrateWise platform powers SpineWorkspace") is
  retired: Spine Workspace is the platform.
