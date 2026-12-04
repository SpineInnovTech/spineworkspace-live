# Infrastructure → Console binding map

**Status:** Phase 3 artefact, **corrected** (Platform plan v2.2). Measured 2026-12-03, read-only.
**Correction:** the first version of this document concluded "57 guarded, 0 missing" from unauthenticated probes. That
conclusion was wrong and is retracted — see §2.

## 1. Method, and why the first method failed

The Console calls **60** distinct `/api/v1/*` paths. Probing them unauthenticated returned `401` for 57 and `200` for 3,
which looked like "everything exists and fails closed".

A negative control disproved it:

| Probe                                | Result                            |
| ------------------------------------ | --------------------------------- |
| `/api/v1/definitely-not-a-route-xyz` | **401** — same "Missing JWT" body |
| `/api/v2/nonsense`                   | **401**                           |
| `/not-api/at-all`                    | 404                               |

The Gateway's auth middleware runs **before routing**, so under `/api/*` a `401` says nothing about whether a route
exists. **`401` is a wall, not a door.** Any existence claim must come from the route table, not from a status code.

Authoritative source: `GET /api/v1/platform/openapi.json` (public, 200) — **122 paths**.

## 1a. Second correction — most "absent" paths are the Console's own BFF

`apps/platform/app/api/v1/**/route.ts` contains **36 app-local API routes**. The Console does not call the Gateway
directly for most surfaces: it calls its own `/api/v1/*` handler, which then calls the Gateway. Comparing those BFF paths
against the Gateway spec is therefore measuring the wrong thing — a path absent from the spec can be an app-local handler
that proxies to a _different_ upstream path.

Counts line up almost exactly (36 BFF routes, 36 "absent" paths), which is why this matters: the "36 missing contracts"
figure is not established. What is established is:

- 24 of the 60 paths are genuinely Gateway routes (they appear in the spec).
- Up to 36 are BFF paths whose upstream is unknown until each `route.ts` is read.

**Consequence for Phase 4:** the blocker is not "36 Gateway routes are unimplemented" — that claim is withdrawn. The
correct statement is that each BFF route must be read to determine whether its upstream exists. That is file-level work,
not a build task, and it is the honest next step.

## 2. Real coverage

| Measure                          | Count  |
| -------------------------------- | ------ |
| Console-called paths             | **60** |
| Present in the Gateway spec      | **24** |
| **Absent from the Gateway spec** | **36** |

### Present (24)

| Path                                       | In spec |
| ------------------------------------------ | ------- |
| `/api/v1/access/grants`                    | present |
| `/api/v1/auth/me`                          | present |
| `/api/v1/configuration-lifecycle/versions` | present |
| `/api/v1/connectors/catalog`               | present |
| `/api/v1/context-graph`                    | present |
| `/api/v1/continuity`                       | present |
| `/api/v1/continuity-console`               | present |
| `/api/v1/developers`                       | present |
| `/api/v1/entry`                            | present |
| `/api/v1/governance-console/policies`      | present |
| `/api/v1/integrations`                     | present |
| `/api/v1/integrations/mcp/servers`         | present |
| `/api/v1/integrations/sync-status`         | present |
| `/api/v1/intelligence-console`             | present |
| `/api/v1/keys`                             | present |
| `/api/v1/knowledge/search`                 | present |
| `/api/v1/mcp-inventory`                    | present |
| `/api/v1/pipeline-console`                 | present |
| `/api/v1/pipeline-console/workflow`        | present |
| `/api/v1/platform/endpoints`               | present |
| `/api/v1/platform/openapi.json`            | present |
| `/api/v1/workbench/actor`                  | present |
| `/api/v1/workbench/connected-ecosystem`    | present |
| `/api/v1/workspace/discovery`              | present |

### Absent (36) — the Console calls a route the Gateway does not serve

| Path                                                          | In spec    |
| ------------------------------------------------------------- | ---------- |
| `/api/v1/access-grants`                                       | **absent** |
| `/api/v1/activation/runs`                                     | **absent** |
| `/api/v1/activation/runs/run-a/resume`                        | **absent** |
| `/api/v1/auth/session`                                        | **absent** |
| `/api/v1/billing/subscriptions`                               | **absent** |
| `/api/v1/capabilities/status`                                 | **absent** |
| `/api/v1/cognitive/govern`                                    | **absent** |
| `/api/v1/cognitive/memories`                                  | **absent** |
| `/api/v1/connectors`                                          | **absent** |
| `/api/v1/connectors/mcp-pool`                                 | **absent** |
| `/api/v1/console`                                             | **absent** |
| `/api/v1/domain-roles`                                        | **absent** |
| `/api/v1/example`                                             | **absent** |
| `/api/v1/example/item`                                        | **absent** |
| `/api/v1/govern/approvals`                                    | **absent** |
| `/api/v1/home`                                                | **absent** |
| `/api/v1/integration-manager/composio`                        | **absent** |
| `/api/v1/integration-manager/composio/github/revoke`          | **absent** |
| `/api/v1/integration-manager/composio/perplexityai/authorize` | **absent** |
| `/api/v1/integration-manager/connection-registry`             | **absent** |
| `/api/v1/integration-manager/hubspot-adoption`                | **absent** |
| `/api/v1/integration-manager/hubspot-authorization`           | **absent** |
| `/api/v1/integration-manager/hubspot-company-grants`          | **absent** |
| `/api/v1/integration-manager/nango-session`                   | **absent** |
| `/api/v1/integration-manager/organization-installations`      | **absent** |
| `/api/v1/integration-manager/providers`                       | **absent** |
| `/api/v1/knowledge/documents`                                 | **absent** |
| `/api/v1/marketplace/connections`                             | **absent** |
| `/api/v1/marketplace/listings`                                | **absent** |
| `/api/v1/onboarding/schema`                                   | **absent** |
| `/api/v1/operations/services`                                 | **absent** |
| `/api/v1/pipeline`                                            | **absent** |
| `/api/v1/plugins`                                             | **absent** |
| `/api/v1/projections/enterprise`                              | **absent** |
| `/api/v1/projections/spineworkspace`                          | **absent** |
| `/api/v1/tenants/v1`                                          | **absent** |

## 3. Consequences, stated plainly

1. **Phase 3's original claim is withdrawn.** There was no "0 missing"; there are 36.
2. **Phase 1's two wired screens target absent routes.** `readMarketplace` calls `/api/v1/marketplace/listings` and
   `readPlugins` calls `/api/v1/plugins`; neither appears in the spec. With no session the screen shows the `denied`
   state, which will read as an authentication problem when the route is simply not there.
3. **Service Management is affected too.** `/api/v1/operations/services` — the endpoint the service registry was built
   on — is absent from the spec.
4. **Phase 4 is undetermined, not impossible.** The `ContractState` shells may be correct (no route anywhere) or may be
   premature (a BFF route upstreams to a real Gateway path). Reading the 36 `route.ts` files settles it; §1a explains why
   the earlier "36 missing" claim is withdrawn.
5. Two paths are visibly placeholders (`/api/v1/example`, `/api/v1/example/item`) and one is a sample with a literal
   argument (`/api/v1/activation/runs/run-a/resume`).

## 4. What would change this

Either the Gateway implements these 36 routes, or the Console stops calling them. The OpenAPI document is the only
artefact that can settle a route's existence without a session; probing is not evidence.
