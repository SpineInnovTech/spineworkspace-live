# Production Release Evidence Package

**Status:** Blocked — planning and evidence template only  
**No deployment authorization is granted by this document.**

## Release identity

| Field | Required value before release |
| --- | --- |
| Release/change record | Approved ID and scope. |
| Commit/ref | Immutable main-branch commit SHA. |
| Target environment | `prod` / Cloudflare production. |
| Release approver | Named authorized human. |
| Test-release evidence | Successful test run URL/record tied to this change. |
| Production confirmation | Explicit production approval and required `--confirm-production` workflow input. |

## Current blocked gates

| Gate | Current status | Why blocked | Closure evidence |
| --- | --- | --- | --- |
| Cloudflare Workers inventory | Partially verified | A same-day operator session reports valid authentication and 107 Worker scripts; raw timestamped output is not linked, and an earlier Codex runtime returned `9109` with its loaded credential. No live query was run in the current reconciliation. | Retained release-time inventory tied to account, operator, command, and timestamp. |
| Gateway production state | Verified absent at operator-query time | `gateway-prod` returned `10007`: the named Worker did not exist in that account at that time. | Approved immutable deployment metadata, route ownership, and authenticated trace. |
| Service-binding closure | Source/preflight only | Production repairs landed in mixed-scope commit `3a203764e`; seven test inheritance fixes landed in `5b5f7fd8`. Twenty named test/prod dry-runs and both 11-service core validations pass at committed HEAD. A later uncommitted Agent Registry/Signals/Spine/Task Management delta bundles in seven focused canonical dry-runs, while an eighth legacy Signals profile check warns and has no bindings. The delta is outside the immutable evidence set. The guarded core excludes several Gateway targets, and “16” was a target-binding count, not ring membership. | Focused review of both commits and the later delta, explicit dependency-ring membership, retained immutable preflight logs, account binding metadata, and deployed route probes. |
| Test-profile parity | Blocked | Loader, Store, Telemetry, and MCP Pool cannot produce the canonical test targets Gateway expects. A later uncommitted delta adds Agent Registry/Task Management UUID-shaped test D1 IDs and a Signals test profile, but no current provider inventory verifies those targets. | Approved profile convention, provider-verified resources and isolation, clean immutable dependency-ring preflight, and successful test deployment. |
| Versioned test secret | Stop-ship | IW Agent Runtime contains a literal JWT secret in test Wrangler vars. | Remove from source, rotate through the approved secrets path, and retain non-disclosing verification evidence. |
| Spine implementation ownership | Blocked | Both production aliases reportedly exist. Gateway targets `integratewise-spine-prod`; committed Spine source produces `integratewise-live-prod`; repository history produced both names at different revisions. A later uncommitted edit renames prod back to the Gateway target without attached deployment-version evidence. | Deployed version/content lineage, explicit disposition of the uncommitted rename, canonical owner decision, migration/rollback record, and route trace. |
| D1/Queue/KV/Vectorize isolation | Partially verified / blocked | Named KV/Queues were reportedly provisioned; committed source contains empty or placeholder D1/Vectorize targets and exact shared test/prod D1 or Vectorize targets. The later uncommitted delta supplies some UUID-shaped D1 values, but provider existence and ownership were not verified, and Agent Registry dev/prod now share one exact D1 UUID. | Approved distinct D1/KV resource IDs, Queue/R2 names, and Vectorize index identifiers plus marker-message/record tests across every environment. |
| Signals canonical profiles | Candidate remediation uncommitted / blocked | Committed HEAD lacks `[env.test]`/`[env.prod]`, has a non-UUID D1 ID, and omits the producer queue. The later uncommitted repair adds profiles/resources; both canonical profiles bundle and the direct typecheck passes. Provider targets and test behavior remain unverified, no test script is configured, and `--env production` warns about three non-inherited binding classes and reports no bindings. | Reviewed immutable candidate, remove or fully bind the legacy alias, provider-verified profiles/resources and isolation, full dependency-ring preflight, test deployment, and queue/D1 smoke evidence. |
| Pages/BFF runtime compatibility | Unverified | Workflow deploys `apps/web/out`; app has route handlers. | Test build/deployment proof. |
| Provider execution/reconciliation | Unverified | No current end-to-end evidence. | Approved sandbox receipt + reconcile/refresh trace. |

## Mandatory release evidence

- [ ] Timestamped Cloudflare Workers, deployments, routes, bindings, D1, KV, Queue, R2, and Vectorize inventory.
- [ ] Gateway, Spine, Pipeline, Connector, Knowledge, Workflow, Hermes, Agent Runtime and other routed prod targets present as expected.
- [ ] Each Gateway binding is tied to an approved Worker owner, exact deployment version, and reproducible source revision.
- [ ] Both Spine production aliases have version/content lineage; no rename, cleanup, or rebind occurs before the canonical-owner decision.
- [ ] The uncommitted Spine prod-name edit is rejected or approved from retained account/version evidence before any publish.
- [ ] Every retained Spine alias is explicitly protected from cleanup, and the unwired unguarded direct-deploy path is quarantined.
- [ ] The Spine runtime's required Neon secret name and target environment/profile are reconciled across source, Wrangler guidance, and secret provisioning.
- [ ] Test/prod and dev/prod D1, KV, Queue, R2, and Vectorize isolation is demonstrated with distinct D1/KV resource IDs and Vectorize index identifiers.
- [ ] No literal secret remains in versioned Wrangler vars; exposed values are rotated and rebound through approved secret storage.
- [ ] Every core Worker dry-runs/preflights cleanly with the release workflow command.
- [ ] Test release passes the safe route-target audit (`FWB-080`).
- [ ] One Flow A/B/C/D evidence bundle passes (`FWB-060`–`068`).
- [ ] One governed external action passes policy, approval, receipt, reconciliation, and projection refresh (`FWB-041`–`049`).
- [ ] Pages/Workbench BFF routes are exercised in the deployed test artifact (`FWB-083`).
- [ ] Rollback procedure and owner have been validated.
- [ ] Explicit human production approval is recorded.

## Post-release verification

1. Run safe authenticated route probes with Gateway trace IDs.
2. Verify public/non-public hostname expectations and CORS controls.
3. Run `FWB-080`, `FWB-081`, `FWB-084`, and `FWB-087` against production-approved fixtures.
4. Capture deployment versions, receipt IDs, reconciliation IDs, final projection versions, and operational dashboards.
5. Update [Production Ring Readiness Record](PRODUCTION_RING_READINESS_RECORD.md) from blocked only with linked evidence.

## Stop-ship conditions

- Invalid or insufficient Cloudflare credentials.
- Any literal secret in versioned Worker configuration.
- Any unresolved service binding for a reachable Gateway prefix.
- A shared dev/prod or test/prod durable-state resource.
- Provider action that reaches execution without required approval or a receipt/reconciliation path.
- A BFF route available in source but absent from the deployed artifact.
- A deployment whose evidence does not establish the final user-visible projection state.
