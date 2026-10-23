# connector: compatibility ownership

The authenticated browser frontend is `apps/web`. This app's browser pages are temporary redirects using the shared `workbench-config` route contract. Set `IW_APP_URL` from the web URL in `config/platform-bindings.yaml`; protocols and APIs remain with their existing service owners.

The feature migration and unavailable integrations are recorded in `docs/evidence/2026-10-23/product-ia-migration.md`. Historical UI sources are retained under the destination route's `_reference` folder. Remaining local components are inactive compatibility references, not additional product entrypoints.

---

# SpineWorkspace Connector (`apps/connector`)

**Package:** `@spineworkspace/one-access-connector`
**Host Binding:** `connector.spineworkspace.com`

## Definite Use

The connector marketplace and the connection lifecycle. The tray a person uses to add a tool.

### Core Responsibilities
- Add-a-tool user tray and connection onboarding flows.
- Connection lifecycle management (connect, authorize, test, refresh, disconnect).
- Provider connection health and sync status displays.
- Connected ecosystem catalog presentation for end-user tool installation.
