> **ARCHIVED — historical reference, not canon.** Imported 2026-11-15 from the 2026-07-27 IntegrateWise Canonical Update Pack (claude.ai Project `Core docs/Archive.zip`). Original SHA-256 prefix `95181d3d704695c7`; the text below is byte-identical to the original. Authority: superseded per record S-01 in [`DECISION-AND-SUPERSESSION-REGISTER.md`](../../DECISION-AND-SUPERSESSION-REGISTER.md); current owners are listed in [`DOCUMENTATION-UPDATE-REGISTER.md`](../../DOCUMENTATION-UPDATE-REGISTER.md).

# IntegrateWise Canonical Update Pack

**Freeze date:** 2026-07-27  
**Purpose:** Bring the product, architecture, implementation, mapping, onboarding, capability, Workbench, Spine, Twin, ADK, MCP and deployment documents into one coherent current-state canon.

## Update policy

This pack does not erase the architectural genealogy. Existing evolution traces, chat exports, verification reports and historical decks remain evidence snapshots. Active specifications are superseded by the documents in this pack wherever they conflict.

The update follows four rules:

1. **Architecture fidelity over document fidelity.** Historical documents are retained, but current implementation and product decisions follow the latest canonical model.
2. **No new foundational layer without necessity.** New behavior is composed from the existing platform contracts before introducing a new runtime.
3. **Stable product shell, adaptive work.** Global navigation and minimum operating structure remain stable. Work surfaces, views, fields, memory, capabilities and density adapt through Projection and Auto-Tuning.
4. **Mandatory Base Spine, additive expansion only.** Role, industry, tenant, connector and user context may expand the model but may not reduce or redefine the minimum operating contract.

## Current canonical product statement

IntegrateWise is a **self-organizing operational workspace and continuity runtime** where each person works in a stable shared shell with an adaptive Workbench and a contextual Twin over organizational truth the organization owns.

The platform combines:

- a mandatory **Adaptive Spine** for canonical operational truth and continuity;
- a **Projection Engine** that composes role-, department-, industry-, tenant- and context-aware work surfaces;
- an **Adaptive Workbench** that supports tables, views, pages, records, operational canvases and governed capabilities over the same data;
- a contextual **Twin** that observes, orients, proposes, prepares and monitors without becoming the source of truth or bypassing authority;
- a **Capability Fabric**, MCP/Spine Network and ADK that discover and resolve tool-to-tool, memory, agent-to-agent, local, API and workflow execution paths;
- **Governance** and human approval before consequential actions;
- **Hermes/Execution** for reliable orchestration, retries, reconciliation and outcome capture;
- a **Platform Auto-Tuning Control Plane** that moves a user from initial activation toward an optimized working state by tuning projections, layouts, capability placement, hydration, routing and runtime parameters within explicit policy bounds.

## Documents in this pack

| File | Purpose |
|---|---|
| `01_CANONICAL_PRODUCT_AND_ARCHITECTURE.md` | Product definition, invariants, layers, boundaries and current architecture |
| `02_ADAPTIVE_WORKBENCH_AND_AUTO_TUNING_SPEC.md` | Adaptive shell, projection model, UI auto-tuning and Spine/runtime auto-tuning |
| `03_RUNTIME_FLOWS_AND_LIFECYCLES.md` | Activation, ingestion, OODA, capability, sync, memory and lifecycle flows |
| `04_SPINE_NETWORK_MCP_ADK_CAPABILITY_MODEL.md` | Marketplace onboarding, connector network, MCP, ADK and capability resolution |
| `05_IMPLEMENTATION_AND_DEPLOYMENT_SEQUENCE.md` | Delivery sequence, release gates, verification and Customer Zero rollout |
| `06_TERMINOLOGY_AND_SUPERSESSION.md` | Canonical vocabulary and concepts that are historical, renamed or superseded |
| `07_V0_AND_FRONTEND_IMPLEMENTATION_BRIEF.md` | Updated UI/build brief replacing stale multi-app and dashboard-first prompts |
| `08_DOCUMENT_UPDATE_REGISTER.md` | Audit register showing what is active, historical, superseded or requires regeneration |
| `09_EVOLUTION_TRACE_ADDENDUM_2026-07-27.md` | Adds the Adaptive Triad, Spine Network and Auto-Tuning phases to the historical genealogy |
| `IntegrateWise_Canonical_Mapping_Register_2026-07-27.xlsx` | Runtime, flow, surface, ontology, auto-tuning, terminology and implementation mappings |

## Authority order

When two artifacts conflict, use this order:

1. This update pack and its mapping workbook.
2. Versioned contracts and ADRs in the active codebase.
3. Fresh code-derived wiring and runtime verification reports.
4. Architecture freeze documents from July 2026.
5. Earlier product specifications and v11 documents.
6. Historical conversation exports, decks and evolution traces.

## Items intentionally not overwritten

The following are preserved as snapshots and should not be edited as though they were current specifications:

- architectural evolution traces;
- repository inspection and verification JSON exports;
- historic product decks and generated images;
- the Company Wiki PDF export;
- previous chat transcripts and decision histories.

They are indexed in `08_DOCUMENT_UPDATE_REGISTER.md` and must be regenerated or annotated from the current canon rather than silently changed.
