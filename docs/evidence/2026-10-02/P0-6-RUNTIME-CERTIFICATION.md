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
| **C00** | Environment freeze | **Pending** | PASS | — | — | — |
| **C01** | Multi-source Business Context (G21) | **Blocked** (pre-flight) | PASS | PARTIAL | — | — |
| **C02** | Goal/KPI projection truth (P0.1 residual) | **Pending** | PASS | PASS | PARTIAL | — |
| **C03** | Bounded active context (G08) | **Pending** | PASS | PASS | — | — |
| **C04** | Human/Twin continuity (G43) | **Pending** | PASS | PASS | — | — |
| **C05** | Governed consequential action | **Pending** | PASS | PASS | — | — |
| **C06** | Verified external effect (G31/G32) | **Pending** | PASS | PASS | PARTIAL | — |
| **C07** | Durable outcome propagation (P0.3) | **Pending** | PASS | PASS | — | — |
| **C08** | Failure/recovery (P0.3) | **Pending** | PASS | PARTIAL | — | — |
| **C09** | Cross-tenant negative (P0.2/P0.5) | **Pending** | PASS | PASS | — | — |
| **C10** | External host (G42) | **Pending** | PASS | PARTIAL | — | — |
| **C11** | Dependency/readiness | **In progress** | PASS | **FAIL** | — | — |
| **C12** | CI/build/migration @ release SHA | **In progress** | PASS | PASS | — | — |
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
C11-gateway-bindings-inventory         KNOWN_FAIL (2/23 default; CONTEXT_FETCH missing all envs)
C12-architecture-boundaries            KNOWN_FAIL (R18 pre-existing terminology — not P0.6 regression)
```

**C12 WIRED:** PASS at P0 regression slice (80 tests).  
**C12 PRODUCTION PROVEN:** Pending full turbo/CI at release SHA on deployment estate.

### C11 blocker detail

`verify-gateway-bindings.mjs` reports missing service bindings including `CONTEXT_FETCH`, `PROJECTION_AUTHORITY` across environments. Live dev gateway `/health/ready` returns `503 binding_not_configured`. This is a **release-critical readiness gap** for PRODUCTION PROVEN — not a reason to reopen P0.5.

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

Gates: `C13-supermemory-grounding-bridge`, `C13-continuity-historical-recall`, `C13-twin-historical-recall`, `C13-failure-matrix-contract`, `C14-preflight-validate`, `C11-agent-runtime-bindings` in `verify-p0-6-certification.mjs`. Operator harness: `node scripts/p0-6-c14-harness.mjs`. Non-vendor freeze scaffold: `node scripts/p0-6-preflight-scaffold.mjs --apply`.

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
node scripts/verify-p0-6-certification.mjs          # local C12 + C11 inventory
node scripts/verify-p0-6-certification.mjs --json   # machine-readable report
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
