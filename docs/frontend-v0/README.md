# IntegrateWise v0 Frontend Documentation Set

This directory is the implementation handoff for the v0 Workbench frontend.

The Customer Zero/external audience profiles and the hosted Plugin versus
browser Workbench repository split are governed by
[`CUSTOMER_ZERO_TO_EXTERNAL_PRODUCT_AND_MARKETPLACE_SPEC.md`](../architecture/CUSTOMER_ZERO_TO_EXTERNAL_PRODUCT_AND_MARKETPLACE_SPEC.md).
The hosted Plugin runtime and shared-SaaS provisioning handoff is
[`CUSTOMER_ZERO_HOSTED_PLUGIN_CODE_BRIEF.md`](../architecture/CUSTOMER_ZERO_HOSTED_PLUGIN_CODE_BRIEF.md).
The complete browser Workbench and MCP-to-browser handoff is
[`BROWSER_FRONTEND_AND_MCP_PRODUCT_CODE_BRIEF.md`](../architecture/BROWSER_FRONTEND_AND_MCP_PRODUCT_CODE_BRIEF.md).

## Scope

These documents define the frontend only. They do not authorize backend, database, infrastructure, connector-runtime, agent-runtime, or canonical Spine implementation.

The frontend consumes the Platform through the typed Gateway contract. Local
adapters and deterministic demo data are permitted only in Development and must
be visibly identified; they may not silently replace live Customer Zero or
Production behavior.

## Product rules

1. The Workbench is work-first.
2. Role, department, industry, tenant configuration, and permissions resolve RBAC projections over one tenant-level entity model.
3. Department views are projection definitions, not schemas or storage partitions.
4. Twin is silent by default and surfaces contextually only where material work value exists.
5. Twin may detect, predict, explain, and prepare. It may not execute autonomously, write canonical truth, or change a source system without explicit approval.
6. The Four Buttons are the interaction grammar: Store in Spine, Ask your Twin, Assign your Twin, Approve Twin's Action.
7. IW-Spine-Network is published as a Plugin for embedded AI-host UI and as an
   MCP package for remote clients plus the browser Workbench. Both use the exact
   19-tool IW Spine Tools contract.
8. The shared Platform modules are Integration Manager, Configuration Manager, Activation Hub, Network Graphs, Governance, and Continuity.
9. Internal MCP Pool operations are Customer Zero/Platform-admin surfaces and are never confused with the public 19-tool MCP.
10. The frontend must remain provider-neutral and backend-independent.

## Documents

### Foundation

- [01 — Frontend Scope and Boundaries](01_FRONTEND_SCOPE_AND_BOUNDARIES.md)
- [02 — Workbench Information Architecture](02_WORKBENCH_INFORMATION_ARCHITECTURE.md)
- [03 — Role-Based Workspace and View Resolution](03_ROLE_BASED_WORKSPACE_AND_VIEW_RESOLUTION.md)
- [04 — Existing Component Inventory and Reuse Map](04_EXISTING_COMPONENT_INVENTORY_AND_REUSE_MAP.md)
- [05 — Login, Signup, Onboarding and Activation Preview](05_AUTH_ONBOARDING_AND_ACTIVATION_PREVIEW.md)

### Work and Twin

- [06 — Contextual Twin and Four Buttons](06_CONTEXTUAL_TWIN_AND_FOUR_BUTTONS.md)
- [07 — Work Surface Interaction Model](07_WORK_SURFACE_INTERACTION_MODEL.md)

### Connectivity

- [08 — IW-Spine-Network Marketplace Specification](08_IW_SPINE_NETWORK_MARKETPLACE_SPEC.md)
- [09 — Connector Marketplace and Integration Registry UI](09_CONNECTOR_MARKETPLACE_AND_INTEGRATION_REGISTRY_UI.md)
- [10 — Customer Zero MCP Pool UI](10_CUSTOMER_ZERO_MCP_POOL_UI.md)

### Platform surfaces

- [11 — Platform Modules UI](11_PLATFORM_MODULES_UI.md)
- [12 — Administration UI](12_ADMINISTRATION_UI.md)

### Delivery

- [13 — Shared Components and Frontend State](13_SHARED_COMPONENTS_AND_FRONTEND_STATE.md)
- [14 — Responsive Layout and Mobile Behavior](14_RESPONSIVE_LAYOUT_AND_MOBILE_BEHAVIOR.md)
- [15 — Frontend Testing and Acceptance](15_FRONTEND_TESTING_AND_ACCEPTANCE.md)

## Implementation order

1. Inventory current routes and components.
2. Freeze the navigation and role-resolution model.
3. Build login, signup, onboarding, and activation preview.
4. Build the Workbench shell and role-aware sidebar.
5. Register existing role/department projections against the entity and RBAC contracts.
6. Add local interactions for Inbox, Tasks, Queue, Approvals, Communications, Documents, and account work.
7. Add contextual Twin signals and governed proposal states.
8. Build Integration Manager, Configuration Manager, Activation Hub, Network Graphs, Governance, and Continuity.
9. Add explicitly authorized Customer Zero operator views for internal MCP, models, agents, observability, and deployments without exposing them as ordinary customer modules.
10. Complete responsive behavior and focused frontend verification.
