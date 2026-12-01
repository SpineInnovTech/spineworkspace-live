# 13-Domain Human Workbench Remix Blueprint (2026-11-27)

**Rule:** `One Domain = Standalone Human Workbench + Shared Platform (Unified MCP Registry + Adaptive Spine + One Auth)`  
**Reference Decision:** [`ADR-2026-11-27-02`](../canonical/adr/ADR-2026-11-27-02-unified-mcp-registry-capability-runtime-and-domain-workbenches.md)  
**Machine-Checkable Catalog:** `packages/workbench-config/src/domain-apps.ts` (`DOMAIN_APPS`)

---

## 1. Template Architecture

All 13 ontology domains share two proven Lovable / TanStack Start human workbench templates and resolve both domain projections and shared Platform drawers through the **Unified MCP Registry** (`spine.invoke(capabilityId, input)`):

| Template ID | Best Fit Domains | Core UI Pattern |
| :--- | :--- | :--- |
| **`account-success-tam`** *(live active consumer: `NirmalPrinceJ/account-success`)* | `customer-success`, `sales`, `revenue-operations`, `customer-support`, `marketing`, `people`, `legal` | Entity / Account 360, Portfolio Matrix, Risk & Health Signals, Approval Inbox, Work/Tasks, Connector Drawer, Twin Ask, Surface Routes (`/surface/$surfaceKey`) |
| **`business-intelligence`** | `executive`, `finance`, `operations`, `product`, `engineering`, `platform-administration` | Command KPI Summary, Cross-Domain Metrics & Variance Views, Signals, Approval Inbox, Twin Ask, Adaptive Schema & Platform Drawer |

Every domain workbench shares the exact same Platform capabilities (`integration.list`, `connector.catalog.list`, `capability.activate`, `mcp.pool.list`, `host.connections.list`, `schema.adaptive.get`) and core execution capabilities (`governance.approvals.list`, `governance.approvals.decide`, `twin.session.create`, `twin.propose`, `knowledge.search`, `continuity.context.get`, `work.items.list`, `work.items.create`).

---

## 2. The 13 Domain Workbenches (`DOMAIN_APPS`)

| # | Domain App (`id`) | Ontology Domain | Template | Target Host | Target Repository | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | `executive` | `Executive` | `business-intelligence` | `founderops.spineworkspace.com` | `SpineInnovTech/workbench-executive` | Planned remix |
| 2 | `sales` | `Sales` | `account-success-tam` | `sales.spineworkspace.com` | `SpineInnovTech/workbench-sales` | Planned remix |
| 3 | `revenue-operations` | `RevOps` | `account-success-tam` | `revops.spineworkspace.com` | `SpineInnovTech/workbench-revops` | Planned remix |
| 4 | `customer-success` | `CustomerSuccess` | `account-success-tam` | `cs.spineworkspace.com` | `NirmalPrinceJ/account-success` | **Active validated consumer** |
| 5 | `customer-support` | `Support` | `account-success-tam` | `support.spineworkspace.com` | `SpineInnovTech/workbench-support` | Planned remix |
| 6 | `marketing` | `Marketing` | `account-success-tam` | `marketing.spineworkspace.com` | `SpineInnovTech/workbench-marketing` | Planned remix |
| 7 | `finance` | `Finance` | `business-intelligence` | `finance.spineworkspace.com` | `SpineInnovTech/workbench-finance` | Planned remix |
| 8 | `operations` | `Operations` | `business-intelligence` | `operations.spineworkspace.com` | `SpineInnovTech/workbench-operations` | Planned remix |
| 9 | `product` | `Product` | `business-intelligence` | `product.spineworkspace.com` | `SpineInnovTech/workbench-product` | Planned remix |
| 10 | `engineering` | `Engineering` | `business-intelligence` | `engineering.spineworkspace.com` | `SpineInnovTech/workbench-engineering` | Planned remix |
| 11 | `people` | `People` | `account-success-tam` | `people.spineworkspace.com` | `SpineInnovTech/workbench-people` | Planned remix *(needs `domainPackages`)* |
| 12 | `legal` | `Legal` | `account-success-tam` | `legal.spineworkspace.com` | `SpineInnovTech/workbench-legal` | Planned remix *(needs `domainPackages`)* |
| 13 | `platform-administration` | `Platform` | `business-intelligence` | `platform.spineworkspace.com` | `SpineInnovTech/spineworkspace-live` | **Active Platform monorepo** |

---

## 3. Step-by-Step Remix Checklist (Cloning `NirmalPrinceJ/account-success` → Any Domain)

1. **Create Repo & Keep Sync Contract**: Clone `NirmalPrinceJ/account-success` and update `spine-sync.consumer.json` for the target domain (`primaryEntry`, `projections`), keeping `scripts/verify-sync.mjs` intact so `services/gateway/`, `apps/{auth,web}/`, `src/lib/mcp/`, and secrets never leak into consumer repos.
2. **Swap Domain Contract & Navigation**: Update `src/lib/spine-contract.ts` (`primaryProjection`, `primaryEntry`) and `src/lib/navigation-registry.ts` using the target entry from `DOMAIN_APPS` (`packages/workbench-config/src/domain-apps.ts`).
3. **Reuse Shared Capability Gateway Layer**: Keep `src/lib/gateway/client.server.ts`, `src/lib/gateway/capability-registry.ts`, and `src/lib/gateway/projection.functions.ts` unchanged except for domain projection defaults—every Platform drawer (`integration.list`, `connector.catalog.list`, `mcp.pool.list`, `host.connections.list`, `schema.adaptive.get`) and Workbench flow (`governance.approvals.*`, `twin.*`, `work.items.*`, `knowledge.search`, `continuity.context.get`) resolves automatically through the Unified MCP Registry.
4. **Consume Adaptive Spine Schema**: On tenant first login, Gateway calls `SCHEMA_AI` (`createInitialBaseTenantSchema`) so the new tenant starts with **Base Spine Schema v1**, then adapts dynamically (`propagateDataAndAdaptTenantSchema`) as domain connectors sync.
5. **Verify Consumer Before Release**: Run `tsc --noEmit`, `vitest run`, `vite build`, and `node scripts/verify-sync.mjs` in the remixed repository.
