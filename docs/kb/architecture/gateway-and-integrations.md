# Gateway, connectors, and integrations

[Back to index](../README.md)

## The Gateway is the only backend entry point

The Spine Gateway is an external service (in the canonical repo, `.migration-backup/services/gateway`). It handles authentication checks, tenant resolution, routing, and policy. Every app in this workspace reaches business data only through it.

## How the API Server calls the Gateway

`artifacts/api-server/src/lib/gateway.ts`:

- Resolves the base URL from `IW_GATEWAY_URL`, then `GATEWAY_URL`, `NEXT_PUBLIC_GATEWAY_URL`, `NEXT_PUBLIC_IW_API_URL`.
- Sends a correlation ID header on every call and echoes it in the response.
- Forwards the caller's `x-gateway-authorization` header when present.
- Classifies results into operational states: `ok`, `zero` (bound but empty), `unbound` (no workspace grant), `denied` (403), `unavailable` (not configured, unreachable, or error).

Gateway paths used by the mobile endpoints:

| Gateway path | Used for |
| --- | --- |
| `/health` | Reachability and latency |
| `/api/v1/integration-manager/connection-registry` | Connections |
| `/api/v1/spine/work` | Governed work items |
| `/api/v1/govern/approvals` and `/{planId}` | Pending approvals and review |
| `/api/v1/govern/approvals/{planId}/{approve\|reject}` | Approval decisions |

The API Server copies only known fields from Gateway payloads and caps list sizes. It never invents data; empty or unreachable responses surface as `zero` or `unavailable`.

## Connections

A connection has a `source` (`organization_installation`, `managed_intent`, `tenant_connection`, `mcp_server`), an ownership mode (platform-managed or host-managed), a broker (`composio`, `vercel_connect`, `nango`, `host`, `legacy`), a status (`pending`, `active`, `degraded`, `disabled`, `revoked`), and a verification level (`readback`, `runtime`, `none`).

In the Next.js apps, connections and connectors appear in the Platform (`connections`, `connectors`, `capabilities/*`) and in the Workbench (`/workspace/ecosystem`, `/api/connections`, `/api/integrations`).

## Rules

- Connection state lives in the Integration Manager. Do not copy it into Replit or simulate a disconnect with local UI state.
- Platform and Workbench must show the same authoritative connection state (the planned "My Connections" proof).
- A 200 response or a stored credential is not proof that a view is wired.

## Replit integrations

The GitHub integration is installed in this workspace for repository sync. Neon and Figma are configured as MCP servers for reference work. None of them replace the Gateway.
