# IntegrateWise Documentation

**Status:** Current repository documentation entry point
**Last updated:** 2026-07-30

## Read these four, in this order

This repository has ~690 markdown files, including **15 documents in
`architecture/` whose names all claim to be the canonical architecture**
(`CANONICAL_ARCHITECTURE`, `_V4`, `CANONICAL_PLATFORM_ARCHITECTURE`,
`PRODUCT_ARCHITECTURE`, `_V1`, `END_TO_END_ARCHITECTURE`, `SINGLE_END_TO_END_MAP`,
`integratewise-architecture-v2.0`, …). That ambiguity is the main source of
confusion. **These four derived views are the orientation path — outermost
inward.** They do not replace doctrine; they make it navigable.

| Order | Document                             | Answers                                                                                                                               |
| ----- | ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------- |
| 1     | [`MARKETPLACE.md`](MARKETPLACE.md)   | How is it discovered, installed and **activated**? Two marketplaces, two products, one backend                                        |
| 2     | [`PRODUCT.md`](PRODUCT.md)           | What does the **user** experience? Three concepts, four controls, one surface                                                         |
| 3     | [`PLATFORM.md`](PLATFORM.md)         | What makes it real? Services, two stores, capabilities, environments                                                                  |
| 4     | [`LOGICAL_VIEW.md`](LOGICAL_VIEW.md) | **The closed loop** — ingest → process → store → compose → communicate → think → govern → act → loop, each stage mapped to real files |

For _what is actually wired today_ (versus intended), see
[`architecture/COMPONENT_WIRING_LEDGER_2026-07-29.md`](architecture/COMPONENT_WIRING_LEDGER_2026-07-29.md).

Three numbers that are constantly confused — see `MARKETPLACE.md` §7:
**19** public MCP tools · **23** connectors · **55** internal Pool capabilities.

---

## Authority order (doctrine — wins over the views above)

The four views orient; the documents below govern. When a view and a frozen
document disagree, **the frozen document wins**:

1. [`AGENTS.md`](../AGENTS.md) — pointer, hard rules and contributor protocol.
2. [`ARCHITECTURE_LOCK.md`](architecture/ARCHITECTURE_LOCK.md) — frozen kernel,
   product and runtime doctrine.
3. [`IMPLEMENTATION_CONTRACT_v1.1.md`](architecture/IMPLEMENTATION_CONTRACT_v1.1.md) —
   identity, storage, public MCP, projection and execution alignment.
4. [`CONSOLIDATED_PRODUCT_PLATFORM_CONTRACT_v1.2.md`](architecture/CONSOLIDATED_PRODUCT_PLATFORM_CONTRACT_v1.2.md) —
   current derived Product/Platform, environment, marketplace and frontend
   standard.
5. [`SOURCE_PACK_RECONCILIATION_2026-07-28.md`](architecture/SOURCE_PACK_RECONCILIATION_2026-07-28.md) —
   source classification, conflict resolution and deliberate exclusions.
6. [`FOUR_BUTTONS.md`](architecture/FOUR_BUTTONS.md) and
   [`TWIN_BEHAVIOR.md`](architecture/TWIN_BEHAVIOR.md) — specialized OODA
   control grammar and Silent Twin behavior.
7. [`TENANT_SPINE_FORTRESS_OPERATIONAL_FLOW_MODEL.md`](architecture/TENANT_SPINE_FORTRESS_OPERATIONAL_FLOW_MODEL.md) —
   corrected Flow A/B/C/D, Operational Spine, Fortress, promotion, retention
   and environment lifecycle.
8. [`IW_SPINE_NETWORK_PLUGIN_AND_MCP_MARKETPLACE_CONTRACT.md`](architecture/IW_SPINE_NETWORK_PLUGIN_AND_MCP_MARKETPLACE_CONTRACT.md) —
   two-lane Plugin Directory/MCP Marketplace publication, embedded host UI,
   browser Workbench and connected-app discovery boundary.
9. [`CUSTOMER_ZERO_TO_EXTERNAL_PRODUCT_AND_MARKETPLACE_SPEC.md`](architecture/CUSTOMER_ZERO_TO_EXTERNAL_PRODUCT_AND_MARKETPLACE_SPEC.md) —
   Customer Zero-first implementation across the hosted Plugin and browser
   Frontend repositories, audience profiles, promotion and external release
   gates.

When any other document disagrees with this order, the sources above win.

## Canonical operating summary

```text
Development proof
→ Customer Zero validation
→ Customer Production release

External source / Workbench / AI client
→ one identity and tenant authority path
→ Flow D binding
→ Flow A / B / C processing
→ Operational Spine
→ promotion record + required authority
→ Governed Spine Writer
→ Neon Fortress
→ projection/search rehydration
→ RBAC Workbench + contextual Silent Twin
→ Capability → Governance → approval token → Hermes
→ provider outcome → re-ingestion → reconciliation
```

Canonical rules:

- Product is IntegrateWise: Onboarding, one User Workbench and the contextual
  Silent Twin.
- The distribution identity is **IW-Spine-Network**. Publish
  **IW-Spine-Network Plugin** in plugin marketplaces/directories and
  **IW-Spine-Network MCP** in MCP marketplaces/registries. Both use the
  **IW Spine Tools** semantic interface of exactly 19 tools.
- Twin is the AI Co-worker behavior. Co-worker is not a separate runtime.
- Schemas are tenant-level and entity-based. Role, department and industry
  alter projections, never physical storage.
- Neon Postgres is the Canonical Spine/Fortress. D1/KV are bounded,
  reconstructable Operational Spine state. R2 owns evidence bytes.
- Triage classifies and routes candidates. It cannot authorize or write
  canonical truth.
- Aging controls expiry, compaction, storage-class transition and deletion; it
  never grants promotion authority.
- The browser calls the Gateway through one typed client. It never calls a
  database, provider, credential wall, Hermes or the internal MCP Pool directly.
- Customer Zero is a real isolated tenant/environment, not a separate product
  or shared test tenant.
- Workers for Platforms is optional for isolated customer/agent-generated code;
  it is not required for ordinary multi-tenant Platform Workers.

## Documentation classes

| Class                         | Locations                                                                                                                                                                                                | Rule                                                                                                           |
| ----------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| **Canonical**                 | The authority set above and approved ADRs                                                                                                                                                                | Must stay current; conflicts require an approved versioned decision.                                           |
| **Active derived**            | `docs/architecture/**`, `docs/wiki/**`, `docs/frontend-v0/**`, `docs/api/**`, `docs/internal/operations/**`, `docs/internal/playbooks/**`, `docs/internal/runbooks/**`, `docs/site/**`, `docs/public/**` | May add implementation, operating, design or commercial detail but cannot redefine canon.                      |
| **Extracted target material** | `docs/platform-specs/**`                                                                                                                                                                                 | Design input only until reconciled; headings such as “canonical” inside an extraction do not confer authority. |
| **Historical evidence**       | `docs/archive/**`, `docs/outbox/**`, `docs/ip/**`, `docs/internal/status/**`, `docs/architecture/source/**` and dated root snapshots                                                                     | Preserve as written for lineage. Never use as current implementation authority.                                |

Historical documents are not rewritten merely to make their old state look
current. Their collection indexes and supersession notices route readers back
to the authority set.

## Maintained implementation handoffs

- [Frontend Platform API and Discovery](architecture/FRONTEND_PLATFORM_API_AND_DISCOVERY_SPEC.md)
- [Runtime Substrate and Surface Contract](architecture/RUNTIME_SUBSTRATE_AND_SURFACE_CONTRACT.md)
- [Product–Platform Boundary and Go-Live Standard](architecture/PRODUCT_PLATFORM_BOUNDARY_AND_GO_LIVE_STANDARD.md)
- [Platform Product Data and Projection Reference](architecture/PLATFORM_PRODUCT_DATA_AND_PROJECTION_REFERENCE.md)
- [Workbench Role–Capability Map](architecture/WORKBENCH_ROLE_CAPABILITY_MAP.md)
- [Source-Pack Reconciliation](architecture/SOURCE_PACK_RECONCILIATION_2026-07-28.md)
- [IW-Spine-Network Plugin and MCP Marketplace Contract](architecture/IW_SPINE_NETWORK_PLUGIN_AND_MCP_MARKETPLACE_CONTRACT.md)
- [Customer Zero to External Product and Marketplace Specification](architecture/CUSTOMER_ZERO_TO_EXTERNAL_PRODUCT_AND_MARKETPLACE_SPEC.md)
- [Customer Zero Hosted Plugin Code Brief](architecture/CUSTOMER_ZERO_HOSTED_PLUGIN_CODE_BRIEF.md)
- [Browser Frontend and MCP Product Code Brief](architecture/BROWSER_FRONTEND_AND_MCP_PRODUCT_CODE_BRIEF.md)
- [Documentation Completion Manifest](architecture/DOCUMENTATION_COMPLETION_MANIFEST.md)
- [Complete Company Wiki source pack](wiki/README.md)
- [Release Readiness and Verification Evidence](wiki/20-release-readiness-and-verification-evidence.md)

## Status language

| State                       | Meaning                                                                             |
| --------------------------- | ----------------------------------------------------------------------------------- |
| **Defined**                 | The required contract is decided.                                                   |
| **Implemented**             | Repository code, migration or configuration evidence exists.                        |
| **Live verified**           | The intended environment passed the required runtime, isolation and negative tests. |
| **Historical / Superseded** | Retained for lineage; not current authority.                                        |

Documentation is not implementation proof. Code presence is not deployment
proof. A deployment is not accepted without the required end-to-end evidence.

## Change discipline

1. Update the governing canonical document first.
2. Update affected active derived documents and their acceptance criteria.
3. Record source adoption and conflict resolution in the reconciliation record.
4. Mark losing historical claims as superseded; do not blend incompatible
   models.
5. Keep implementation state and live verification state separate.
6. Run formatting, local-link and contradiction checks before commit.
