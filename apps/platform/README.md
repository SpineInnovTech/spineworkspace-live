# platform: compatibility ownership

The authenticated browser frontend is `apps/web`. This app's browser pages are temporary redirects using the shared `workbench-config` route contract. Set `IW_APP_URL` from the web URL in `config/platform-bindings.yaml`; protocols and APIs remain with their existing service owners.

The feature migration and unavailable integrations are recorded in `docs/evidence/2026-10-23/product-ia-migration.md`. Historical UI sources are retained under the destination route's `_reference` folder. Remaining local components are inactive compatibility references, not additional product entrypoints.

---

# SpineWorkspace Platform Control (`apps/platform`)

**Package:** `@spineworkspace/platform`
**Host Binding:** `platform.spineworkspace.com`

## Definite Use

The controls that seat operates. Tenants, connectors, marketplace, MCP network, capabilities, governance, approvals, and environment.

### Core Responsibilities
- Tenant and workspace configuration.
- Connector registry, marketplace, and integration management.
- MCP network management (MCP Hub, MCP Servers, MCP Pool, tool routing, client access).
- Capability Catalog and testing sandbox.
- Governance policies, approval gates, and compliance rules.
- Runtime environment settings, pipelines, automations, and observability.
