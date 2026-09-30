# Release Evidence Manifest — Runtime Canon Conformance

**Requirement:** RCC-BASE-01 (Requirement 1 — Exact Git-to-Runtime Baseline)
**Task:** 1.1
**Classification:** EVIDENCE ARTIFACT — not canon, not an architecture change.
**Sanitization:** binding **names** only. No secret values, tokens, connection strings, or account identifiers appear in this document or in `release-evidence-manifest.json`.

---

## 1. Baseline verdict

> **BOUNDARY STATUS: `BLOCKED`.**
> The audited Git SHA is exact and reproducible. The **deployed artifact cannot be mapped to it** from this session: no deployment SHA, artifact digest, environment name, deploy timestamp, or operator identity is obtainable without deployment-platform credentials, which are not present here.
>
> Per RCC-BASE-01 AC3, every requirement that depends on this baseline is therefore capped at **`UNVERIFIED`**, and no boundary may be marked `PASS` on runtime grounds until the mapping is produced. This is the same verdict the prior survey reached (`docs/canonical/PHASE-1-RUNTIME-INVENTORY-EVIDENCE-2026-09-11.md`, *Deployment SHA: UNVERIFIED*), re-derived independently at this SHA rather than inherited from it.

Static and code-present evidence below **is** attributable to the audited SHA and is valid at that rung of the ladder — and only that rung.

## 2. Audited Git baseline

| Field | Value |
|---|---|
| Repository | `spineworkspace/spineworkspace-live` |
| Remote | `git@github.com:spineworkspace/spineworkspace-live.git` |
| Audited commit SHA | `afd76e63b2e1bd91316a890e3b7243fe184659c4` |
| Short SHA | `afd76e63` |
| Source-tree hash | `b3067ad02a224c62d5bed67eb8d889e3eb35aba0` |
| Commit timestamp | `2026-09-12T03:06:54+05:30` |
| Commit subject | `Merge pull request #169 from spineworkspace/docs/account-follow-up-certification` |
| Branch audited from | `spec/runtime-canon-conformance` (branched from `origin/main` at the SHA above) |
| `origin/main` at audit time | `afd76e63b2e1bd91316a890e3b7243fe184659c4` (identical — no divergence) |
| Working tree at audit start | clean |

The conformance work recorded in this spec is authored **after** this SHA. It must not be represented as evidence contained in the commit.

## 3. Deployed artifact — **UNVERIFIED / BLOCKED**

| Field | Value | Basis |
|---|---|---|
| Deployment SHA | **UNVERIFIED** | No deployment-platform credential or API access in this session. |
| Build/package artifact identity | **UNVERIFIED** | No build artifact produced or retrieved at this SHA. |
| Artifact digest | **UNVERIFIED** | Follows from the above. |
| Environment name / region | **UNVERIFIED** | No named environment reachable. |
| Deploy timestamp | **UNVERIFIED** | — |
| Operator identity | **UNVERIFIED** | — |
| Deployed service versions | **UNVERIFIED** | Declared topology is known (§4); what is *running* is not. |

**Consequence (RCC-BASE-01 AC3).** `RCC-BASE-01` is `BLOCKED`. Every requirement listing `runtime-live probe` as a verification method is capped at `UNVERIFIED` until a deployment SHA is produced and shown to equal `afd76e63…`.

**To lift the block**, capture at the deployment platform, for the named environment:
deployment id → deployed SHA → artifact digest → deploy timestamp → operator → per-service version;
then show `deployed SHA == afd76e63b2e1bd91316a890e3b7243fe184659c4`.

## 4. Declared deployment topology (Code present, at the audited SHA)

39 services declare a `wrangler.toml`. This is the **declared** topology read from source — not proof any of it is deployed.

| Service | Worker name | Routes | D1 | KV | R2 | Queues | Service bindings |
|---|---|---:|---:|---:|---:|---:|---:|
| admin | spineworkspace-admin | 0 | 0 | 0 | 0 | 0 | 0 |
| agent-registry | spineworkspace-agent-registry | 0 | 0 | 0 | 0 | 0 | 1 |
| ai-provider-mcp | spineworkspace-ai-provider-mcp | 0 | 0 | 0 | 0 | 0 | 0 |
| billing | spineworkspace-billing | 0 | 0 | 1 | 0 | 0 | 0 |
| capability | spineworkspace-capability-worker | 0 | 1 | 0 | 0 | 0 | 0 |
| connector | connector | 0 | 1 | 2 | 1 | 2 | 6 |
| connector-sync | spineworkspace-connector-sync | 0 | 1 | 1 | 0 | 2 | 1 |
| context | spineworkspace-context-worker | 0 | 1 | 0 | 0 | 0 | 0 |
| context-fetch | spineworkspace-context-fetch | 0 | 1 | 2 | 0 | 0 | 0 |
| continuity | continuity | 0 | 1 | 0 | 1 | 2 | 2 |
| core-engine | spineworkspace-core-engine | 0 | 1 | 0 | 0 | 0 | 0 |
| folder-watcher | spineworkspace-folder-watcher | 1 | 1 | 0 | 0 | 1 | 0 |
| gateway | gateway | 3 | 1 | 6 | 0 | 0 | 30 |
| govern | spineworkspace-govern-worker | 0 | 1 | 0 | 0 | 0 | 0 |
| hermes | spineworkspace-hermes | 0 | 0 | 2 | 0 | 2 | 10 |
| huggingface-inference | spineworkspace-huggingface-inference | 0 | 0 | 0 | 0 | 0 | 0 |
| integration-management-mcp | spineworkspace-integration-management-mcp | 0 | 0 | 0 | 0 | 0 | 0 |
| intelligence | intelligence | 3 | 1 | 0 | 1 | 8 | 4 |
| iw-agent-runtime | iw-agent-runtime | 0 | 1 | 1 | 1 | 0 | 5 |
| knowledge | knowledge | 0 | 1 | 1 | 1 | 3 | 3 |
| loader | spineworkspace-loader | 0 | 1 | 1 | 0 | 1 | 2 |
| marketplace-installation | spineworkspace-marketplace-installation | 0 | 0 | 0 | 0 | 0 | 0 |
| mcp-connector | spineworkspace-mcp-connector | 3 | 1 | 1 | 0 | 2 | 6 |
| mcp-pool | spineworkspace-mcp-pool | 0 | 0 | 0 | 0 | 0 | 4 |
| normalizer | spineworkspace-normalizer-worker | 0 | 1 | 0 | 0 | 0 | 0 |
| pipeline | spineworkspace-pipeline | 3 | 2 | 5 | 0 | 10 | 3 |
| projection | spineworkspace-projection-worker | 0 | 1 | 0 | 0 | 0 | 0 |
| provider-management-mcp | spineworkspace-provider-management-mcp | 1 | 0 | 0 | 0 | 0 | 0 |
| schema-ai | spineworkspace-schema-ai | 0 | 0 | 0 | 0 | 0 | 0 |
| signals | spineworkspace-signals | 1 | 1 | 0 | 0 | 2 | 0 |
| spine | spineworkspace-live | 0 | 1 | 0 | 0 | 0 | 0 |
| store | spineworkspace-store | 0 | 0 | 0 | 1 | 0 | 0 |
| task-management | spineworkspace-task-management | 0 | 1 | 0 | 0 | 2 | 2 |
| telemetry | spineworkspace-telemetry | 0 | 1 | 0 | 0 | 0 | 0 |
| tenants | spineworkspace-tenants | 0 | 1 | 2 | 0 | 0 | 1 |
| twin-orchestrator | twin-orchestrator | 3 | 1 | 1 | 0 | 0 | 5 |
| vercel-mcp | spineworkspace-vercel-mcp | 0 | 0 | 0 | 0 | 0 | 0 |
| webhook-ingress | spineworkspace-webhook-ingress | 1 | 0 | 1 | 0 | 1 | 4 |
| workflow | workflow | 0 | 2 | 2 | 0 | 1 | 6 |

**Observation for RCC-AUTH-01.** `gateway` holds 30 service bindings and 3 routes — consistent with it being the single trust boundary the canon requires. Whether scope is actually *derived* there rather than *trusted from headers* is a Phase-1 inspection, not a topology fact.

## 5. Binding inventory — names only

Names as declared in `services/*/wrangler.toml`. **No values.** Names containing `SECRET`, `KEY`, or `TOKEN` are listed because the *name* is inventory; their values are never captured here (INV-07).

```text
ACCELERATOR_QUEUE ACT ACT_QUEUE ADMIN AGENT_COLONY AGENT_REGISTRY AGENT_RUNTIME AI AI_SEARCH
ANALYTICS_DB APPROVAL_SIGNING_SECRET ASANA_CLIENT_ID ASANA_CLIENT_SECRET BFF BILLING CACHE
CACHE_DB CANONICAL_SPINE_DB CONNECTION_META CONNECTOR CONNECTOR_STATUS CONNECTOR_SYNC
CONTEXT_CACHE CONTINUITY D1 DATABASE_URL DB DESCOPE_MANAGEMENT_KEY DLQ DLQ_QUEUE EDGE_DB
EXECUTION_META FILES FOLDER_WATCHER FORTRESS_DATABASE_AUTH_TOKEN FORTRESS_DATABASE_URL
GITHUB_CLIENT_ID GITHUB_CLIENT_SECRET GITHUB_TOKEN GOOGLE_API_KEY GOOGLE_CLIENT_ID
GOOGLE_CLIENT_SECRET GOVERN HERMES HUBSPOT_CLIENT_ID HUBSPOT_CLIENT_SECRET HUB_CONTROLLER
INTEGRATION_MANAGEMENT INTEGRATION_MANAGEMENT_MCP INTELLIGENCE INTELLIGENCE_ACT_QUEUE
INTELLIGENCE_QUEUE INTERCOM_CLIENT_ID INTERCOM_CLIENT_SECRET IQ_HUB JIRA_CLIENT_ID
JIRA_CLIENT_SECRET KNOWLEDGE KNOWLEDGE_QUEUE KV_CACHE LINEAR_CLIENT_ID LINEAR_CLIENT_SECRET
LOADER LOGS_DB MARKETPLACE_INSTALLATION MCP MCP_CONNECTOR MCP_IDEMPOTENCY MCP_POOL
MEMORY_PROMOTE METRICS NOTION_CLIENT_ID NOTION_CLIENT_SECRET OAUTH_STATE_KV OPENAI_API_KEY
OPENCODE_API_KEY OPENROUTER_API_KEY OPS_DLQ_QUEUE OUTCOMES_QUEUE PIPELINE PIPELINE_QUEUE
PROVIDER_MANAGEMENT PROVIDER_MANAGEMENT_MCP RATE_LIMIT RATE_LIMITS SALESFORCE_CLIENT_ID
SALESFORCE_CLIENT_SECRET SCHEMA_AI SCHEMA_CACHE SCHEMA_DB SCHEMA_INDEX SERVICE_SECRET SESSIONS
SIGNALS SIGNALS_ANALYTICS SIGNALS_DB SIGNAL_CACHE SIGNAL_QUEUE SLACK_CLIENT_ID
SLACK_CLIENT_SECRET SPINE SPINE_CACHE_DB STATE STORE STRIPE_CLIENT_ID STRIPE_CLIENT_SECRET
SYNC_QUEUE TASKS_QUEUE TASK_DB TASK_MANAGEMENT TELEMETRY TENANTS THINK TOKEN_ENCRYPTION_KEY
TRIAGE_WORKFLOW TWIN_ORCHESTRATOR VECTORIZE VECTORIZE_INDEX VERCEL_MCP VERCEL_TOKEN VIEW_CACHE
WEBHOOK_INGRESS WEBHOOK_REPLAY WORKFLOW XAI_API_KEY ZENDESK_CLIENT_ID ZENDESK_CLIENT_SECRET
ZOHO_CRM_CLIENT_ID ZOHO_CRM_CLIENT_SECRET
```

## 6. Migrations declared at this SHA

| Store | Migration files |
|---|---:|
| Primary (`sql-migrations/*.sql`) | 96 |
| D1 (`sql-migrations/d1/*.sql`) | 13 |

**Applied** migration versions per environment: **UNVERIFIED** (requires database access). Declared ≠ applied.

## 7. Mocked / simulated / demo / fallback / local-only paths in certification scope

RCC-BASE-01 AC4 requires these be classified, because critical behaviour resting on simulation holds posture at Controlled Beta regardless of other evidence.

| Path | Classification | Evidence |
|---|---|---|
| `services/conformance` static INV-* checks for the router/catalog | **local-only** | `services/conformance/src/lib/sources.ts` resolves `IW_REPO_ROOT`/`~/Github` and reads **sibling repositories** (`spineworkspace-agent-platform`, `spineworkspace-model-fabric`), not this repo. On a machine without them the checks `describe.skip` and report as skipped, not passed. |
| `services/conformance` live probes | **disabled by default** | `live.test.ts` runs only under `CONFORMANCE_LIVE=1`; unset in this session, so all live evidence is absent, not passing. |
| Mock/simulated adapters on execution paths | **none detected** | GATE-11 scan over `services/hermes`, `services/connector`, `packages/adapters`, `packages/connectors` returns zero hits at this SHA. |
| Fixture/demo entities in projection | **none detected** | GATE-02 scan over `services/projection`, `packages/projection-engine`, `packages/workbenches` returns zero hits. |
| Simulated discovery (timer / hard-coded count) | **none detected** | GATE-02 discovery scan over `services/mcp-pool`, `services/connector`, `packages/host-platform-connector` returns zero hits. |

The three "none detected" rows are **negative static evidence at this SHA only**. The absence of a known violation is not a pass (`spineworkspace-runtime-conformance.md`, *Mandatory conformance gates*).

## 8. Evidence-source discipline applied

- No claim in this manifest inherits evidence from another SHA, repository, deployment, or environment (RCC-BASE-01 AC5).
- `docs/canonical/PHASE-1-RUNTIME-INVENTORY-EVIDENCE-2026-09-11.md` describes SHA `d4203ef…`, which is **not** the audited SHA. It is cited here only as prior art whose *conclusion* was independently re-derived; none of its findings are imported as evidence for `afd76e63…`.
- Config versions (policy, capability catalog, connector, provider configuration): **UNVERIFIED** — these are runtime-resolved and unreadable without a deployed environment.

## 9. Evidence status

| Field | Value |
|---|---|
| **Evidence status** | `Code present` (rung 2 of 5) — plus `Statically verified` for the checks in `phase-0-baseline.md`. |
| **Verification** | `BLOCKED` |
| **Blocker** | Deployment SHA cannot be mapped to the audited Git SHA from this session. |
| **Release posture** | `Customer Zero / Controlled Beta` — unchanged, and cannot advance while this boundary is `BLOCKED`. |
