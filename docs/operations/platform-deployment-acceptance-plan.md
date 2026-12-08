# Platform deployment and external-customer acceptance plan

This plan turns the repository state into a deployed acceptance run. It is a checklist for an
operator with deployment authority. **Nothing in this repository session changed a production
resource, rotated a secret or provisioned a customer.**

## 1. What must already be true in source (this commit)

- Gateway routes: `/api/v1/runtime/status`, `/api/v1/agent-registry`, `/api/v1/data-quality`,
  `/api/v1/context-graph` (with `entity_ref`), `/api/v1/mcp-inventory`, `/api/v1/access/grants`,
  `/api/v1/integrations/sync-status`, `/api/v1/billing/*`, `/api/v1/tenants/v1/*`.
- Service-internal reads: Pipeline `internal/console/context-graph` and
  `internal/console/data-quality`; Intelligence `internal/agents/registry`.
- Console surfaces bound to those reads are enumerated in
  `docs/operations/platform-acceptance-matrix.json` (bound = owner contract wired in source).
- Every capability is `preview` until this plan's section 6 passes.

## 2. Service deployments

Deploy the service set in `config/deployments/deployable-catalog.json` and
`config/deployments/cloudflare-workers-builds.json`. The minimum set for the platform journeys:

| Area | Services |
| --- | --- |
| Edge and identity | `gateway`, `tenants`, `billing` |
| Applications | `apps/platform`, `apps/marketing`, workspace application (not modified here) |
| Context | `pipeline` (canonical database), `knowledge`, `continuity`, `intelligence` |
| Integration | `connector`, `mcp-connector`, `marketplace-installation`, `integration-management-mcp` |
| Execution | `hermes`, `iw-agent-runtime` |
| Evidence | `projections`, `signals` (as required by the acceptance path) |

Order matters: packages build; canonical/migrations apply; platform services; gateway bindings;
then applications.

## 3. Databases and migrations

- D1: tenants, billing and connector stores (workers own their migrations).
- PostgreSQL canonical: apply `sql-migrations/` to the canonical database used by Pipeline
  (`SPINE_CANONICAL_DATABASE_URL`), including canonical intake receipts and canonical fields.
- Verify with the owned fixtures: `SPINE_LOCAL_GRAPH_TEST_*` suites for the canonical graph, and
  the Pipeline data-quality read against one admitted workspace.

## 4. Environment configuration (names only)

Secrets come from Infisical (the project vault), never from this repository. Required names
include: `SERVICE_SECRET`, `CONTEXT_GATEWAY_ASSERTION_SECRET`, `GATEWAY_CONNECTOR_AUTH_SECRET`,
`GATEWAY_URL`/`IW_GATEWAY_URL`, `WEB_APP_URL`/`NEXT_PUBLIC_WEB_URL`, `PLATFORM_CONSOLE_URL`,
Clerk/One Auth keys, canonical database URLs and auth tokens, OAuth signing keys
(`OAUTH_PRIVATE_KEY`/`OAUTH_HS256_SECRET`), provider OAuth client credentials for the connectors
in scope, and `INFISICAL_TOKEN` for the vault check.

## 5. External blockers (cannot be completed from the repository)

| Blocker | Needed for |
| --- | --- |
| Cloudflare account access and account IDs for the production/test workers | any deployment |
| Infisical access to provision the named variables per environment | any deployment |
| Clerk/One Auth tenant configuration and legitimate external user identity | registration and sign-in |
| An independently onboarded external customer tenant (not founder credentials) | the acceptance journey and isolation tests |
| Provider OAuth consent (the connectors exercised in the journey) | authorization and sync |
| npm organisation publish permission | SDK publication proof |
| Mintlify/docs host access | anonymous documentation proof |

## 6. External customer journey (the acceptance run)

1. Marketing → sign-up through One Auth → organization onboarding (tenant, business model,
   industry, role) → Platform.
2. Verify membership, role, workspace resolution, entitlements and organization isolation.
3. Connect one application (authorize, sync, observe sync evidence and health).
4. Discover and activate one MCP capability in the tenant pool; register, authorize, observe.
5. Ingest context: confirm intake receipts, entity admission and the Data Quality counts.
6. Consume independently: one API call, one SDK install, one MCP tool call from an external host.
7. Governed action: proposal → policy evaluation → approval → Hermes execution → receipt →
   independent provider readback → reconciliation.
8. Negative gates: a wrong-workspace read, a cross-tenant read, a revoked-grant operation and a
   removed member's token must all fail closed.
9. Billing and audit: usage, entitlement and audit rows reflect the journey.

Record each step with its correlation id and evidence link. Passing steps move capabilities from
`preview` toward `available` only after this run.

## 7. Rollback and recovery

- Workers roll back to their previous deployed version; no destructive migration in this plan.
- Canonical migrations are additive; retirement uses `valid_until`, not row deletion.
- Rotate nothing as part of acceptance. If a credential is exposed, stop and follow the incident
  path instead of continuing the run.
