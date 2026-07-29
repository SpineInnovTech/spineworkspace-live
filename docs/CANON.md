# IntegrateWise Documentation Canon

> **Status:** Canonical routing index
> **Updated:** 2026-07-29
> **Authority:** [`AGENTS.md`](../AGENTS.md)

This page routes readers to the governing documents. It does not create another
architecture.

## Governing set

| Order | Source                                                                                                                                | Governs                                                                                                               |
| ----- | ------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| 1     | [`ARCHITECTURE_LOCK.md`](architecture/ARCHITECTURE_LOCK.md)                                                                           | Kernel vocabulary, frozen laws, Product boundary, Workbench, Twin and runtime sequence                                |
| 2     | [`IMPLEMENTATION_CONTRACT_v1.1.md`](architecture/IMPLEMENTATION_CONTRACT_v1.1.md)                                                     | Clerk identity, Neon truth, D1/KV bounds, Projection Engine, 19-tool public MCP and governed execution                |
| 3     | [`CONSOLIDATED_PRODUCT_PLATFORM_CONTRACT_v1.2.md`](architecture/CONSOLIDATED_PRODUCT_PLATFORM_CONTRACT_v1.2.md)                       | Environment, repository, marketplace, frontend and release implementation standard                                    |
| 4     | [`SOURCE_PACK_RECONCILIATION_2026-07-28.md`](architecture/SOURCE_PACK_RECONCILIATION_2026-07-28.md)                                   | Source classification, conflict resolution and deliberate exclusions                                                  |
| 5     | [`FOUR_BUTTONS.md`](architecture/FOUR_BUTTONS.md)                                                                                     | Observe, Orient, Decide and Act user-control grammar                                                                  |
| 6     | [`TWIN_BEHAVIOR.md`](architecture/TWIN_BEHAVIOR.md)                                                                                   | Silent, grounded and non-authoritative Twin behavior                                                                  |
| 7     | [`TENANT_SPINE_FORTRESS_OPERATIONAL_FLOW_MODEL.md`](architecture/TENANT_SPINE_FORTRESS_OPERATIONAL_FLOW_MODEL.md)                     | Four flows, tenant entity schema, Operational Spine, Fortress, search, promotion, retention and environment lifecycle |
| 8     | [`IW_SPINE_NETWORK_PLUGIN_AND_MCP_MARKETPLACE_CONTRACT.md`](architecture/IW_SPINE_NETWORK_PLUGIN_AND_MCP_MARKETPLACE_CONTRACT.md)     | Plugin Directory package, embedded host UI, MCP Marketplace package, browser Workbench and connected-app discovery    |
| 9     | [`CUSTOMER_ZERO_TO_EXTERNAL_PRODUCT_AND_MARKETPLACE_SPEC.md`](architecture/CUSTOMER_ZERO_TO_EXTERNAL_PRODUCT_AND_MARKETPLACE_SPEC.md) | Customer Zero-first Product repositories, audience profiles, marketplace lanes and external promotion gates           |

## Current truth

- **Product:** IntegrateWise.
- **Product experience:** Onboarding → User Workbench → contextual Silent Twin.
- **Plugin marketplace/directory:** IW-Spine-Network Plugin with an MCP-backed
  app, focused interactive UI resources and workflow skills.
- **MCP marketplace/directory:** IW-Spine-Network MCP with the exact 19-tool IW
  Spine Tools contract and browser Workbench launch.
- **Identity:** Clerk for browser users; the Gateway resolves tenant membership.
- **Canonical truth:** Neon Postgres through Governed Spine Writers/Pipeline
  promotion.
- **Operational state:** D1/KV, bounded and reconstructable.
- **Evidence:** R2 bytes with canonical metadata and lineage in Neon.
- **Projection:** Entity-based truth rendered through tenant/RBAC-scoped
  projections.
- **Execution:** Capability → Governance → approval token → Hermes → provider.
- **Environment progression:** Development → Customer Zero → Customer
  Production, with isolated data, credentials and runtime state.

## Classification

- `docs/architecture/**` and `docs/wiki/**` are active only where they reference
  and conform to the governing set.
- `docs/platform-specs/**` are extracted target material, not canon.
- `docs/archive/**`, `docs/outbox/**`, `docs/ip/**`,
  `docs/internal/status/**` and `docs/architecture/source/**` are historical
  evidence.
- A title containing “canonical”, “final”, “complete” or “locked” does not
  override this routing index.

See [`docs/README.md`](README.md) for the complete documentation policy and
[`SOURCE_PACK_RECONCILIATION_2026-07-28.md`](architecture/SOURCE_PACK_RECONCILIATION_2026-07-28.md)
for adopted and rejected source claims.
