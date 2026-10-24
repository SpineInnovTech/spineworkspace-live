# Spine Workspace — Canonical Resource Authority Matrix & Runtime Execution Map

**Status:** Canonical Runtime Contract (PR-01 through PR-06)  
**Last Updated:** 2026-10-16  
**Scope:** `apps/web`, `packages/capability`, `packages/projection-engine`, `services/gateway`, `services/mcp-connector`, Neon Postgres, Cloudflare D1, External SaaS Providers.

---

## 1. Resource Authority Matrix (PR-02 / D01–D03)

No business record has two uncoordinated writers. Every resource belongs to a single authoritative plane with an explicit write path, read path, and reconciliation contract.

| Resource Class | Source of Truth (Authoritative Store) | Authorized Write Path | Authorized Read Path | Cache / Secondary Projection | Reconciliation Rule |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **External Provider Objects** (`github_issue`, `crm_task`, external CRM/ticketing entities) | **External SaaS Provider** (`https://api.github.com/repos/SpineInnovLabs/spineworkspace-live/issues`) | Governed Capability Chain (`POST /api/capability/execute` $\rightarrow$ `executeGoverned` $\rightarrow$ Provider HTTPS REST Adapter) | Independent Provider HTTPS `GET` Readback (`/repos/:owner/:repo/issues/:number`, `/issues/comments/:id`) | `spine.decision_records.rationale`, `execution_reconciliations.observed_effects` | **Mandatory independent HTTPS `GET` readback** after mutation; field-level comparison against `expectedEffects` before marking `reconciled`. |
| **Canonical Business Context** (`spine.account`, `spine.contact`, `spine.goal`, `spine.signal`, department tables) | **Neon Postgres** (`spine.*` schema, tenant-scoped via `WHERE tenant_id = $1`) | Reconciled Capability Execution (`reconcileCanonicalSpineAfterProviderExecution`) & Canonical Normalizer Pipeline | Parameterized Neon SQL-over-HTTPS (`https://<host>/sql`) & Gateway Hyperdrive bindings | Cloudflare D1 `spine_entities` (edge operational mirror) | Updated **only after** external provider readback confirms `reconciliation.state === "reconciled"`. |
| **Durable Work Coordination** (`work_id`, `goal_id`, work status, current holder) | **Neon Postgres** (`spine.work_records`) + **Cloudflare D1** (`spine_entities`, `active_work_context`) | `POST /api/twin/work` & Reconciled Capability Execution (`reconcileCanonicalSpineAfterProviderExecution`) | `GET /api/twin/work` (queries Deployed Gateway `/api/v1/workbench/work` $\rightarrow$ Neon SQL-over-HTTPS $\rightarrow$ D1 HTTP API) | Deployed Spine Network MCP (`get_work`, `get_active_context`) | Cross-store continuity invariant: `work_id`, `tenant_id`, and `execution_id` must match across Neon `spine.work_records` and D1 `spine_entities`. |
| **Tenant Connection Grants & Scopes** (`connection_id`, `provider`, `scopes`, `status`) | **Neon Postgres** (`platform.connector_connections`) + **Cloudflare D1** (`tenant_connections`) | Connector Onboarding & OAuth Callback (`services/connector`) | `queryAuthoritativeTenantConnections(tenantId, workspaceId)` in `apps/web/lib/capability/authority-store.ts` | None (fail-closed when neither Neon nor D1 HTTP is reachable) | Only `status IN ('active', 'healthy', 'connected')` connections are eligible for capability resolution. |
| **Governance Plans, Decisions & Single-Use Approvals** (`plan_id`, `decision_id`, `approval_token`) | **Neon Postgres** (`spine.decision_records`) + **Cloudflare D1** (`action_runs`, `action_proposals`) | `POST /api/capability/prepare` (`persistAuthoritativeDecisionRecord`) & `POST /api/capability/execute` (`markDecisionRecordReconciled`) | `GET /api/v1/workbench/action-audit/:id` & `POST /api/capability/verify-receipt` | In-process `sharedReplayStore` & `executedPlanDecisions` | Single-use HMAC-SHA256 approval tokens; replay or duplicate dispatch is rejected with HTTP `409 approval_token_replayed`. |
| **Execution Audit & Cryptographic Receipts** (`action_id`, `execution_id`, `manifestDigest`, `signature`) | **Cloudflare D1** (`action_runs`, `action_audit`, `execution_reconciliations`, `governed_write_intents`) | `POST /api/capability/execute` & Gateway Audit Ledger | `POST /api/capability/verify-receipt` $\rightarrow$ Deployed Gateway `/api/v1/workbench/action-audit/:id` | None | Cryptographic HMAC-SHA256 verification over canonical JSON + server-side reconciliation status verification (`reconciled === true`). |

---

## 2. Active Web Runtime Execution Map (PR-01 / R01–R04)

All CLI subprocess bridges (`child_process`, `execSync`, `wrangler d1 execute`) have been removed from `apps/web/`. Every Next.js BFF Route Handler uses production-compatible HTTP/HTTPS runtime clients.

| Route Handler | Purpose | Server-Derived Tenant Authority | Authoritative Backing Calls |
| :--- | :--- | :--- | :--- |
| `POST /api/capability/prepare` | Resolve capability (`crm.task.create` $\rightarrow$ `github.issue.create@1`), evaluate policy, emit immutable `ExecutionPlan` + `GovernanceDecision` | Validates caller tenant/actor; queries `queryAuthoritativeTenantConnections` | Neon SQL-over-HTTPS (`SELECT ... FROM platform.connector_connections`, `INSERT INTO spine.decision_records`) + Cloudflare D1 REST API fallback |
| `POST /api/capability/execute` | Mint/verify single-use HMAC approval token, dispatch external provider mutation, execute independent provider `GET` readback, reconcile, update Spine | Enforces `sharedReplayStore` + `executedPlanDecisions` (`409 approval_token_replayed` on duplicate) | External Provider HTTPS (`POST`/`PATCH` + independent `GET` on `api.github.com`) + Neon SQL-over-HTTPS (`UPDATE spine.account`, `UPDATE spine.work_records`, `UPDATE spine.decision_records`) |
| `POST /api/capability/verify-receipt` | Verify HMAC-SHA256 receipt signature, tamper resistance, and server-side reconciliation state | Enforces strict tenant isolation (`403 cross_tenant_access_denied` on foreign tenant) | Deployed Gateway Worker (`GET https://gateway-test.connect-a1b.workers.dev/api/v1/workbench/action-audit/:id`) + Neon SQL-over-HTTPS (`spine.decision_records`) |
| `GET / POST /api/twin/work` | Persist and recover unified `work_id` across browser sessions and second hosts (Claude Desktop) | Enforces `resolveAuthenticatedTenant` (`403 cross_tenant_access_denied` on header/query/body mismatch) | Deployed Gateway Worker (`/api/v1/workbench/work`) + Neon SQL-over-HTTPS (`spine.work_records`) + Cloudflare D1 REST API (`spine_entities`) |
| `POST /api/workbench/tool/[tool]` | Execute read/write workbench tools with tenant-scoped connection grants | Validates tenant connection grants via `queryAuthoritativeTenantConnections` | Neon SQL-over-HTTPS (`platform.connector_connections`, `spine.decision_records`) |

---

## 3. Provider-Agnostic Governed Execution & Readback Contract (PR-03 / C01–C04)

1. **Capability Catalog Binding (`packages/capability/src/catalog.ts`)**:
   - Capability ID: `crm.task.create`
   - Tool ID: `github.issue.create@1`
   - Provider: `github` (`connectionType: "github"`, `scopes: ["repo"]`, `riskClass: "medium"`, `reversibility: "compensatable"`)
2. **External Provider Mutation (`apps/web/app/api/capability/execute/route.ts`)**:
   - Dispatches authenticated HTTPS `POST`/`PATCH` to `https://api.github.com/repos/SpineInnovLabs/spineworkspace-live/issues/65` and `POST /issues/65/comments` carrying the governed transaction metadata (`workId`, `executionId`, `accountId`, `targetVertical`).
3. **Independent Provider Readback**:
   - Performs a separate HTTPS `GET` to `https://api.github.com/repos/SpineInnovLabs/spineworkspace-live/issues/65` and `GET /issues/comments/:commentId`.
   - Extracts observed fields (`provider`, `repository`, `state`, `workId`, `accountId`, `targetVertical`, `issueId`, `commentId`, `issueHtmlUrl`, `commentHtmlUrl`) directly from the `GET` response payload with `source: "provider_read_back"`.
4. **Field-Level Reconciliation & Replay Protection**:
   - `executeGoverned` compares `expectedEffects` against the `provider_read_back` observation.
   - Only when `reconciliation.state === "reconciled"` does `reconcileCanonicalSpineAfterProviderExecution` update `spine.account`, `spine.work_records`, and `spine.decision_records`.
   - Any replay of the approval token or duplicate execution of the same `plan.id`/`decision.id` is rejected with HTTP `409 approval_token_replayed`.

---

## 4. L1 Workbench View Projection Inventory (PR-05 / V01–V03)

| View / Mode | Component / Engine | Backing Projection Contract | Degraded / Missing-Provider Behavior |
| :--- | :--- | :--- | :--- |
| **Account 360 (`view:account-360`)** | `executeFederatedProjection` + `evaluateWorkbenchProjectionCoverage` | `ACCOUNT_360_COVERAGE_CONTRACT` (`customer`, `work`, `commercial`, `communications`) | Explicitly reports `missingRequiredDomains` (e.g. `commercial` when Stripe/billing is not connected) and never fabricates unavailable domain slices. |
| **Eight Workbench modes** (`Workbench`, `Table`, `Canvas`, `Documents`, `Graph`, `Analytics`, `Automations`, `Twin`) | `ProjectionRouteRuntime → WorkRegionSlots`; recovered mode bar supplies presentation only | Gateway-authorized projection/profile + selected-context fetch; existing capability-plan invoke/approve/readback | URL hints preserve context but grant no access. Missing analytics, workflows, Work binding or event feed stay explicitly unavailable. Document drafts are local and isolated by tenant/workspace/principal/view/entity/Work/scope. |
| **My Twin — Approvals & Execution** | `POST /api/capability/prepare` $\rightarrow$ `POST /api/capability/execute` $\rightarrow$ `POST /api/capability/verify-receipt` | Live tenant connection grants (`platform.connector_connections`) + HMAC receipt verification | Rejects unauthorized capabilities (`denied`), blocks unapproved consequential writes (`approval_required`), and displays reconciled external provider links (`commentHtmlUrl`). |

---

## 5. Deployed Worker Manifest & CI Conformance Gates (PR-06 / O01–O03)

| Service / Plane | Deployed Endpoint / Identifier | Status | Verification Gate |
| :--- | :--- | :--- | :--- |
| **API Gateway Worker** | `https://gateway-test.connect-a1b.workers.dev` | Active / Verified | Stage 1 (`/api/v1/workbench/actor` Descope JWT validation) & Stage 10 (fail-closed `401`/`403` edge probes) |
| **Spine Network MCP Worker** | `https://mcp.test.spineworkspace.com` | Active / Verified | Stage 9 (`get_my_continuity`, `get_active_context`) & Stage 10 (foreign tenant `get_work` zero-leak isolation) |
| **Neon Postgres Business Context Spine** | `ep-floral-mode-awdkcrir` (`us-east-1`) | Active / Verified | Stages 2, 4, 5, 6, 7, 8 (`spine.account`, `spine.work_records`, `spine.decision_records`, `platform.connector_connections`) |
| **Cloudflare D1 Operational Store** | `integratewise-spine-test` (`a57dcbee-1fe6-4e10-bad7-f2a1283ca2a1`) | Active / Verified | Stages 1, 3, 4, 5, 6, 7, 8 (`tenant_connections`, `spine_entities`, `active_work_context`, `action_runs`, `action_audit`, `execution_reconciliations`) |
| **External SaaS Provider (GitHub Issues API)** | `https://api.github.com/repos/SpineInnovLabs/spineworkspace-live/issues/65` | Active / Verified | Stage 6 (HTTPS mutation + independent `GET` readback + `409` replay rejection) & Stage 7 (reconciled receipt) |


## Workbench recovery integration and retirement authority — 24 October 2026

The founder named in `.github/CODEOWNERS` owns integration across the shell,
canonical runtime, view bindings, tokens and release guards. Parallel contributors
use isolated worktrees with bounded file ownership; the integration owner applies
and verifies their patches together. Compatibility re-exports are intentional.
An active feature may be retired only with an explicit migration, preserved legacy
entrypoints and passing replacement checks in `test:workbench-recovery`.

The existing manual **Release Frontend Workers Manually** workflow on `main` is
the normal production frontend publisher. Other entrypoints validate or delegate.
It requires an immutable source SHA, affected preservation checks, committed source,
source ancestry, artifact/config fingerprints, the expected active Worker version,
a fresh pre-activation comparison and a retained rollback receipt. Dev/prod are the
active environments; older TEST evidence below records historical executions.

GitHub reports `main` protected. Detailed review/required-check rules returned 403
through the connected app; CODEOWNERS and workflow source do not prove those rules
are enforced. Verify repository settings before declaring that external protection
complete. Preserve the deployed `41595b843` ancestry when reconciling the nine commits
that were ahead of `main`; do not replace them with an older main build.
