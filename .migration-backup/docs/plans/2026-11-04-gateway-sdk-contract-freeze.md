# Gateway `/api/v1/*` + SDK contract freeze (v1)

Date: 2026-11-04. Status: **frozen surface defined; punch-list open.**

This is the contract freeze for the headless-platform architecture. Independent
workbenches (Lovable or otherwise) consume `@spineworkspace/sdk`, which talks only to the
Gateway. That Gateway + SDK boundary is what gets frozen. `apps/web/app/api`'s 110 route
handlers are **not** frozen — they are departing legacy (see
[`2026-11-04-platform-publish-readiness-scope.md`](2026-11-04-platform-publish-readiness-scope.md)).

## The three layers, and which one is the contract

| Layer | Count | Frozen? |
|---|---|---|
| Gateway routes actually served (`services/gateway/src/index.ts`) | **162** distinct `/api/v1/*` paths | No — internal surface, not a contract |
| Public catalog (`services/gateway/src/platform-catalog.ts` → `PLATFORM_ENDPOINTS`) | **22** endpoints | **Yes** — this is the advertised, stable contract |
| `@spineworkspace/sdk` 1.1.0 public methods | **23** across 10 namespaces | **Yes** — this is what workbenches call |

The frozen contract is the **catalog (22) ∪ SDK (23)**. Everything else in the 162 is
internal and may change without notice.

## Layer 1 — Public catalog endpoints → SDK coverage

Source of truth: `PLATFORM_ENDPOINTS` in `services/gateway/src/platform-catalog.ts`.

| # | Catalog endpoint | Methods | Auth | Governance | SDK method |
|---|---|---|---|---|---|
| 1 | `/api/v1/platform` | GET | none | read_only | `platform.catalogue()` |
| 2 | `/api/v1/platform/packages` | GET | none | read_only | `platform.packages()` |
| 3 | `/api/v1/platform/services` | GET | none | read_only | `platform.services()` |
| 4 | `/api/v1/platform/endpoints` | GET | none | read_only | `platform.endpoints()` |
| 5 | `/api/v1/platform/openapi.json` | GET | none | read_only | `platform.openApi()` |
| 6 | `/health` | GET | none | read_only | — (ops only) |
| 7 | `/health/ready` | GET | none | read_only | — (ops only) |
| 8 | `/api/v1/connectors/catalog` | GET | none | read_only | `connectors.catalog()` |
| 9 | `/api/v1/workspace/projection/{department}` | GET | bearer | gateway_enforced | **none — gap** |
| 10 | `/api/v1/workspace/entities` | GET | bearer | gateway_enforced | **none — gap** |
| 11 | `/api/v1/workspace/connectors` | GET | bearer | gateway_enforced | **none — gap** |
| 12 | `/api/v1/workspace/register-connector` | POST | bearer | gateway_enforced | **none — gap** |
| 13 | `/api/v1/integrations/{provider}` | GET/POST/DELETE | bearer | gateway_enforced | **none — gap** |
| 14 | `/api/v1/workbench/capabilities/resolve` | POST | bearer | gateway_enforced | `capability.resolve()` |
| 15 | `/api/v1/workbench/capabilities/{capabilityId}/invoke` | POST | bearer | approval_required | `capability.prepare()` |
| 16 | `/api/v1/workbench/capability-plans/{planId}/approve` | POST | bearer | approval_required | `capability.approve()` |
| 17 | `/api/v1/workbench/connected-ecosystem` | GET | bearer | gateway_enforced | `workbench.connectedEcosystem()` |
| 18 | `/api/v1/cognitive/twin` (+ `/ask`, `/assign`, `/signals` sub-actions) | POST | bearer | gateway_enforced | `twin.ask()` · `twin.plan()` · `twin.signals()` — see P-1 |
| 19 | `/api/v1/knowledge/search` | GET | bearer | gateway_enforced | **none — gap** |
| 20 | `/api/v1/spine-network/{operation}` | GET/POST | bearer | gateway_enforced | **none — gap** |
| 21 | `/v1/mcp/{operation}` (OAuth, external assistants) | GET/POST | oauth | gateway_enforced | — (not the workbench surface; see P-2) |
| 22 | `/webhooks/{provider}` | POST | signature | gateway_enforced | — (inbound only) |

## Layer 2 — SDK methods → the route each one actually calls

Source of truth: `packages/sdk/src/platform-client.ts` and `packages/sdk/src/governed/*`.

| SDK method | Route called | In catalog? |
|---|---|---|
| `session.me()` | GET `/api/v1/auth/me` | **No** |
| `session.actor()` | GET `/api/v1/workbench/actor` | **No** |
| `work.list()` | GET `/api/v1/work` | **No** |
| `work.create()` | POST `/api/v1/work` | **No** |
| `twin.ask()` | POST `/api/v1/cognitive/twin/ask` | **No** (catalog has `/api/v1/cognitive/twin`) |
| `twin.plan()` | POST `/api/v1/cognitive/twin/assign` | **No** |
| `twin.signals()` | POST `/api/v1/cognitive/twin/signals` | **No** |
| `twin.propose()` | POST `/api/v1/twin/propose` | **No** |
| `twin.handoff()` | POST `/api/v1/twin/handoff` | **No** |
| `execution.prepare()` | POST `/api/v1/handoff/prepare` | **No** |
| `execution.approve()` | POST `/api/v1/handoff/{packageId}/approve` | **No** |
| `execution.reject()` | POST `/api/v1/handoff/{packageId}/approve` | **No** |
| `execution.state()` | GET `/api/v1/handoff/{packageId}/state` | **No** |
| `connectors.catalog()` | GET `/api/v1/connectors/catalog` | **Yes** |
| `connectors.list()` | GET `/api/v1/connectors/list` | **No** |
| `connectors.syncStatus()` | GET `/api/v1/connectors/sync-status` · `/api/v1/connectors/{provider}/sync-status` | **No** |
| `mcp.pool()` | GET `/api/v1/workbench/mcp-pool` | **No** |
| `continuity.status()` | GET `/api/v1/continuity` | **No** |
| `capability.resolve()` | POST `/api/v1/workbench/capabilities/resolve` | **Yes** |
| `capability.prepare()` | POST `/api/v1/workbench/capabilities/{id}/invoke` | **Yes** |
| `capability.approve()` | POST `/api/v1/workbench/capability-plans/{id}/approve` | **Yes** |
| `workbench.connectedEcosystem()` | GET `/api/v1/workbench/connected-ecosystem` | **Yes** |
| `platform.*` (5 methods) | GET `/api/v1/platform*` | **Yes** |

**Headline finding: only 9 of the 23 SDK methods call a route the public catalog
advertises.** A workbench built strictly from the catalog cannot discover the session,
Work, Twin, execution, continuity, or MCP routes it needs. The catalog under-describes
the SDK.

## Freeze punch-list

| ID | Item | Why it blocks a clean freeze |
|---|---|---|
| **P-1** | Catalog lists only `POST /api/v1/cognitive/twin`; SDK calls `/api/v1/cognitive/twin/ask`, `/assign`, `/signals`. | **Verified, not a break.** `index.ts:931-939` prefix-matches `/api/v1/cognitive/twin/*` → `/v1/twin/:userId/*`, so the sub-actions resolve. The catalog under-describes them; list the sub-actions so the contract is discoverable. |
| **P-2** | Catalog advertises OAuth `/v1/mcp/{operation}`; SDK's `mcp.pool()` calls bearer `/api/v1/workbench/mcp-pool`. | **Verified, two legitimate surfaces.** `/v1/mcp/*` is the OAuth resource server for external assistants; `/api/v1/workbench/mcp-pool` (`index.ts:3564`) is the bearer workbench view. Catalog should list both, labelled by audience. |
| **P-3** | 14 SDK-called routes are absent from the catalog. | Add them to `PLATFORM_ENDPOINTS`, or the catalog is not the contract. |
| **P-4** | 6 catalog endpoints have no SDK method (`workspace/projection`, `workspace/entities`, `workspace/connectors`, `workspace/register-connector`, `integrations/{provider}`, `knowledge/search`, `spine-network/{operation}`). | A workbench cannot reach them through the SDK. Either add SDK methods or drop them from the advertised contract. |
| **P-5** | The plan's proposed namespaces `client.accounts.*`, `client.memory.*`, `client.governance.*` **do not exist**. `accounts.ts`, `memory.ts`, `proposals.ts`, `capability.ts` are type-only interfaces re-exported from `types.ts`; they are not composed into the `SpineWorkspace` runtime client. | The real namespaces are `session`, `work`, `twin`, `execution`, `connectors`, `mcp`, `continuity`, `capability`, `workbench`, `platform`. Any workbench spec written against `client.accounts.*` will not compile. |

## What is explicitly NOT frozen

- `apps/web/app/api`'s 110 handlers — departing legacy, inventoried only as a migration
  checklist.
- The remaining ~140 internal gateway routes (billing, support, knowledge ingestion,
  marketplace, onboarding, hermes, agents, pipeline, tenants, analytics, …) — internal
  surface, free to change.
- `services/one-access` internals — the auth consolidation target, not a client contract.

## References

- `services/gateway/src/platform-catalog.ts` — `PLATFORM_ENDPOINTS`, the 22-endpoint catalog.
- `packages/sdk/src/platform-client.ts` — the `SpineWorkspace` client composition.
- `packages/sdk/src/governed/{session,work,twin,execution,ecosystem}.ts` — governed modules.
- [`2026-11-04-platform-publish-readiness-scope.md`](2026-11-04-platform-publish-readiness-scope.md) — why the freeze retargeted here.
