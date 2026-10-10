# E2E Gates 4–6 — UAT Evidence (TEST lane only)

**Date:** 2026-10-10 · **Lane:** TEST only (never prod) · **Operator:** Devin session 7b54dae6ba694ff9b4d04bedbf34f466

## Deployed revisions under test

| Worker | Version ID | Code revision | Evidence scope |
|---|---|---|---|
| gateway-test | `465c6db7-cf0a-43d8-973b-7925479808dc` | dev `a81102017` | all canvas + workbench calls |
| spineworkspace-web-test | `87bb3dd3-0a9d-485d-bd47-5e18981e2411` | dev `1cbe05cf5` | all screenshots |

Health: `account-success.test.spineworkspace.com/login` 200 · `gateway.test.spineworkspace.com/health` 200.

## Step 17–18 — Demo tenant seed (D1)

`tenant-demo-uat-acme` provisioned earlier; `seed-demo-tenant.ts --skip-provision` seeded fixture-marked context (`--oauth` unusable: wrangler has API token not OAuth; `--skip-provision` used because `workspaceDbAdapter` lacks `.all()` needed by `external-workspace.ts:66` — script bug).

Counts on TEST D1 `integratewise-spine-test` (a57dcbee-…): spine_entities 16, spine_entity_links 12, entity_spine 14, spine_relationships 2, source_links 4, tenant_view_registry 3, active_work_context 1, decide_data 2, tenant_users 2, workspaces 1, tenant_spine_config 1. **customer_zero_rows_unchanged: true** (fingerprint tenant_users 3 / spine_entities 872 untouched).

## Step 18–19 — Neon readback — BLOCKED

`seed-demo-tenant-neon.ts --counts` refused: org `DATABASE_URL` resolves to `ep-polished-meadow-…` (main) but the script pins cz-test endpoint `ep-floral-mode-awdkcrir`. Missing secret: `UAT_NEON_TEST_URL` (cz-test pooled conn string, e.g. via `neonctl connection-string cz-test --project-id long-lake-80169625 --role-name neondb_owner --database-name neondb --pooled`). No `NEON_API_KEY` available either. **Awaiting credential.**

## Step 20 — Canvas with real entities

- `canvas_rpc` (composed path, verbatim): `{"tag":"canvas_rpc","op":"canvas","correlationId":"cor_server_956f2e7cc0","tenantId":"tenant-demo-uat-acme","projectionId":"account-success","timings":{"sessionMs":874,"authorityMs":533,"profileMs":362,"composeMs":6024,"totalMs":7961}}`
- Second compose after proposal existed: `cor_server_c5785f944d` (totalMs 7178).
- UI evidence `ss_327861d6.png` / `ss_961fe99a.png`: Accounts Hub renders 3 real seeded accounts (Northwind Logistics / Globex Retail / Initech Health DEMO), Evidence rail lists all 3 entities, Signals·3 (sentiment, usage_decline, champion_change), My Queue badge 1, WorkContextRail + footer `Tenant: tenant-demo-uat-ac…`. `twinContext.recent_proposals` backed by the real `action_proposals` row below (a81102017 fix live).

## Steps 21–22 — Governed chain (invoke → approve → Govern→Hermes → provider → reconcile)

Request sequence with x-correlation-id `uat-e2e-gates-*`:

| Stage | Result | Evidence |
|---|---|---|
| POST `/api/v1/workbench/capabilities/spine.proof.echo/invoke` | **201** `pending_approval` | plan `wcp_bf2c0f7d-e2c9-4d9b-a559-99bc324c20b5`, expires 2026-10-10T05:44:27Z, activeContext `demo-uat-acme-ctx-focus-gates` |
| POST `/api/v1/workbench/capability-plans/wcp_bf2c0f7d…/approve` | **502** `provider_execution_failed` | Govern → Hermes → Nango adapter leg reached |

D1 status transitions (readback):

- `action_proposals` `wcp_bf2c0f7d…`: `action_type=workbench.capability.spine.proof.echo`, status `pending → approved`, created_at 2026-10-10T05:29:27.455Z, executed_at NULL.
- `action_runs` `war_1b40e6e3-d994-40cd-bc1e-b8b40d01f3d`: status `running → failed`, error_details "Provider execution failed", completed 05:29:36Z.
- `action_audit`: `workbench_capability.plan_prepared → plan_approved → execution_failed` (05:29:37Z).
- `outcome_events` `woe_b9cc9421-0aae-4d45-b595-e9000b5885c0`: status **failure**, source `workbench_capability`, idempotency `capability-execution:war_1b40e6e3…`, **verified_at NULL** — honest terminal; canonical promotion did not claim a verified outcome (rail still shows "No verified outcome yet").

**Provider-leg root cause (environment, not code):** adapter `nango` called pinned connection `conn-demo-uat-acme-spine-proof`; no real Nango connection exists for provider key `spine-proof` on TEST. Activation evidence required two seed-gap fills: `tenant_spine_config.connected_connectors=["spine-proof"]` + `tenant_integrations` row `ti-demo-uat-acme-spine-proof` (status `active`, fixture-marked). A *successful* provider leg needs a real Nango connection for `spine-proof` on the TEST Nango account — flagged to orchestrator.

## Step 23 — Continuity (fresh OTP one-pass)

Re-minted session JWT for `devin-gates-owner@spineworkspace.com-tenant-demo-uat-acme` (generate/otp → verify → tenant/select in one pass): `dct=tenant-demo-uat-acme`, roles `["admin"]`, exp 1791610898. Same authorized work resumed: POST `/api/v1/workbench/capabilities/resolve` → **200**, same activeContext `demo-uat-acme-ctx-focus-gates`, capability `spine.proof.echo` listed (requiresApproval, risk low).

## Step 24 — Cross-tenant denial

Session for `uat-new-2026-10-09@spineworkspace.test`, `dct=tenant-u3krzisr1y31benzlynth2zzejiy` (canvas-verify tenant), roles admin:

- POST `…/capability-plans/wcp_bf2c0f7d…/approve` (plan belongs to tenant-demo-uat-acme) → **404 `plan_not_found`** — tenant-scoped lookup `WHERE id=? AND tenant_id=?` makes foreign-tenant plans invisible; no cross-tenant leak. (Functionally correct denial; the server answers 404 not 403.)
- POST `…/capabilities/spine.proof.echo/invoke` on foreign tenant → **409 `capability_not_activated`** — resolved against *that* tenant's own config.

## Infra findings (TEST, filed for follow-up)

1. **Missing governed tables:** TEST D1 lacked `action_proposals`, `action_runs`, `action_audit` — every governed workbench call 500'd until created (matching deployed code columns; committed migrations define different shapes — schema drift worth a ticket).
2. Canvas compose logs `AI projection fetch failed for account/person/signal/task/ticket: TypeError … 'prepare'` every load + `[SignalEnricher] Failed to fetch signals: 404` — unbound AI-projection path on TEST.
3. `seed-demo-tenant.ts` crash path: `workspaceDbAdapter` missing `.all()` (external-workspace.ts:66).
4. `/workspace/work/account-success/cs-today` crashes to Next error boundary on TEST (reproducible; sibling views fine).

## Screenshot index

- `ss_801593cb.png` — My Work six-card dashboard (personal scope, authenticated)
- `ss_36285a04.png` — /workspace/my-work pre-duplication-fix
- `ss_b7988f3d.png` — organization scope authorized view
- `ss_4502fcff.png` — /workspace/my-work post-duplication-fix (single dashboard + WorkContextRail)
- `ss_327861d6.png` — demo-tenant Accounts Hub with real entities + evidence rail
- `ss_961fe99a.png` — same view post-governed-chain (2nd composed canvas_rpc)

## Sign-off

Chain verified through every stage it could honestly reach on TEST: resolve → invoke (plan pinned to activated manifest route) → approve (pending→approved) → Govern → Hermes → provider call → honest failure at real connectivity boundary → outcome recorded unverified. Tenant isolation and session continuity confirmed. Neon readback is the single open step, blocked on the cz-test connection-string credential.
