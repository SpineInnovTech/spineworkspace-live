# P0.6 Runtime Certification Program

**Branch:** `cursor/p0-6-runtime-certification`  
**Starting SHA:** `b0a93280af557fd750d6da876039ce370c0d5fa3` (P0.5 closed — Class A/B/C qualified)  
**Date opened:** 2026-10-02  
**Program type:** Production/runtime certification — **not** an implementation slice  
**Primary gaps:** G08, G21, G42, G43, G44  
**Deferred residuals:** P0.1 live Neon goal path · P0.2 live cross-tenant isolation · P0.3 crash/recovery + outbox · P0.4 provider read-back · P0.5 live authority enforcement · G32 Hermes→Pipeline promotion

## Pre-flight freeze (mandatory before C01)

Populate `P0-6-PREFLIGHT-FREEZE.yaml` with exact Customer Zero values. **Do not invent vendor names** — resolve CRM, support, and communication providers from One Access bindings before C01.

Status at program open: **NOT POPULATED** (template only).

## Release-control dimensions (per certification)

Do not use blanket PASS. Each journey uses four dimensions:

| Dimension | Meaning |
| --- | --- |
| **DEFINED** | Contract/spec exists |
| **WIRED** | Code path exists with automated proof |
| **RUNTIME OBSERVED** | Exercised in controlled real environment with trace |
| **PRODUCTION PROVEN** | Real providers, real tenant, no fixtures/simulators |

If a simulated adapter substitutes for a real provider: `PRODUCTION PROVEN = FAIL` with reason recorded.

## Certification matrix

First-release journey (ADR): **one renewal-risk Work item** entered from an authorized host and SpineWorkspace web app, using **one real CRM + one real support + one permitted communication artifact**, followed by governed action and source read-back.

| ID | Certification | Status (program open) | DEFINED | WIRED | RUNTIME OBSERVED | PRODUCTION PROVEN |
| --- | --- | --- | --- | --- | --- | --- |
| **C00** | Environment freeze | **In progress** | PASS | PARTIAL (worker inventory) | — | — |
| **C01** | Multi-source Business Context (G21) | **Blocked** (pre-flight) | PASS | PARTIAL | — | — |
| **C02** | Goal/KPI projection truth (P0.1 residual) | **Pending** | PASS | PASS | PARTIAL | — |
| **C03** | Bounded active context (G08) | **In progress** | PASS | PASS | PARTIAL (live binding + D1 registry) | — |
| **C04** | Human/Twin continuity (G43) | **Pending** | PASS | PASS | — | — |
| **C05** | Governed consequential action | **Pending** | PASS | PASS | — | — |
| **C06** | Verified external effect (G31/G32) | **Pending** | PASS | PASS | PARTIAL | — |
| **C07** | Durable outcome propagation (P0.3) | **Pending** | PASS | PASS | — | — |
| **C08** | Failure/recovery (P0.3) | **Pending** | PASS | PARTIAL | — | — |
| **C09** | Cross-tenant negative (P0.2/P0.5) | **Pending** | PASS | PASS | — | — |
| **C10** | External host (G42) | **Pending** | PASS | PARTIAL | — | — |
| **C11** | Dependency/readiness | **In progress** | PASS | **PASS** (config + deploy readiness) | — | — |
| **C12** | CI/build/migration @ release SHA | **In progress** | PASS | PASS | PARTIAL (local) | — |
| **C13** | Supermemory historical continuity | **In progress** | PASS | **PASS** (local) | — | — |
| **C14** | End-to-end renewal-risk loop | **Pending** | PASS | PARTIAL | — | — |

### C12 local gate evidence (2026-10-02 @ starting SHA)

```text
node scripts/verify-p0-6-certification.mjs

C12-authority-convergence              PASS (8/8)
C12-p0-regression-authority            PASS (6/6)
C12-p0-regression-approval             PASS (11/11)
C12-p0-regression-continuity-bridge    PASS (20/20)
C12-p0-regression-work-continuity      PASS (15/15)
C12-p0-regression-gateway              PASS (28/28)
C11-gateway-bindings-inventory         PASS (23/23 default, test, prod)
C11-agent-runtime-bindings             PASS (default/test/prod)
G45-credential-containment-audit       PASS (static scan; fail-closed consumers OK)
G44-local-release-cert-bundle          PASS (Proven locally — see g44-local-release-cert.json)
C14-preflight-validate                 KNOWN_FAIL (freeze incomplete — operator)
C12-architecture-boundaries            KNOWN_FAIL (R18 pre-existing terminology — not P0.6 regression)
```

**C12 WIRED:** PASS at P0 regression slice (80 tests) + G44/G45 local bundle.  
**C12 PRODUCTION PROVEN:** Pending GitHub Actions green + applied migrations at release SHA on deployment estate.

### Post-merge re-verify (2026-10-03 — Vercel removal integrated)

Merged `cursor/remove-vercel-6413` into this branch. Restored prod `FOLDER_WATCHER` binding
(`folder-watcher-prod`) after merge conflict — gateway binding gate requires 23/23 in all envs.

```text
node scripts/verify-p0-6-certification.mjs
LOCAL SUMMARY: 20 pass, 3 known-fail (inventory/pre-existing), 0 fail

node scripts/p0-6-certification-status.mjs
release_ready: false
preflight_populated: false
deploy_readiness.ready_for_deploy_attempt: true
```

**Boundary:** Vercel GitHub App checks remain until disconnected in org settings (out-of-repo).

### Live Cloudflare account audit (2026-10-03)

Re-audited SpineWorkspace account via Cloudflare MCP. Evidence:
[`p0-6-cloudflare-account-audit.json`](p0-6-cloudflare-account-audit.json).

| Worker | Status | Version |
| --- | --- | --- |
| spineworkspace-gateway | deployed | 3a6510c3… (v5) |
| spineworkspace-pipeline | deployed | 980ecefe… (v2) |
| spineworkspace-hermes | deployed | e21f7475… (v3) |
| spineworkspace-context-fetch | **deployed** | fc0714fd… (v1 @ 2026-10-03) |
| mcp-connector-prod | deployed | dc916af0… (v11) |
| spineworkspace-continuity | deployed | d5823004… (v2) |
| spineworkspace-intelligence | deployed | 911e0615… (v2) |
| folder-watcher-prod | **deployed** (v1) | live folder-sync proof pending C11 |

**Resolved since prior audit:** context-fetch worker now live (G08 wiring unblocked for deploy).

**Remaining deploy blockers:** pre-flight freeze vendor fields; live C01/C10/C14 traces; SUPERMEMORY_API_KEY on continuity for C13 live proof.

### C11 / G44 / G45 local evidence (2026-10-02)

- `verify-gateway-bindings.mjs` — **PASS** (23/23 required bindings in default, test, prod).
- `verify-agent-runtime-bindings.mjs` — **PASS** (CONTINUITY + ecosystem bindings declared in prod).
- `p0-6-g44-local-release-cert.mjs` — writes `g44-local-release-cert.json` (G44 **Proven locally**).
- `p0-6-g45-credential-audit.mjs` — static scan PASS; operator rotation ledger still required for PRODUCTION PROVEN.
- `p0-6-preflight-hints.mjs` — registry hints for operator freeze population (does not auto-apply vendor fields).
- `p0-6-c00-environment-freeze.mjs` — declared prod worker inventory (7/7 incl. context-fetch env.prod).
- `p0-6-capture-revisions.mjs` — wrangler-backed `runtime.*_revision` capture (`--apply` writes freeze).
- `p0-6-operator-runbook.mjs` — unified local gate + blocker summary for operators.
- `p0-6-c01-multi-source-harness.mjs` — C01/G21 live checklist (real CRM + support + communication).
- `p0-6-g42-host-install-harness.mjs` — C10/G42 host install/discovery/consent checklist.
- `g45-rotation-ledger-template.json` — operator rotation + consumer verification ledger template.
- `p0-6-scaffold-live-evidence.mjs` — redaction-first C01/C10/C14 live trace templates (`--apply`).
- `p0-6-verify-operator-artifacts.mjs` — structural check for live trace + G45 + freeze scaffolds.
- `p0-6-certification-status.mjs` — aggregated posture JSON for operators and TRACEABILITY.
- `p0-6-record-live-trace.mjs` — validate + write timestamped C01/C10/C14 evidence after live runs.
- `c01-multi-source-trace-template.json`, `c10-host-install-trace-template.json`, `c14-renewal-risk-trace-template.json` — operator fill targets (not PRODUCTION PROVEN until live traces copied to timestamped files).
- `p0-6-deploy-readiness.mjs` — config/bindings/secrets/migration readiness without deploy.

### Field notes (2026-10-03 — branch `cursor/spine-context-query-6413`)

Facts landed after program open; the matrix above stays the program-open
snapshot. No certification changes dimension here.

- `spineworkspace-context-fetch` v2 deployed
  (`14507084-dc01-40d2-bc92-a31e05b96e62`) with `resolveActiveTenant` in live
  script; bindings DB + MEMORY + SPINE + VECTORIZE (unchanged from v1).
  `runtime.context_fetch_revision` updated in freeze. Evidence:
  `../2026-10-03/context-fetch-deploy-v2.md` (v1 lineage:
  `../2026-10-03/context-fetch-deploy-v1.md`).
- Prod D1 holds the 12 context-fetch view tables plus `tenants.tenant_id`
  / `workspaces.workspace_id` keys (24/24 statements verified); worker
  SQL audited column-clean against live schema. Evidence:
  `../2026-10-03/context-fetch-live-deps.md`.
- Live gateway **v6** binds `CONTEXT_FETCH` → `spineworkspace-context-fetch`
  (48 bindings). Evidence: `../2026-10-03/gateway-context-fetch-binding-v6.md`
  (runbook: `../2026-10-03/gateway-redeploy-runbook.md`).
- Customer Zero D1 state: memory governance configured, 12 approved + 3
  staging memories, production workspace present; tenant row, views,
  edge entities missing. Evidence:
  `../2026-10-03/customer-zero-readiness.md`.
- Local gate now 21 pass / 2 known-fail / 0 fail (R18 checker restored;
  all architecture boundaries pass).
- `iw-customer-zero` provisioning, view seed, gateway execution, freeze
  values, and live C01/C10/C14 traces remain operator work. C00–C14 are
  not PRODUCTION PROVEN.

## Mandatory trace lineage (C05–C08)

Every consequential certification run must retain:

```text
tenant_id · workspace_id · user_id · work_id
trace_id · correlation_id · causation_id
capability_run_id · approval_id / delegation_id · execution_id
outcome_event_id · verification_id · reconciliation_id · continuity_run_id
```

Visible through:

```text
Workbench → Governance → Hermes → Provider → Observation → Verification
→ Pipeline → Spine → Projection → Continuity
```

Record trace IDs in `P0-6-PREFLIGHT-FREEZE.yaml` and append per-journey evidence files under this folder.

## Failure matrix (intentional injection)

| Fault | Required result | Local anchor | Live cert |
| --- | --- | --- | --- |
| Context-fetch unavailable | explicit degraded/denied; no broad fallback | gateway host-execution tests | C03/C08 |
| Foreign tenant Work ID | deny | continuity-bridge.test.ts | C09 |
| Foreign continuity run ID | deny | work-continuity-writer.test.ts | C09 |
| Expired approval | deny | approval-lineage.test.ts | C08 |
| Altered approved plan | deny | proposal.test.ts | C08 |
| Provider returns 200 but state unchanged | divergent, not completed | R22 arch gate | C06 |
| Provider timeout but state changed | observation recovers outcome | — | C08 |
| Outbox consumer unavailable | canonical durable; event recoverable | work-continuity-writer | C08 |
| Duplicate outcome event | one logical closure | — | C08 |
| Duplicate verification | one logical completion | — | C08 |
| Stale observation | cannot regress newer state | — | C08 |
| Revoked connection | no silent credential fallback | — | C08 |
| Supermemory historical conflict | canonical Spine authoritative | C13 contract | C13 |

Run: `node --test scripts/p0-6-failure-matrix.test.mjs`

## Supermemory certification (C13)

Target model — full historical corpus, not summary-only:

```text
10-month authorized history
        ├── full conversations · documents · decisions · architecture evolution
        ├── Work history · agent outputs · handoffs · source refs
        └── summaries (derived objects only)
                 │
                 ▼
            Supermemory → scoped semantic recall → Context Assembly
                 + Current canonical Spine → Twin
```

Must prove:

```text
Historical recall ≠ canonical fact
Historical recall ≠ current authority
Historical recall ≠ organizational-memory promotion
```

Historical recall **may** improve long-horizon continuity and explain evolution.

**WIRED (local @ `cursor/p0-6-runtime-certification`):**

- `services/continuity/src/supermemory-grounding-bridge.ts` mirrors stale org_memory grounding to Supermemory with `metadata.authority=historical_episodic` (D1 remains authoritative).
- `services/continuity/src/supermemory-recall.ts` exposes `GET /v1/continuity/historical-recall` (single-secret Supermemory path on continuity worker).
- `services/iw-agent-runtime/src/ecosystem/supermemory-recall.ts` prefers CONTINUITY binding for recall, filters to `historical_episodic`, and labels results non-authoritative in Twin context (activation gate unchanged).
- `services/iw-agent-runtime/wrangler.toml` prod env declares CONTINUITY → `spineworkspace-continuity` (and core ecosystem bindings) so deployed Twin can reach historical recall without direct Supermemory secret.

Gates: `C13-*`, `C14-preflight-validate`, `C11-*`, `G44-local-release-cert-bundle`, `G45-credential-containment-audit` in `verify-p0-6-certification.mjs`. Operator harness: `node scripts/p0-6-c14-harness.mjs`. Non-vendor freeze scaffold: `node scripts/p0-6-preflight-scaffold.mjs --apply`. Registry hints: `node scripts/p0-6-preflight-hints.mjs`.

**Blocker for PRODUCTION PROVEN:** live Supermemory ingest on deployed continuity + runtime workers (`SUPERMEMORY_API_KEY`); Customer Zero end-to-end recall trace not yet captured.

## Final certification gate

P0.6 closes only when this statement is supported by **one traceable real journey** (C14):

> A real authenticated user receives real multi-source Business Context, continues durable Work with Twin, approves/delegates through canonical authority, executes via Hermes, independently verifies provider effect, reconciles and persists outcome, refreshes Workbench, leaves, returns, and continues from correct updated context — without cross-tenant leakage, invented truth, invented authority, or manual reconstruction.

Status transition target:

```text
architecture/code/wired  →  production-proven release vertical
```

## Harness commands

```text
node scripts/p0-6-certification-status.mjs          # aggregated posture JSON
node scripts/p0-6-operator-runbook.mjs              # unified gate summary + blockers
node scripts/verify-p0-6-certification.mjs          # local gates (20 pass @ 68bd00b7+)
node scripts/verify-p0-6-certification.mjs --json   # machine-readable report
node scripts/p0-6-preview-deploy-plan.mjs           # ordered deploy commands (no deploy)
node scripts/p0-6-c00-environment-freeze.mjs        # C00 prod worker inventory
node scripts/p0-6-deploy-readiness.mjs              # deploy config readiness
node scripts/p0-6-preflight-hints.mjs             # operator freeze hints
node scripts/p0-6-preflight-field-guide.mjs       # per-field resolution guide
node --test scripts/p0-6-preflight-field-guide.test.mjs
node scripts/p0-6-scaffold-live-evidence.mjs --apply  # C01/C10/C14 trace templates
node scripts/p0-6-verify-operator-artifacts.mjs     # scaffold structural check
node --test scripts/p0-6-scaffold-live-evidence.test.mjs
node --test scripts/p0-6-verify-operator-artifacts.test.mjs
node --test scripts/p0-6-record-live-trace.test.mjs
node scripts/p0-6-record-live-trace.mjs --cert C01 --from <filled.json>
node --test scripts/p0-6-failure-matrix.test.mjs    # failure matrix anchors
node scripts/verify-continuity-proofs.mjs <tenant>  # live D1 (requires wrangler OAuth)
```

## Boundary

- P0.5 remains **closed** — do not reopen unless new authority bypass discovered.
- G32 Hermes→Pipeline platform residual tracked under C06/C07, not P0.5.
- No deployment performed in program open commit.
- Customer Zero live journeys require founder/operator pre-flight population.

## Trace

SPINE-CTX → SPINE-WORK → SPINE-GOV → SPINE-EXEC → SPINE-VERIFY → SPINE-MEM → SPINE-OPS
