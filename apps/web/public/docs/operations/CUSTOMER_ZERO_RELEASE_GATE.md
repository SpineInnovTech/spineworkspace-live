# Customer Zero Release Gate — Stage 2 Close-Out

> Status: **Stage 1 verified, Stage 2 operationally hardened** (as of Sep 2026).
> Owner: Platform. Required reading for anyone deploying Gateway, Twin,
> connector-state, policy, MCP pool, or workbench discovery changes.

---

## 1. What is verified

### Stage 1 — truth-to-workbench loop (deterministic, 11/11)

Authenticated tenant -> onboarding guard -> typed `WorkspaceDiscoveryResponse`
-> connector state (sync ≠ hydration) -> MCP capability discovery -> governed
Twin proposal (confidence, rationale, signals, evidence, policy) -> durable
human approval -> evidence-backed execution -> reconciliation into Spine ->
tenant isolation. Harness: `apps/web/lib/customer-zero/__tests__/proof-harness.test.ts`.

### Stage 2 — operational trustworthiness

| Capability                                                                | Proof artifact                                                                                                                                                        |
| ------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Negative-path governance (denied/expired/missing/revoked)                 | `failure-modes.test.ts` (16 drills)                                                                                                                                   |
| Connector lifecycle resilience (auth absent, hydration incomplete, stale) | same                                                                                                                                                                  |
| Correlation-ID propagation (discovery + ledger chains)                    | BFF routes emit/forward `x-correlation-id`                                                                                                                            |
| Action Ledger (proposal -> approval -> execution -> reconciliation)       | `lib/platform/action-ledger.ts` + 12-test state machine + `GET /api/platform/v1/actions/ledger` + Workbench UI                                                        |
| External-profile parity / anti-leakage                                    | `packages/connectors/src/__tests__/mcp-pool.parity.test.ts` (asserts REAL catalog artifacts: 19 tools, zero internal leakage, `approve_action` sole destructive gate) |
| MCP pool API-key guard                                                    | `3ae07456` (guard) + `5bb5921b` (caller forwarding) — dormant until secret provisioning                                                                               |

## 2. Release gate (required checks)

```bash
bash scripts/customer-zero-gate.sh   # 6 suites / 86 tests — must PASS
pnpm --filter @spineworkspace/web typecheck   # 0 errors
pnpm --filter @spineworkspace/web build        # compiles
```

A release is **blocked** if any of these fail, or if the failure-mode matrix
gains a row that is not covered by a test.

## 3. Deploy sequence

1. Run the release gate on the release commit.
2. MCP pool key rollout order: **callers first, Pool last** —
   `wrangler secret put MCP_POOL_API_KEY` on each caller worker per
   environment, then the Pool (`services/mcp-pool`). Guard is dormant until
   the Pool secret exists.
3. Deploy Gateway before web (BFF composition depends on Gateway routes for
   `/api/v1/{principal,connectors/catalog,spine/summary,governance/summary,signals,proposals/*,capabilities,proposals/history}`).
4. Note: `govern-prod` must be provisioned before a live prod Hermes run
   (known provisioning gap — Hermes binds `GOVERN -> govern-prod`).

## 4. Post-deploy smoke checks (2 minutes)

| Check                                            | Expected                                                                                                                |
| ------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------- |
| `GET /api/platform/v1/workspace` unauthenticated | `401` — no partial tenant data                                                                                          |
| `GET /api/platform/v1/workspace` authenticated   | `200`, body `completeness.status` is `complete` or `partial` with `missing[]` naming degraded sources                   |
| Response header `x-correlation-id`               | present; tracing it spans Gateway sub-calls                                                                             |
| Workbench loads                                  | discovery summary renders live identity/connectors/spine counts; Action Ledger renders (or honest `unavailable` reason) |
| External MCP client `tools/list`                 | exactly the 19 governed tools; zero diagnostic/admin tools                                                              |

## 5. Rollback criteria & procedure

Roll back if any of these appear post-deploy:

- Discovery returns `200` with fabricated/empty data marked `complete`
  (integrity breach — worse than an honest `partial`).
- Tenant isolation regression: any cross-tenant read/inference signal.
- Action Ledger claims `reconciled` for outcomes the Spine does not reflect.
- Gate passes locally but fails in the deploy environment for shared code.

Procedure: redeploy the previous Worker version (Workers instant rollback),
then re-run the release gate against the restored environment. Never
hot-patch forward past a red gate.

## 6. Incident runbook pointers

| Symptom                             | First artifact to inspect                                                                          |
| ----------------------------------- | -------------------------------------------------------------------------------------------------- |
| Execution failed                    | Action Ledger row: stage `failed`, guidance `investigate_failure`, idempotency key for safe replay |
| Stuck "awaiting reconciliation"     | Reconciliation queue + DLQ; verify idempotency before replay (no duplicate external writes)        |
| Workspace shows `partial`           | `completeness.missing[]` names the degraded source; check that Gateway route + upstream health     |
| Connector "connected but not ready" | `onboarding.hydrationState` vs `syncStatus` — hydrate, do not re-auth                              |
| 403 on internal routes              | expected for external profiles; verify via parity suite, not manually                              |

## 7. P2.4 — live-tenant proof (definition of done)

The deterministic seed harness stays the fast CI contract. The live proof
(`scripts/customer-zero-live-proof.sh`) runs the full 10-step scenario
against one real connector with a reversible sandboxed action and requires:

```text
IW_LIVE_GATEWAY_URL          Gateway origin (prod or dedicated test)
IW_LIVE_OPERATOR_TOKEN       One Access token for an IW operator
IW_LIVE_TENANT_ID            iw-customer-zero
IW_LIVE_SECOND_TENANT_TOKEN  token for a DIFFERENT tenant (isolation check)
IW_LIVE_SANDBOX_TARGET       connector + sandbox folder/channel reference
```

Done when: clean tenant path -> real OAuth -> hydrated fresh connector ->
Twin proposal from live evidence -> durable approval -> idempotent execution
-> provider receipt reconciled into Spine -> workbench reflects outcome ->
second tenant cannot read/infer any artifact -> auditable cleanup action.
