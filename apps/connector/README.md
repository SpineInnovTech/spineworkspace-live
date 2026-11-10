# SpineWorkspace Connector (`apps/connector`)

**Package:** `@spineworkspace/one-access-connector`
**Status:** Legacy development surface; not the production owner of `connector.spineworkspace.com`.

The shared Web entry and Platform Console own production connection management.
This app has no production session verifier and refuses caller-supplied identity
headers. Local fixture exercises require `NODE_ENV=development` and explicit
`CONNECTOR_DEV_TENANT_ID` / `CONNECTOR_DEV_ACTOR_ID` values, plus
`CONNECTOR_DEV_WORKSPACE_ID` for workspace operations.

## Definite Use

The connector marketplace and the connection lifecycle. The tray a person uses to add a tool.

### Core Responsibilities
- Add-a-tool user tray and connection onboarding flows.
- Connection lifecycle management (connect, authorize, test, refresh, disconnect).
- Provider connection health and sync status displays.
- Connected ecosystem catalog presentation for end-user tool installation.
