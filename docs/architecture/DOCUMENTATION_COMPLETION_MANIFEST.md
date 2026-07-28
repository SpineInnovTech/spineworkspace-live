# Documentation Completion Manifest

**Status:** Current documentation control index — derived from frozen authority
**Date:** July 28, 2026
**Purpose:** Make the final documentation set discoverable, distinguish governing
documents from evidence and history, and record the remaining documentation
closure checks.

## 1. Authority order

1. [`AGENTS.md`](../../AGENTS.md)
2. [`ARCHITECTURE_LOCK.md`](ARCHITECTURE_LOCK.md)
3. [`IMPLEMENTATION_CONTRACT_v1.1.md`](IMPLEMENTATION_CONTRACT_v1.1.md) for
   later implementation detail
4. [`FOUR_BUTTONS.md`](FOUR_BUTTONS.md) and [`TWIN_BEHAVIOR.md`](TWIN_BEHAVIOR.md)
5. [`CONSOLIDATED_PRODUCT_PLATFORM_CONTRACT_v1.2.md`](CONSOLIDATED_PRODUCT_PLATFORM_CONTRACT_v1.2.md)
   for the reconciled runtime, environment, marketplace and frontend/API
   implementation standard
6. Approved implementation and release evidence, only where it does not
   conflict with the sources above

No presentation, conversation export, prototype, provider documentation, or
historical architecture file may redefine the frozen product or platform.

## 2. Final documentation coverage

The primary derived implementation handoff is
`CONSOLIDATED_PRODUCT_PLATFORM_CONTRACT_v1.2.md`. The detailed documents below
support it; none overrides the frozen authority order.

| Coverage | Governing / primary documents | Required use |
| --- | --- | --- |
| Product and Workbench | `ARCHITECTURE_LOCK.md`, `FOUR_BUTTONS.md`, `TWIN_BEHAVIOR.md`, `WORKBENCH_MATRIX.md`, `WORKBENCH_ROLE_CAPABILITY_MAP.md`, `FRONTEND_PLATFORM_API_AND_DISCOVERY_SPEC.md` | Product design, UX, role/view composition, Gateway wiring and discovery |
| Platform and runtime | `IMPLEMENTATION_CONTRACT_v1.1.md`, `PLATFORM_ARCHITECTURE.md`, `CANONICAL_PLATFORM_ARCHITECTURE.md`, `RUNTIME_SUBSTRATE_AND_SURFACE_CONTRACT.md` | Service boundaries, runtime guarantees, data ownership, surface contracts |
| Spine, projection, and governance | `ADAPTIVE_SPINE_MODEL_v1.md`, `PROJECTION_CONSTITUTION.md`, `GOVERNANCE_CONSTITUTION.md`, `EXECUTION_CONSTITUTION.md`, `PLATFORM_PRODUCT_DATA_AND_PROJECTION_REFERENCE.md` | Schema, storage split, connector-to-Spine mapping, read paths, canonical writes, approvals |
| Connectors and Marketplace | `CONNECTOR_CONSTITUTION.md`, `CAPABILITY_CONSTITUTION.md`, `AI_CONNECTOR_MCP_FLOW.md`, `PRODUCT_PLATFORM_BOUNDARY_AND_GO_LIVE_STANDARD.md` | Connector lifecycle, MCP, marketplace publication, activation |
| Engineering agent work | `SPINE_INTELLIGENCE_AGENT.md`, `PRODUCT_PLATFORM_BOUNDARY_AND_GO_LIVE_STANDARD.md` | Bounded code proposals, testing, approval, execution |
| Release and verification | `MASTER_EXECUTION_PLAN.md`, `docs/wiki/20-release-readiness-and-verification-evidence.md` | Environment gates, launch evidence, stop-ship checks |
| Full source-traced company set | `docs/wiki/README.md`, `docs/wiki/00-master-canon-and-source-registry.md`, `docs/wiki/22-source-traceability-appendix.md` | Internal knowledge, Coda publishing, source traceability |
| Supplied attachment/source reconciliation | `SOURCE_PACK_RECONCILIATION_2026-07-28.md` | Exact duplicates, source authority, adopted decisions, superseded claims, archive treatment and sensitive exclusions |

## 3. Required documentation for every delivery

Every capability, connector, MCP channel, coding-agent change, and Product
surface must include:

1. Owner and bounded responsibility.
2. Entry, input, output, state ownership, authority boundary, and failure path.
3. Development readiness, Platform release readiness, and Customer activation
   readiness.
4. Identity, consent, credential, tenant, and audit requirements.
5. Test and verification evidence, rollback/removal conditions, and documentation
   updates.

## 4. Known closure checks

The maintained wiki pack is complete as an indexed source set. The `docs/frontend-v0`
README, however, links to eight files that are not currently present:

- `07_WORK_SURFACE_INTERACTION_MODEL.md`
- `09_CONNECTOR_MARKETPLACE_AND_INTEGRATION_REGISTRY_UI.md`
- `10_CUSTOMER_ZERO_MCP_POOL_UI.md`
- `11_PLATFORM_MODULES_UI.md`
- `12_ADMINISTRATION_UI.md`
- `13_SHARED_COMPONENTS_AND_FRONTEND_STATE.md`
- `14_RESPONSIVE_LAYOUT_AND_MOBILE_BEHAVIOR.md`
- `15_FRONTEND_TESTING_AND_ACCEPTANCE.md`

Until those documents are added or their links are intentionally removed, the
frontend-v0 handoff set is incomplete. This is a documentation closure item; it
does not alter the frozen Platform canon.

## 5. Historical material

Older architecture snapshots, implementation plans, generated exports, and
conversation transcripts are retained for rationale and evidence only. When they
disagree with the authority order above, label them **Historical** or
**Superseded** rather than silently blending their claims into current work.
