# Workbench Projection & Command Contract

**Status:** Implementation-facing companion to [Frontend ↔ Backend Mapping](../architecture/FRONTEND_BACKEND_MAPPING.md)  
**Evidence class:** Type and route contracts verified locally; live Gateway/provider operation not verified

## Contract ownership

The shared types live in `packages/projection-contracts/index.ts`. Every Workbench surface, platform surface, MCP fallback, and plugin host must consume these types rather than creating local variants.

| Contract | Required fields / behavior | Consumer obligation |
| --- | --- | --- |
| `WorkspaceDiscoveryProjection` | schema version, tenant/workspace/user, role/profile, navigation, capabilities, connectors, `freshUntil`, sequence, trace ID | Reject unknown major schema; do not render stale data as current; do not derive authority locally. |
| `ProjectionEvent` | tenant/workspace/projection/version/sequence/operation/payload/trace | Maintain monotonic sequence; rehydrate on gap or invalid sequence. |
| `WorkbenchCommand` | command/user/tenant/workspace/projection IDs, idempotency key, trace, timestamp, optional expected version | Never issue a canonical mutation without an idempotency key; use expected version for conflict-sensitive updates. |
| `ProjectionDeliveryResult` | applied, duplicate, unauthorized, stale-gap, invalid-sequence and rehydrate instruction | Treat unauthorized as a security result; trigger rehydrate on a stale gap/invalid sequence. |

## Workspace discovery

`GET /api/v1/workspace/discovery` is the first browser read. The current Platform adapter:

1. resolves the session server-side;
2. sends derived identity headers to the configured Gateway;
3. adapts the response to `WorkspaceDiscoveryProjection`; and
4. fails closed with `503 gateway_not_configured` instead of recomputing local navigation.

### Required response behavior

```json
{
  "schemaVersion": "1.0",
  "tenantId": "tenant-derived-server-side",
  "workspaceId": "workspace-derived-server-side",
  "userId": "verified-user",
  "role": "member",
  "profile": "operator",
  "navigation": [],
  "capabilities": [],
  "connectors": [],
  "freshUntil": "2026-08-21T00:00:00.000Z",
  "sequence": 0,
  "traceId": "trace-..."
}
```

The example is structural only. It is not an authorization fixture or a production response.

## Command lifecycle

```text
UI intent
  → command validation
  → capability resolution
  → governance policy decision
  → immutable prepared plan
  → explicit approval when required
  → Hermes/provider execution
  → receipt/outcome
  → re-ingestion/reconciliation
  → projection update or rehydrate
```

### Public semantic actions

The frozen public contract has exactly 19 tools in `packages/gateway-sdk/spine-tools.ts`. The Workbench mapping uses the following semantic groups:

| Group | Tools | UI meaning |
| --- | --- | --- |
| Context reads | `get_my_continuity`, `get_active_context`, `get_my_focus`, `get_context`, `get_changes`, `get_related`, `get_history`, `get_commitments`, `get_decisions` | Read a scoped continuity/entity projection. |
| Evidence reads | `get_permitted_memory`, `get_relevant_knowledge` | Retrieve only records the actor may read. |
| Twin | `ask_twin`, `assign_twin`, `get_prepared_work` | Ask or delegate; delegation returns reviewable work, not execution. |
| Governed action | `get_available_actions`, `prepare_action`, `get_action_plan`, `approve_action` | Discover, prepare, review and approve a plan. |
| Governed promotion | `store_in_spine` | Submit a candidate for Triage/governed promotion. |

`approve_action` and `store_in_spine` are marked as requiring approval. A UI must never represent `prepare_action` as execution, or a successful HTTP response as a provider receipt.

## Error and freshness handling

| Condition | UI requirement | Backend requirement |
| --- | --- | --- |
| `freshUntil` elapsed | Revalidate; mark stale if refresh fails. | Return new projection or clear error. |
| `stale-gap` / `invalid-sequence` | Stop applying incremental events and request a snapshot. | Issue an authoritative rehydrate response. |
| `unauthorized` | Remove/disable surface; do not retry with altered client authority. | Audit denied access and avoid disclosure. |
| Duplicate command | Display existing operation state using trace/command ID. | Enforce idempotency. |
| Upstream unavailable | Show degraded/retry state with trace ID. | Fail closed; do not invent navigation, entitlement, or provider state. |

## Security constraints

- The browser never receives connector/provider secrets.
- Tenant and actor scope are derived on the trusted server, not accepted from mutable client headers.
- Connection status is display data; it does not authorize provider execution.
- All memory reads must carry permitted visibility and policy filtering.
- Provider receipt plus reconciliation is required before “completed” status is written into a canonical projection.

## Current drift to resolve

The existing `apps/web/app/api/platform/[...path]/route.ts` uses development fallback values for Gateway URL, tenant, and service token. This is not a valid production authorization pattern. Replace it with verified session-derived server credentials/context, eliminate permissive defaults, and add tests before using this proxy for authenticated production operations.
