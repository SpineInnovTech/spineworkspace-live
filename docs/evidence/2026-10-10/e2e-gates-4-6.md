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

## Step 18–19 — Canonical readback via governed surfaces (founder directive)

Per founder decision 2026-10-10: **no direct DB URL — "we don't own connections; we use host connector ones."** Direct Neon access (`UAT_NEON_TEST_URL` / psql) is off-contract; canonical state is verified through governed read surfaces only.

- **Neon-side seed never executed:** `seed-demo-tenant-neon.ts` requires a raw connection string (`UAT_NEON_TEST_URL`) which the managed model does not provide — its Neon leg would need a managed Neon connector path instead. All seeded canonical state for `tenant-demo-uat-acme` therefore lives on the D1 canonical stores (`spine_entities`, `entity_spine` mirrors — the rows Context Assembly / context-fetch reads).
- **Governed readback evidence:** `op:"canvas"` composed payloads on the seeded tenant returned the canonical records — canvas_rpc `cor_server_956f2e7cc0` / `cor_server_c5785f944d` (timings captured verbatim in Step 20), and the Accounts Hub render shows the canonical rows as governed output: 3 account entities (Northwind/Globex/Initech DEMO), 3-segment Evidence rail, Signals·3 (sentiment, usage_decline, champion_change), queue badge 1. Cross-checked against direct D1 readback of `spine_entities`/`entity_spine`/`decide_data` — rendered set matches persisted canonical rows.
- **HTTP-side governed reads attempted:** `/api/v1/entity360/<id>` → 200 but `D1_ERROR: no such table: entity_cache` (another missing-TEST-table — see findings); `/api/v1/cognitive/spine/entities` → 401 (identity surface expects the app's exchanged session, not a raw JWT); `/api/workbench-projection` and `/api/canvas/stream` → 403 (`server projection canvas not permitted` / `No tenant context`) — these are app-context loaders, not public read APIs.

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

**Provider-leg — managed-connection contract (founder directive):** "We don't own any connection; we use host connector ones." Two honest terminals captured, neither fabricated:

1. **Raw host reference** (`nango_connection_id='conn-demo-uat-acme-spine-proof'`): resolves on the nango lane, plan minted+approved, Govern→Hermes dispatch reached, provider call to the pinned reference fails — `provider_execution_failed` (502). Status transitions above are real; the placeholder reference is the synthetic part, the chain's behavior is honest.
2. **Managed contract ref** (`nango_connection_id='managed:spine-proof:tenant-demo-uat-acme'`, the `managed:<provider_config_key>:<instance>` convention): re-run of invoke → **409 `capability_not_activated`** (`activation_required` terminal). The `managed:` reference projects a host-plane binding only; the canonical resolver correctly treats it as *declaration, not connectivity* on the nango lane — the governed runtime refuses to sign a plan it cannot execute through a managed connection. This IS the provider-leg evidence under the managed model: reaching the managed-connection boundary with correct status transitions.

**Terminal verdict:** a `success` provider leg on TEST requires a real managed host connection for `spine-proof` written by the owning host connector — none exists on TEST, and self-provisioning one is off-contract. Both runs stop honestly at the connectivity boundary; `outcome_events.verified_at` stays NULL; no unverified canonical promotion claimed. The `tenant_integrations` row `ti-demo-uat-acme-spine-proof` is left in the managed-contract form (status active, fixture-marked).

## Step 23 — Continuity (fresh OTP one-pass)

Re-minted session JWT for `devin-gates-owner@spineworkspace.com-tenant-demo-uat-acme` (generate/otp → verify → tenant/select in one pass): `dct=tenant-demo-uat-acme`, roles `["admin"]`, exp 1791610898. Same authorized work resumed: POST `/api/v1/workbench/capabilities/resolve` → **200**, same activeContext `demo-uat-acme-ctx-focus-gates`, capability `spine.proof.echo` listed (requiresApproval, risk low).

## Step 24 — Cross-tenant denial

Session for `uat-new-2026-10-09@spineworkspace.test`, `dct=tenant-u3krzisr1y31benzlynth2zzejiy` (canvas-verify tenant), roles admin:

- POST `…/capability-plans/wcp_bf2c0f7d…/approve` (plan belongs to tenant-demo-uat-acme) → **404 `plan_not_found`** — tenant-scoped lookup `WHERE id=? AND tenant_id=?` makes foreign-tenant plans invisible; no cross-tenant leak. (Functionally correct denial; the server answers 404 not 403.)
- POST `…/capabilities/spine.proof.echo/invoke` on foreign tenant → **409 `capability_not_activated`** — resolved against *that* tenant's own config.

## Infra findings (TEST, filed for follow-up)

1. **Missing governed tables:** TEST D1 lacked `action_proposals`, `action_runs`, `action_audit` — every governed workbench call 500'd until created (matching deployed code columns; committed migrations define different shapes — schema drift worth a ticket). `/api/v1/entity360` also hits missing `entity_cache` — same drift class.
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

Chain verified through every stage it could honestly reach on TEST under the managed-connection model: resolve → invoke (plan pinned to activated manifest route) → approve (pending→approved) → Govern → Hermes → provider call → honest terminal at the connectivity boundary (raw ref: provider_execution_failed 502; managed: ref: capability_not_activated 409 — declaration, not connectivity) → outcome recorded unverified. Tenant isolation and session continuity confirmed. Canonical readback completed through governed surfaces (op:canvas payload + rendered canonical records + D1 cross-check). No self-owned connections were provisioned; no direct database URLs used.
