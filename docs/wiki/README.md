# IntegrateWise — Complete Company Wiki

**Documentation status:** Maintained source pack

**Canon cut:** 2026-07-29

**Coda target:** A non-destructive copy of the existing Company Wiki template

**Canonical precedence:** `docs/architecture/ARCHITECTURE_LOCK.md` as amended by
`IMPLEMENTATION_CONTRACT_v1.1.md`, with the current derived environment and
lifecycle standards in `CONSOLIDATED_PRODUCT_PLATFORM_CONTRACT_v1.2.md` and
`TENANT_SPINE_FORTRESS_OPERATIONAL_FLOW_MODEL.md`, and marketplace publication
in `IW_SPINE_NETWORK_PLUGIN_AND_MCP_MARKETPLACE_CONTRACT.md`. Customer
Zero/external Product profiles and repository promotion are governed by
`CUSTOMER_ZERO_TO_EXTERNAL_PRODUCT_AND_MARKETPLACE_SPEC.md`.

This directory is the source-traced publishing pack for the complete IntegrateWise
company wiki. It is designed to be migrated into Coda as one page per numbered
file while keeping repository architecture documents and implementation evidence
as the governing sources.

## Status vocabulary

Every claim in the wiki uses one of these states:

| State           | Meaning                                                                         |
| --------------- | ------------------------------------------------------------------------------- |
| **Canonical**   | Current governing decision.                                                     |
| **Implemented** | Present in code or runtime configuration; production proof may still be absent. |
| **Verified**    | Demonstrated end to end with recorded evidence.                                 |
| **Draft**       | Proposed and awaiting approval.                                                 |
| **Historical**  | Preserved to explain origin or evolution.                                       |
| **Superseded**  | Retained for traceability but no longer governing.                              |
| **Unverified**  | A claim or runtime state that requires evidence.                                |

Code presence is not production verification. A marketplace card is not a live
connector. A deployed service is not an accepted user journey. Conflicts resolve
in this order: frozen canon, later approved ADR, implementation evidence, verified
runtime evidence, then historical material.

## Wiki structure

1. [00 — Master Canon and Source Registry](./00-master-canon-and-source-registry.md)
2. [01 — Company and Founding Narrative](./01-company-and-founding-narrative.md)
3. [02 — Product Definition and Category](./02-product-definition-and-category.md)
4. [03 — User Journeys and Activation](./03-user-journeys-and-activation.md)
5. [04 — Workspace and Workbench Product Specification](./04-workspace-and-workbench-product-specification.md)
6. [05 — Role and Department Workbenches](./05-role-and-department-workbenches.md)
7. [06 — Adaptive Spine and Continuity Ontology](./06-adaptive-spine-and-continuity-ontology.md)
8. [07 — Projection Engine and SharedWorkbench](./07-projection-engine-and-shared-workbench.md)
9. [08 — Twin, AI, Memory, and Cognition](./08-twin-ai-memory-and-cognition.md)
10. [09 — Adaptive Learning and Tuning](./09-adaptive-learning-and-tuning.md)
11. [10 — Capability Fabric](./10-capability-fabric.md)
12. [11 — MCP, ADK, SDK, APIs, and Developer Platform](./11-developer-platform.md)
13. [12 — Connectors, Integration Manager, and Spine Network](./12-connectors-integration-manager-and-spine-network.md)
14. [13 — Governance, Security, Identity, and Audit](./13-governance-security-identity-and-audit.md)
15. [14 — Hermes, Execution, Sync, and Reconciliation](./14-hermes-execution-sync-and-reconciliation.md)
16. [15 — Events, Queues, Reliability, and Observability](./15-events-queues-reliability-and-observability.md)
17. [16 — Infrastructure and Deployment Architecture](./16-infrastructure-and-deployment-architecture.md)
18. [17 — Customer Zero and Company Lifecycle OS](./17-customer-zero-and-company-lifecycle-os.md)
19. [18 — GTM, Marketplace, Packaging, and Monetization](./18-gtm-marketplace-packaging-and-monetization.md)
20. [19 — Implementation Plan and Repository Mapping](./19-implementation-plan-and-repository-mapping.md)
21. [20 — Release Readiness and Verification Evidence](./20-release-readiness-and-verification-evidence.md)
22. [21 — ADRs, Glossary, Invariants, and Superseded Concepts](./21-adrs-glossary-invariants-and-superseded-concepts.md)
23. [22 — Source Traceability Appendix](./22-source-traceability-appendix.md)

## Current launch decision

The July 30 launch path is Clerk for browser identity, Gateway for authoritative
user/account/tenant resolution, Nango as the provider credential wall, Vercel
for the Next.js Workbench, Cloudflare for platform services, Neon for canonical
truth, Pipeline as the sole Spine writer, and Governance → Hermes for approved
execution.

The four-flow data lifecycle is:

```text
Flow D authority binding
→ Flow A / B deterministic preparation or Flow C Triage
→ Operational Spine
→ governed promotion
→ Neon Fortress
→ RBAC projection and search
→ Workbench + Silent Twin
→ Governance → Hermes → provider
→ re-ingestion, verification and reconciliation
```

Operational aging never promotes truth. Customer Zero is isolated production
proof, and no Customer Zero memory or data enters Customer Production.

An installed connector is operational only when the complete server-owned tuple
resolves:

```text
(user_id, account_id, tenant_id, provider_key, provider_workspace_id,
 connector_binding_id, spine_connection_id, schema_binding_set)
```

Missing or mismatched identity, Spine, credential, provider-workspace, or schema
evidence makes the connector stale. Stale connectors cannot sync, activate
capabilities, count as connected, enter projections or Twin context, or execute.
