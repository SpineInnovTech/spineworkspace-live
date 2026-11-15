# SpineWorkspace Platform Control (`apps/platform`)

See [frontend integration](docs/FRONTEND-INTEGRATION.md) for the shared Gateway,
Nango, configuration, and host handoff contract.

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

## Application boundary

This is the customer Spine Intelligence Platform. Internal fleet and cross-tenant operations belong to `apps/platform-console`, which resolves operator authority independently. Server-only `PLATFORM_CONSOLE_URL` enables the owner-visible handoff to its `/overview`; missing or invalid configuration hides it. No credentials or customer scope are forwarded. Existing `/control` routes remain guarded compatibility surfaces with operator-only navigation. Shared presentation imports use `@spineworkspace/design-system/primitives`.
