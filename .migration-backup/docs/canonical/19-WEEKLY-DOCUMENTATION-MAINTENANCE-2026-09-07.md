# Weekly Canonical Documentation Maintenance — 2026-09-07

**Repository:** `spineworkspace/spineworkspace-live`
**Review basis:** current `main` at `84edb864f602933b753376436fb56edaa19f1751`
**Coda:** canonical workspace could not be read or mutated in this automated run because the connected Coda operations require interactive user input. No Coda register status was changed.

## Purpose

Maintain the SpineWorkspace canonical documentation set without silently approving documents. Canonical lifecycle remains **Draft → Review → Approved → Superseded → Archived**.

## Changes detected

- The repository now has a single explicit Founder Canon authority: `docs/canonical/00-SPINEWORKSPACE-SPINEWORKSPACE-CANON.md`. `docs/canonical/README.md` states that this is the only document allowed to redefine architecture; the implementation alignment register describes the repository rather than defining architecture.
- The canonical set now includes the 6.1 schema expansion, Founder Goal/Architecture records, ADRs, Canonical Glossary, Data Allocation Matrix, and Implementation Alignment and Gap Register.
- A current account-centric schema was added: account anchor, bridge keys, activity counters, connector lifecycle, cross-domain trace, domain maturation, and mappings across Neon Postgres + D1.
- A unified Spine MCP Gateway was implemented with one endpoint, identity/request context, capability routing, progressive discovery, connector adapters, Spine-native capabilities, A2A capabilities and governed proposal approval/rejection. Legacy routes remain for compatibility.
- A portable agent export manifest was added; credentials are excluded by design.
- The current knowledgebase now documents identity, architecture, database schema, services, packages, account-centric model, connector governance, KPI/signal systems, work, domains, canonical objects, migrations, current state, agent rules, terminology and canonical laws.
- The 2026-09-04 alignment pass closed G-22, G-24 and G-25 and added persistence for G-23. It also fixed a projection-engine D1 entity-read defect found by the governed-chain tests.
- The UI/canonical sweep closed the orphaned OODA surfaces and aligned product terminology to `SpineWorkspace` / `AI Workbench`; 70 pre-canon docs were stamped `SUPERSEDED` while archive/frozen material was retained.
- The latest lesson-learned and documentation commits should be treated as evidence updates, not automatic architecture approval.

## Register updates

**Coda register:** no mutation performed because the Coda connector was unavailable in non-interactive automation mode.

**Repository register / alignment evidence:** current `17-IMPLEMENTATION-ALIGNMENT-AND-GAP-REGISTER.md` is the evidence register. It records G-30 as **Partially Fixed** and G-31 as **Fixed**; the document also retains earlier dated measurements rather than rewriting history.

No document was promoted to `Approved`.

## Unresolved contradictions / open evidence

### P0 — Business Context to Work priority

G-12 remains the principal product/runtime gap. `ActiveContextBundle` now carries a partial `BusinessContextAlignment`, but the Mission → Objectives → Goals → KPIs → Work chain is not complete and action ranking is not yet driven by the complete business-priority chain.

**Owner:** Product Architecture + Projection Platform

### P0 — Identity authority

The alignment register still identifies both `clerk-auth.ts` and `descope-auth.ts` in Gateway. The repository needs an explicit decision whether this is migration state or deliberate IdP layering.

**Owner:** Security / Identity

### P0 — Discovery and Activation

The canonical operating model names an Activation Bridge and Discovery Engine, while the implementation evidence does not show those exact first-class structures. The capability may exist under other names, but the contract is not yet unambiguous.

**Owner:** Platform / Activation

### P0 — Spine / Continuity scopes

The alignment register continues to record a continuity gap: the repository's implemented memory-scope model does not yet fully match the three-scope canonical requirement.

**Owner:** Spine / Memory Platform

### P1 — Projection / Workbench naming

Projection Engine and Active Context Bundle are implemented, but `Workbench Contract` is still an overloaded term. The canonical language should remain Projection → View/Surface binding rather than creating another architectural layer.

**Owner:** Product / Frontend

### P1 — MCP Pool evidence

MCP Pool is structurally present, but the alignment register deliberately leaves its end-to-end L1 read path **Not Verified**. Do not convert presence of router/registry files into production-readiness claims.

**Owner:** MCP / Platform

## Missing P0 documents / contracts

- Complete Business Context → Work priority contract
- One Auth / identity layering decision record
- Activation Bridge contract
- Discovery bootstrap contract
- Three continuity-scope implementation contract
- Data contract covering the expanded account/domain schema
- Production threat model / security verification matrix

These should be consolidated from existing material where possible; do not create parallel architecture definitions.

## Stale / superseded material

- Pre-canon UI/docs carrying the old product vocabulary; many were already explicitly stamped `SUPERSEDED`.
- OODA toolbar/command-rail surfaces removed from active product code.
- Older Twin Workbench terminology; current canonical product surface is **AI Workbench**.
- Any older architecture page that claims authority above the Founder Canon.
- Any document that treats implementation presence as production readiness.
- Historical provider/auth wording that does not state whether it is current, migration-only, or historical.

## Duplicate consolidation candidates

1. Founder architecture / goal / flow records → Founder Canon + focused ADRs.
2. Schema inventory + domain mappings + account anchor → Canonical Spine Schema / Data Contract.
3. Projection Engine + Workbench + surface-binding material → Projection & View Architecture.
4. Twin + agent roster + ADK/orchestration material → Twin / Agent Runtime Contract.
5. Memory + continuity + promotion + triage → Memory Lifecycle & Continuity Contract.
6. MCP Gateway + MCP Pool + connector capabilities → Capability / MCP Contract.
7. Marketplace + installation + activation + discovery → Marketplace / Activation Contract.
8. Export/knowledgebase/agent operating guides → Agent Operating Contract + Repository Archaeology Protocol.

## Required actions

| Priority | Owner                  | Action                                                                                                                                                               |
| -------- | ---------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| P0       | Founder / Architecture | Resolve the remaining Business Context → Objectives → Goals → KPIs → Work contract and record it as an ADR-backed canonical contract.                                |
| P0       | Security / Identity    | Decide and document the Clerk/Descope/One Auth layering state.                                                                                                       |
| P0       | Platform               | Define Activation Bridge and Discovery bootstrap contracts or explicitly map the existing implementations to those canonical concepts.                               |
| P0       | Spine / Memory         | Close the three-continuity-scope implementation gap.                                                                                                                 |
| P1       | Projection Platform    | Verify the MCP/Projection L1 read path end to end.                                                                                                                   |
| P1       | Product / Frontend     | Finish the Projection/View terminology consolidation and keep AI Workbench as the canonical user-facing AI surface.                                                  |
| P1       | Documentation Owner    | Synchronize these evidence changes into the Coda Canonical Document Register when interactive Coda access is available; do not infer approval from repository state. |

## Maintenance rule

**One canonical concern → one governing document → many supporting/publication projections.**

Implementation alignment records measure reality. ADRs record accepted decisions. The Founder Canon defines architecture. Historical/superseded documents remain lineage only.
