# Platform readiness audit (repository-backed)

Date: 2026-11-12 · Candidate: `dev` @ `00074375` + PR #802 · Trace: SPINE-VERIFY, SPINE-OPS
Scope: the **Spine Intelligence Platform** track. The Workbench and Integrations tracks are scored
separately; the product is production-ready only when all three pass their gates.

## How to read this

Evidence levels, lowest to highest. A capability is **ready** only at **V**.
A user interface or an applied migration is never readiness by itself.

| Level | Meaning |
| --- | --- |
| **S** | Source exists and a contract is declared |
| **L** | Proven locally: tests pass against real local owners (SQLite, PostgreSQL, the real router) |
| **D** | Deployed: the reviewed source runs in production with its schema and bindings verified by readback |
| **V** | Verified live: the acceptance journey passed in production with attributable evidence |

Production facts come from the [11 Nov readback](../evidence/2026-11-11/production-readiness-readback.md) and the
[12 Nov integration readback](../evidence/2026-11-12/integration-chain-readiness.md). Where this audit did not verify
something, it says so.

## Summary

| Gate | Status | What blocks it |
| --- | --- | --- |
| P0 Foundation and security | Not met. Highest level is **L** | Schema gaps in Tenants, Gateway, Govern, Pipeline, Intelligence and PostgreSQL; assertion pair not bound; Govern/Pipeline service bindings missing; release authority |
| P1 Core platform services | Not met (**L**) | Gateway and Pipeline candidates unpublished; Ingress pinned with known gaps; no live ingestion |
| P2 Intelligence and governance | Not met (**L**) | No live Twin proposal → approval → execution → readback |
| P3 Platform Console | Not met (**S/L**) | 22 of 59 navigation destinations render placeholder panels (10 Nov) |
| P4 Independent consumption | Not met (**L**) | No external MCP host or customer-frontend acceptance |
| P5 Production operations | Not met (**S**) | No rollback drill, alerting or retention evidence |

**PL tests at V: 0 of 14.** At L: 13 of 14. At S only: 1 (PL-14).

## Acceptance tests

| Test | Owners | Surfaces | Storage | Representative tests | Production state | Level | Blocker |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **PL-01** Tenant isolation | Gateway, Tenants, Pipeline, Govern | All tenant-scoped routes | D1 `spine-cache`, Neon `br-empty-dream` | 48 test files assert cross-tenant denial (Gateway 28, Tenants 10, Pipeline 9, Govern 1), e.g. `services/gateway/src/organization-installations.test.ts` | Candidate unpublished | L | Publish the candidate; run second-tenant negatives live |
| **PL-02** Identity propagation | Gateway (`/api/v1/workbench/actor`), Tenants, context assertions | Neon Auth session → Gateway → services | Tenants D1, Neon Auth | `services/gateway/src/gateway.test.ts`, `domain-roles.integration.test.ts`, `access-grants.test.ts`, `oauth.test.ts` | Gateway lacks `TENANTS_GATEWAY_ASSERTION_SECRET`; Tenants lacks it and `NEON_AUTH_URL` | L | Bind the assertion pair (created vault-only 12 Nov) and publish |
| **PL-03** Service security | Gateway, Connector, Pipeline, Govern; Vercel `connect` (OIDC) | Service bindings, `x-service-secret`, Vercel OIDC | — | `services/gateway/src/vercel-oidc.test.ts`, `workbench-governed-dispatch.integration.test.ts`, `personal-hubspot-company.integration.test.ts` | Mixed: shared secrets on some paths; OIDC surface unpublished | L | Inventory every service-to-service hop; publish; live negative probes |
| **PL-04** Context ingestion | Vercel `connect`, Gateway intake, Pipeline (8 stages), canonical writer (PG 113) | `/internal/connect/*`, `pipeline-process` | D1 041, Pipeline 0017, PG 110–113 | `services/gateway/src/organization-installations.e2e.test.ts`, `services/pipeline/src/normalizer/organization-installation-intake.test.ts`, `canonical-intake-event.postgres.test.ts` | No live provider data since 11 Oct | L | Integrations release order (evidence §7) |
| **PL-05** Canonical resolution to Account ID | Pipeline normalizer, identity resolution, canonical writer | `/v1/identity/*`, sectorize | Neon `public.spine_entities` | `services/pipeline/src/normalizer/conformance.test.ts`, `spine/spine-v2.test.ts`, `goals/goal-binding-postgres.test.ts` | Not verified in this audit | L | A CRM source (HubSpot company lane) live; GitHub is not an Account source |
| **PL-06** Role authorization | Gateway role checks, Tenants domain roles, `packages/rbac` | Admin-only routes, approvals | Tenants D1 | `domain-roles.integration.test.ts`, `access-grants.test.ts`, `workspace-approval-workflow.test.ts`, `organization-installations.test.ts` | Candidate unpublished | L | Publish; live member versus admin negatives |
| **PL-07** Twin evidence | Twin orchestrator, Intelligence | Twin APIs, MCP | Spine projections | `services/twin-orchestrator/src/universal-9-step-loop.test.ts`, `services/intelligence/src/runtime/evidence/evidence.test.ts`, `intelligence/src/govern/proposal.test.ts` | Intelligence 0005 schema absent | L | Schema; live data to cite (depends on PL-04) |
| **PL-08** Governed execution | Govern, Hermes, Connector capability dispatch | Approval queue, `/internal/capability/dispatch` | Govern D1 001–003 | `services/govern/src/execution-preflight.test.ts`, `approval-queue.test.ts`, `services/govern/test/execution-refusals.test.ts` | Govern lacks `PIPELINE`/`SPINE` bindings; Govern 001–003 absent | L | Bindings, schema, then a live approve → execute → readback |
| **PL-09** Revocation | Tenants (legacy revocations 0018), Gateway intents/installations, Connector | Disable/revoke routes | D1 | `access-grants.test.ts`, `domain-roles.integration.test.ts`, `organization-installations.test.ts` | Not verified live | L | Provider-side revocation differs per broker (GitHub: uninstall the app) |
| **PL-10** Headless access | Gateway API keys, platform discovery, MCP connector, `packages/sdk` | `/api/v1/key-access/*`, MCP | Tenants/Gateway D1 | `api-keys.integration.test.ts`, `mcp-registration.test.ts`, `mcp-inventory.test.ts` | Not verified live | L | External MCP host and customer-frontend acceptance |
| **PL-11** Resilience | Pipeline admission/replay, Gateway leases, Govern/Hermes retries | Queues, leases | D1 0017/0018, PG 113 | 62 files cover replay, idempotency or retry, e.g. `hydration-replay.test.ts`, `organization-installation-intake.test.ts` | Not verified live | L | Live duplicate and outage drills |
| **PL-12** Administration | Platform Console (`apps/platform`) | Console BFF → Gateway | — | Platform suite (358 + 42 checks on 10 Nov), browser workflows | 22 placeholder panels; organization installations have no panel yet | S/L | Wire owner-backed panels; operator diagnostics |
| **PL-13** Auditability | Gateway (`updated_by`, bindings), Govern ledger, Pipeline console runs | Console ledgers | D1 | `services/govern/test/console-ledger.test.ts`, `workbench-proof-echo-governed.integration.test.ts`, `pipeline-console.test.ts` | Not verified live | L | One attributable audit view across decisions and actions |
| **PL-14** Recovery | Release tooling (rollback, version receipts), containment procedure | CircleCI protected workflows | — | `scripts/release/*.test.mjs` (rollback receipts, schema readback) | Version IDs captured 11 Nov; **no drill performed** | S | Rollback drill on a real release; Work-writer containment rehearsal |

## Capability areas

| Area | Highest level | Main gaps |
| --- | --- | --- |
| A Foundation (services, auth, config, schema parity) | L | Schema parity (owner-schema `verify` fails closed today); assertion pair binding; Govern/Pipeline bindings; Configuration Fabric consumer coverage not re-verified here |
| B Spine Fabric (canonical context, provenance, separated memory) | L | No live ingestion; Account anchoring proven only in source; Flow C quarantine proven locally |
| C One Access and capability governance | L | Release authority still "All members"; agent and service identities not yet separated in CircleCI |
| D Platform services (Gateway, Ingress, Pipeline, Govern, Hermes, MCP) | L | Ingress pinned (abandoned-claim recovery, recurring Nango delivery identity); OpenAPI publication parity |
| E Twin intelligence | L | Depends on B and D live; Twin Home as a customer destination not verified |
| F Platform Console | S/L | 22 placeholder panels; no deployment/release visibility panel verified |
| G Observability and operations | S | Alerts, retention, dashboards, per-tenant usage, DR test |

## Critical path

1. **Release authority:** human-only approvers; read/write context split.
2. **Schema prerequisites:** `PRODUCTION_SCHEMA_DATABASE_URL`, then the approved `schema-prerequisites` run.
3. **Bindings:** assertion pair to Gateway/Tenants; Govern `PIPELINE`/`SPINE`; Pipeline `TENANTS`.
4. **Protected publish** in dependency order, with receipts.
5. **First live data:** GitHub organization installation (Integrations IN-07). This unblocks PL-04 and supplies real evidence for PL-07 and PL-13.
6. **Live negatives and drills:** PL-01, 03, 06, 09 and 11; then a rollback drill (PL-14).
7. **Independent consumption** (PL-10) and **Console completeness** (PL-12).

## Keeping this current

Update a row only with a new evidence link. Raise a level only when the evidence for that level
exists: a passing test raises S to L; a binding and schema readback raises L to D; a live,
attributable journey raises D to V.
