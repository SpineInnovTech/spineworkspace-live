# Request Path & Service Wiring

**Status:** Evidence-labelled repository wiring map  
**Reviewed:** 2026-08-21  
**Scope:** Authenticated Workbench request path, Gateway dispatch, async boundary, deployment seams, and known drift  
**Companion:** [Frontend ↔ Backend Mapping](FRONTEND_BACKEND_MAPPING.md)

## 1. Purpose

This is the physical wiring companion to the frontend/backend contract. It answers: **which trusted component receives a user request, where it is dispatched, and what evidence is required before claiming that a user-visible action completed.**

It is based on the current working tree and a supplied source-derived wiring inventory. File/configuration evidence proves intended local wiring only; it does not prove Cloudflare account state, a deployed binding, a provider action, or production data isolation.

## 2. Verified synchronous request boundary

```text
Browser
  → same-origin Next.js route handler (BFF)
  → apps/web/lib/gateway/proxy.ts
  → configured Gateway origin
  → Gateway verifies identity and resolves authoritative context
  → ordered route dispatch
  → bound internal Worker or in-Gateway handler
```

### Boundary rules

| Rule                                                          | Local source evidence                                                                                                                                                        | Status                                                            |
| ------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| Browser uses same-origin BFF routes for operational requests. | Workbench API route handlers call `gatewayFetch()` from `apps/web/lib/gateway/proxy.ts`.                                                                                     | **Source verified**                                               |
| Gateway URL is constrained.                                   | `resolveGatewayOrigin()` rejects credentials, non-root paths, and non-HTTPS origins except explicitly allowed loopback HTTP.                                                 | **Source verified**                                               |
| Gateway is the trusted dispatch boundary.                     | `services/gateway/src/index.ts` exposes a single ordered `ROUTES` table and service bindings.                                                                                | **Source verified**                                               |
| Tenant authority is Gateway-derived.                          | The Gateway source contains route/identity handling; `gatewayFetch()` currently forwards the Clerk token when available but does **not** itself add an `x-tenant-id` header. | **Target contract / correct the oversimplified client narrative** |
| Provider credentials stay outside browser code.               | This is a required boundary; a source scan alone is not credential-exposure proof.                                                                                           | **Target contract**                                               |

### Important implementation note

`apps/web/lib/gateway/proxy.ts` has a browser-safe intent, but its `getTenantId()` result is not used by `gatewayFetch()`. Do not document the current BFF as client-side tenant-header injection. The authoritative tenant must be obtained from the verified token/session inside the Gateway.

## 3. Gateway route table

`services/gateway/src/index.ts` uses an ordered prefix table. **First matching prefix wins; order is part of the API contract.** The bare `/api` fallback remains last.

| Prefix family                                                          | Dispatch target                                       | Product responsibility                            | Evidence status                                     |
| ---------------------------------------------------------------------- | ----------------------------------------------------- | ------------------------------------------------- | --------------------------------------------------- |
| `/api/v1/auth`, `/oauth`                                               | `INTERNAL_AUTH`                                       | Auth/OAuth handling in Gateway.                   | Source verified                                     |
| `/api/v1/projections`                                                  | `INTERNAL_PROJECTIONS`                                | Projection reads/updates within trusted boundary. | Source verified                                     |
| `/api/v1/capabilities/status`                                          | `INTERNAL_CAPABILITY_STATUS`                          | Capability availability.                          | Source verified                                     |
| `/api/v1/billing`, `/api/v1/tenants`, `/api/v1/support`                | Internal / bound service targets                      | Control-plane services.                           | Source verified; runtime binding unverified         |
| `/api/v1/workspace`, analytics, cognitive HITL/evidence/audit, streams | `BFF`                                                 | Workspace composition and human-in-the-loop edge. | Source verified                                     |
| `/api/v1/spine-network`                                                | `MCP_CONNECTOR`                                       | Semantic continuity/MCP facade.                   | Source verified                                     |
| `/api/v1/connectors`, `/api/v1/connector`, `/api/v1/loader`            | `CONNECTOR`                                           | Connector/provider boundary.                      | Source verified                                     |
| `/api/v1/pipeline`, entity-360, identity, cognitive spine              | `PIPELINE`                                            | Ingestion/canonical promotion flow.               | Source verified                                     |
| `/api/v1/spine`                                                        | `SPINE`                                               | Spine/Neon Workbench boundary.                    | Source verified; service-name alignment blocked     |
| `/api/v1/intelligence`, brainstorm, cognitive think/act/govern/signals | `INTELLIGENCE`                                        | Analysis, preparation, signals.                   | Source verified                                     |
| `/api/v1/knowledge`, cognitive memory/truth/projects/status            | `KNOWLEDGE`                                           | Permitted knowledge/memory handling.              | Source verified                                     |
| `/api/v1/cognitive/twin`, `/brain`, execution packages                 | `AGENT_RUNTIME`                                       | Durable-object agent/Twin boundary.               | Source verified                                     |
| `/api/v1/hermes/*`                                                     | `HERMES`                                              | Execution orchestration.                          | Source verified                                     |
| `/api/v1/mcp-pool`                                                     | `MCP_POOL`                                            | Tenant MCP pool.                                  | Source verified                                     |
| `/webhooks/*`                                                          | `WEBHOOK_INGRESS` (with specific internal exceptions) | Signed inbound provider events.                   | Source verified                                     |
| `/api`                                                                 | `HUB_CONTROLLER`                                      | Catch-all fallback.                               | Source verified; target service presence unverified |

### Route-order invariants

- `/api/v1/workspace` must precede generic connector matching.
- `/api/v1/spine-network` must precede the bare `/api` catch-all.
- Specific Hermes prefixes precede the generic `/api/v1/hermes` prefix.
- `/api` must remain last. Moving it earlier turns otherwise owned routes into Hub Controller traffic.

## 4. Workbench route and BFF inventory

The live App Router tree is `apps/web/app/`. It includes the Workbench route group for home, inbox, my work, queue, approvals, tasks, communications, and personal views, alongside projection lenses and API handlers.

The source tree also contains `apps/web/src/app/` with governance, marketplace, MCP-pool control-board, and marketplace API files. With both App Router roots present, these `src/app` files require an explicit Next.js resolution verification before they are described as reachable. Treat them as **unreachable or indeterminate pending runtime/build proof**, not as live endpoints.

### BFF families observed under `apps/web/app/api`

| Family                                  | User-facing role                       | Required backend owner                                        |
| --------------------------------------- | -------------------------------------- | ------------------------------------------------------------- |
| `platform/[...path]`                    | Generic Gateway proxy surface.         | Gateway; see security drift below.                            |
| `spine/entities`, `spine/timeline`      | Canonical/projection entity reads.     | Spine/pipeline projection boundary.                           |
| `twin`, `ai/chat`, `brainstorm/*`       | Contextual intelligence and proposals. | Agent runtime/intelligence/knowledge with governed promotion. |
| `connectors/*`, integrations, data sync | Connector onboarding and sync.         | Connection binding/connector service.                         |
| `webhooks/*`                            | Inbound event receiver.                | Webhook ingress and signature/policy handling.                |
| `mcp*`                                  | Public semantic MCP/proposal surface.  | Public MCP contract and Governance boundary.                  |
| `cron/*`, search, capture, docs, canvas | Supporting operational functions.      | Individual trusted service owners.                            |

## 5. Async backbone: required semantics

The supplied wiring inventory describes five ingress paths converging on `pipeline-process`, then a pipeline fan-out to signals, intelligence, knowledge, memory promotion, and accelerator processing. Treat that topology as **source-derived target wiring until queue bindings and consumer behavior are exercised in an environment**.

The frontend must not infer completion from enqueue or dispatch. Its status vocabulary must follow the durable sequence:

```text
accepted → queued → processing → prepared / denied → approval required
→ approved → executing → provider receipt → reconciliation → projection refreshed
```

Failures require correlation by command ID, idempotency key, event/trace ID, and—where applicable—dead-letter/retry state. A task retry without a receipt/reconciliation does not establish completed business state.

## 6. Deployment and state findings

| Finding                                                                                                                                                                                                                                                                          | Local evidence                                                                               | Impact                                                                                                                    | Required resolution                                                                                                                                |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| Gateway prod targets `integratewise-spine-prod`; current Spine source produces `integratewise-live-prod`; same-day inventory reportedly found both deployed. Git commit `41e1fee25` renamed the in-repo Spine family and materially rewrote its source without updating Gateway. | Source history plus supplied operator inventory.                                             | Target existence is no longer the main question; deployed-code lineage and canonical route ownership are unresolved.      | Compare deployed versions/content lineage and routes before any rename or rebind, then add a release-time `/api/v1/spine` trace.                   |
| Spine dev and test both use `integratewise-spine-staging`.                                                                                                                                                                                                                       | `services/spine/wrangler.toml`.                                                              | Dev writes can affect test reads.                                                                                         | Provision/isolate a test database and prove IDs differ.                                                                                            |
| Pages workflow deploys `apps/web/out`; config does not declare static export and the app has route handlers.                                                                                                                                                                     | `.github/workflows/deploy-cloudflare.yml`; `apps/web/next.config.mjs`; App Router inventory. | Published artifact may be absent/stale or incompatible with server BFF behavior.                                          | Decide SSR-compatible deployment or explicit static export boundary; test the produced artifact before release.                                    |
| Gateway service bindings may name Workers not built locally or only base-name deployment targets.                                                                                                                                                                                | Supplied source-derived inventory; deployment configuration needs account verification.      | Runtime route failures can emerge only after deployment.                                                                  | Audit every binding against environment-specific Worker deployment and account state.                                                              |
| Gateway dev service bindings are largely commented.                                                                                                                                                                                                                              | `services/gateway/wrangler.toml`.                                                            | Local gateway route testing beyond internal handlers may fail.                                                            | State the intended local strategy and provide a test binding/profile.                                                                              |
| Spine is absent from the guarded core release list, manual Worker workflow, changed-service detector, and single-Worker deployment wrapper; cleanup protection names only the base alias.                                                                                        | Release and cleanup scripts/workflows.                                                       | Neither production Spine alias has an owned, evidence-gated lifecycle, and destructive cleanup selection could be unsafe. | Add Spine release ownership, source-to-target validation, explicit cleanup protection, version capture, rollback, and an approved retirement gate. |

## 7. Security and architecture drift

| Severity                           | Drift                                                                                                                                                                                              | Why it matters                                                                                                                                                      | Corrective action                                                                                                                                 |
| ---------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| P0 before production authorization | `apps/web/app/api/platform/[...path]/route.ts` has fallback Gateway URL, tenant, and service token behavior.                                                                                       | An unauthenticated/default context must not become an authority boundary.                                                                                           | Replace with verified session-derived actor/tenant handling; remove permissive defaults; add negative tests.                                      |
| P1                                 | Browser-direct `GatewayClient` implementations exist in `apps/web/lib/gateway-client.ts` and `apps/web/lib/platform/gateway-client.ts`. Their active consumers were not found in the focused scan. | They contradict the BFF-only boundary and could be adopted accidentally.                                                                                            | Confirm no imports globally; remove or quarantine with an explicit deprecation test.                                                              |
| P1                                 | `apps/web/src/app` duplicates the live router root.                                                                                                                                                | Internal/control routes can appear present in source yet never serve.                                                                                               | Choose one App Router root, migrate consciously, add route-manifest test, then remove dead tree.                                                  |
| P1                                 | Canonical architecture file declared by `AGENTS.md` is missing.                                                                                                                                    | No document can safely supersede its authority.                                                                                                                     | Restore/locate source and reconcile mapping/ADRs.                                                                                                 |
| P1                                 | D1/Neon canonical-authority language conflicts across materials.                                                                                                                                   | Data ownership and reconciliation claims remain ambiguous.                                                                                                          | Approve an executable storage-authority ADR with schema/migration/runtime evidence.                                                               |
| P0 release blocker                 | Workers inventory was refreshed in a same-day operator session, but `gateway-prod` was absent and D1/Vectorize access remains unavailable.                                                         | The later query returned `10007`; the permission gap is resource-specific. This Codex runtime still returns `9109`, so it cannot independently refresh the account. | Retain the successful inventory, establish reproducible scoped read access, close D1/Vectorize and Signals gates, and deploy only after approval. |

## 8. Release evidence gate

No end-to-end user flow is “wired” until the release evidence includes:

- authenticated BFF request with a trace ID;
- Gateway route target confirmation for that exact environment;
- service binding and tenant isolation proof;
- command idempotency/policy/approval transition where a write is involved;
- provider receipt or explicit no-provider outcome;
- re-ingestion/reconciliation event; and
- refreshed projection read demonstrating the intended user-visible state.

## Related documents

- [Frontend ↔ Backend Mapping](FRONTEND_BACKEND_MAPPING.md)
- [Workbench Projection & Command Contract](../api/WORKBENCH_PROJECTION_AND_COMMAND_CONTRACT.md)
- [Frontend/Backend Evidence Register](../assessment/FRONTEND_BACKEND_EVIDENCE_REGISTER.md)
- [Production Ring Readiness Record](../assessment/PRODUCTION_RING_READINESS_RECORD.md)
