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
| Cloudflare Workers inventory | Partially verified | A same-day operator session reports valid authentication and 107 Worker scripts; raw timestamped output is not linked, and this Codex runtime currently returns `9109`. | Retained release-time inventory tied to account, operator, command, and timestamp. |
| Gateway production state | Verified absent at operator-query time | `gateway-prod` returned `10007`: the named Worker did not exist in that account at that time. | Approved immutable deployment metadata, route ownership, and authenticated trace. |
| Service-binding closure | Source/preflight only | The later binding repairs are a separate uncommitted nine-file delta; 15-of-16 is operator-reported, while the exact full ring record is not retained. | Reviewed commit, defined ring membership, warning-free preflights, account binding metadata, and deployed route probes. |
| Spine implementation ownership | Blocked | Both production aliases reportedly exist. Gateway targets `integratewise-spine-prod`; current Spine source produces `integratewise-live-prod`; repository history produced both names at different revisions. | Deployed version/content lineage, canonical owner decision, migration/rollback record, and route trace. |
| D1/Queue/KV/Vectorize isolation | Partially verified / blocked | Named KV/Queues were reportedly provisioned; D1/Vectorize permission and durable-state separation remain open. | Resource IDs plus marker-message/record tests across every environment. |
| Signals prod profile | Blocked | No `[env.prod]`, invalid D1 ID, and queue producer with no `queue` value. | Valid profile/resources, full-ring preflight, test deployment, and queue smoke test. |
| Pages/BFF runtime compatibility | Unverified | Workflow deploys `apps/web/out`; app has route handlers. | Test build/deployment proof. |
| Provider execution/reconciliation | Unverified | No current end-to-end evidence. | Approved sandbox receipt + reconcile/refresh trace. |

## Mandatory release evidence

- [ ] Timestamped Cloudflare Workers, deployments, routes, bindings, D1, KV, Queue, R2, and Vectorize inventory.
- [ ] Gateway, Spine, Pipeline, Connector, Knowledge, Workflow, Hermes, Agent Runtime and other routed prod targets present as expected.
- [ ] Each Gateway binding is tied to an approved Worker owner, exact deployment version, and reproducible source revision.
- [ ] Both Spine production aliases have version/content lineage; no rename, cleanup, or rebind occurs before the canonical-owner decision.
- [ ] Test/prod and dev/prod D1, KV, Queue, R2, and Vectorize isolation is demonstrated.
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
- Any unresolved service binding for a reachable Gateway prefix.
- A shared dev/prod or test/prod durable-state resource.
- Provider action that reaches execution without required approval or a receipt/reconciliation path.
- A BFF route available in source but absent from the deployed artifact.
- A deployment whose evidence does not establish the final user-visible projection state.
