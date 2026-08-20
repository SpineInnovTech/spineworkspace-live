# Production Ring Readiness Record

**Status:** Blocked — production deployment is not authorized  
**Reviewed:** 2026-08-21  
**Branch:** `feat/hermes-prod-profile`  
**HEAD:** `64bd305d1`  
**Scope:** Gateway production profile, core Worker bindings, environment isolation, Spine Worker lineage, and release-evidence prerequisites  
**Companions:** [Request Path & Service Wiring](../architecture/REQUEST_PATH_AND_SERVICE_WIRING.md) · [Functional Test Cases](FRONTEND_BACKEND_FUNCTIONAL_TEST_CASES.md)

## 1. Evidence classification

This record distinguishes two same-day execution contexts. A valid query in one context is not erased by a credential failure in another, but neither context may be silently attributed to the other.

| Evidence class | What it establishes | What it cannot establish |
| --- | --- | --- |
| Current checkout and Git history | Source/config state, working-tree changes, commit membership, and historical Worker naming in this repository. | Deployed Worker versions, live bindings, or production behavior. |
| Supplied 2026-08-21 operator session | The operator reports authenticated account inventory, exact Wrangler/API results, resource creation, no-publish preflights, and tests from that session. | Independent reproduction by this Codex runtime or deployed-code lineage without the raw version metadata. |
| Current Codex runtime lookup | `wrangler whoami` was retried from this runtime and returned Cloudflare error `9109`. | That the operator-session token was invalid, that all tokens are invalid, or that the same environment variables were loaded. |
| Provider receipt or runtime trace | Environment-specific behavior when linked to deployment version, actor, route, and correlation evidence. | Unrelated routes, resources, or later account state. |

## 2. Current checkout and commit verification

The checkout is on `feat/hermes-prod-profile` at `64bd305d1`, matching `origin/feat/hermes-prod-profile` at review time.

Commit `64bd305d1` includes the frontend/backend documentation artifacts, but it is not an eight-file-only commit: `git show --stat` reports a broad 780-file consolidation. References to “the eight files” must mean a subset included in that commit, not its complete scope.

The narrower eight-service-path statement is accurate. The commit includes `services/gateway/src/index.ts`, `services/gateway/wrangler.toml`, `services/loader/package.json`, `services/loader/wrangler.toml`, and the Wrangler configs for Schema AI, Store, Task Management, and Telemetry.

The production-ring repairs described by the supplied operator are currently **uncommitted working-tree changes** in these nine paths:

1. `services/agent-registry/wrangler.toml`
2. `services/connector-sync/wrangler.toml`
3. `services/continuity/wrangler.toml`
4. `services/folder-watcher/wrangler.toml`
5. `services/iw-agent-runtime/wrangler.toml`
6. `services/provider-management-mcp/wrangler.toml`
7. `services/task-management/src/scheduler-do.ts`
8. `services/task-management/wrangler.toml`
9. `services/twin-orchestrator/wrangler.toml`

| Item | Current source observation | Status |
| --- | --- | --- |
| Missing service binding guard | Gateway dispatch returns an explicit JSON `503 binding_not_configured` when a service fetcher is absent. | **Source verified** |
| Hub Controller prod binding | `HUB_CONTROLLER` is intentionally omitted; the bare `/api` fallback is documented to return controlled `503`. | **Source verified; deployed behavior unverified** |
| Binding-inheritance repairs | The nine working-tree paths add or correct environment-specific services, Durable Objects, queues, KV, R2, AI, cron, and task scheduling configuration. | **Source verified; uncommitted; no deployment claim** |
| Connector target | `connector-sync` now targets `connector-prod` rather than `integratewise-connector-prod`. | **Source verified; account target reported present** |
| Task-management blockers | The unused self-binding is removed and the DLQ is separated, but the production D1 ID remains empty. | **Source verified; production deploy remains blocked** |
| Signals production profile | `services/signals/wrangler.toml` still lacks `[env.prod]`, carries an invalid non-UUID D1 ID, and has an incomplete queue producer. | **Source verified blocker** |
| Spine target | Gateway prod targets `integratewise-spine-prod`; current `services/spine/wrangler.toml` produces `integratewise-live-prod`. | **Lineage decision required; do not rename or rebind yet** |

### 2.1 Independent local verification in this review

- Wrangler 4.76 production dry-runs from temporary copies bundled all eight repaired services without production configuration warnings.
- Signals failed as described: `[env.prod]` is missing and its queue producer lacks `queue`; its D1 ID is not a UUID.
- Gateway TypeScript validation passed.
- Gateway tests passed: 17 files, 239 of 239 tests.
- The checked-in release validator passed for its defined 11-service core. The repository does not define a canonical 16-service ring, so the operator's “15 of 16” count remains an attributed report until the exact membership and logs are retained.

Successful bundling is not runtime completeness. The repaired test profiles still warn about missing bindings in Agent Registry, Connector Sync, Continuity, Folder Watcher, Provider Management MCP, and Twin Orchestrator; only IW Agent Runtime's tested profile was warning-free. Production configurations also retain shared dev/prod durable resources, an empty Task Management production D1 ID, and `to-be-created-*` Agent Registry IDs. These gaps prevent an isolation or deployability claim.

## 3. Same-day operator-session evidence

The supplied 2026-08-21 handoff reports the following results from a session in which Cloudflare authentication worked:

| Operator-session result | Evidence classification | Consequence |
| --- | --- | --- |
| `wrangler whoami` authenticated and the Workers scripts inventory returned 107 Workers. | Same-day operator evidence; raw output not attached here. | Account inspection was available in that session. |
| `pnpm exec wrangler deployments list --name gateway-prod` returned Cloudflare `10007`: “This Worker does not exist on your account.” | Same-day operator evidence with exact command/result. | `gateway-prod` was absent at query time; recheck immediately before release because account state can change. |
| Both `integratewise-spine-prod` and `integratewise-live-prod` were present. | Same-day operator evidence. | The Gateway target reportedly resolves, but Worker source/version ownership remains unresolved. |
| KV namespaces `MCP_IDEMPOTENCY_PROD`, `TWIN_CACHE_PROD` and queues `connector-sync-prod`, `ops-dlq-prod`, `ops-dlq-prod-parked` were provisioned. | Same-day operator evidence; no deployment. | Resource existence does not prove binding correctness, isolation, or application behavior. |
| D1 and Vectorize creation/list access remained unavailable. | Same-day operator evidence. | Signals, task-management, schema-ai, and cross-environment isolation gates remain open. |
| Gateway typecheck passed, 239 tests passed, and the operator reports zero preflight warnings with 15 of 16 production services building. | Local/no-publish evidence. | Useful readiness evidence, not a release certificate; Signals remains the non-building service. |
| No Worker was deployed. | Operator statement consistent with the handoff. | No runtime state changed through a Worker publish in that session. |

## 4. Current Codex runtime lookup

This Codex runtime retried the read-only identity check on 2026-08-21:

**Action:** `./node_modules/.bin/wrangler whoami`  
**Mutation:** None  
**Result:** Cloudflare API error `9109` — invalid access token.

This result is scoped to this runtime's loaded credential. It does **not** supersede the successful operator-session query and must not be generalized into “the Cloudflare token is invalid.” It does mean this runtime cannot independently refresh the live inventory until it receives the same valid read context or an attached evidence export.

## 5. Spine Worker lineage finding

The two deployed names must be treated as a version-lineage problem, not a cosmetic naming mismatch:

1. Before commit `41e1fee25`, this repository's `services/spine/wrangler.toml` named production `integratewise-spine-prod`.
2. Commit `41e1fee25` renamed that environment to `integratewise-live-prod`.
3. The same commit substantially rewrote `services/spine/src/index.ts` (115 insertions and 692 deletions).
4. Current Gateway production configuration still targets `integratewise-spine-prod`.
5. The operator reports that both Worker names are deployed.

Therefore, the claim that `integratewise-spine-prod` was built from source absent from this repository is **not supported**. Repository history contains a configuration and source revision that produced that name. What remains unknown is the exact commit/content deployed under each live Worker name.

Do not rename, delete, or rebind either Worker until deployment/version metadata, bindings, routes, compatibility settings, and behavior are compared against the pre-`41e1fee25` and current source revisions.

Additional source-verified release gaps reinforce that freeze:

- no current in-repository binding or route targets `integratewise-live-prod`;
- MCP Pool independently targets the base `integratewise-spine` name, creating a third lineage;
- the guarded core release list, manual Worker workflow, change detector, and single-Worker wrapper do not include Spine;
- cleanup automation's explicit keep set names only the base `integratewise-spine`, not either production alias;
- the Spine Wrangler comment names `FORTRESS_DATABASE_URL`, while current Neon code reads `DATABASE_URL`.

These are source findings, not proof of live routes, traffic, secrets, or cleanup eligibility. They require explicit release and operations controls before any production action.

## 6. Known production gates

| Gate | Current evidence | Required evidence to close |
| --- | --- | --- |
| Gateway production deployment | Operator-session query returned `10007`; `gateway-prod` was absent at query time. | Approved immutable release ref, successful test release, production deployment record, and authenticated route trace. |
| Gateway service targets | Source repairs exist and the operator reports zero preflight warnings. | Target inventory tied to current versions plus test-environment route probes. |
| Production-ring changes | Nine repair paths are modified but uncommitted. | Focused review, commit/PR lineage, clean no-publish preflight, and test evidence. |
| Spine target/source authority | Both aliases reportedly exist; Git history proves both names were produced by this repo at different revisions. | Worker version metadata/content lineage and safe contract/health comparison before a canonical alias decision. |
| D1 isolation | Production D1 IDs are missing, invalid, or shared in several configs; operator lacked D1 permission. | D1 inventory, approved IDs, migrations, and cross-environment marker test (`FWB-082`, `FWB-084`). |
| Vectorize readiness | Schema-AI indexes remain unverified and the operator lacked Vectorize permission. | Index inventory, ownership, environment isolation, and query smoke test. |
| Signals deployability | Profile, D1 ID, and queue producer remain invalid. | Correct profile, provisioned D1/Vectorize resources, clean preflight, and test deployment evidence. |
| Guarded Spine release/cleanup ownership | Current guarded release paths omit Spine, and cleanup protection does not explicitly name its production aliases. | Add an owned release path, target-to-source validation, explicit cleanup protection, CODEOWNER/reviewer, and rollback evidence. |
| Pages/BFF compatibility | CI deploys `apps/web/out` while Workbench uses route handlers. | `FWB-083` build artifact and deployed route proof. |
| Provider action completion | Not tested in this review. | `FWB-041` through `FWB-049` evidence bundle. |

## 7. Required sequence

1. Preserve both deployed Spine Workers and capture their versions, creation/deployment timestamps, bindings, routes, compatibility settings, and source/content identifiers.
2. Compare those versions with the pre-`41e1fee25` Spine revision and current `feat/hermes-prod-profile` source; run read-only health/schema probes where authorized.
3. Decide which Worker implements the intended canonical Spine contract. Record migration/rollback implications before changing the Gateway binding.
4. Review and commit the nine production-ring repairs as a focused change; do not hide them inside unrelated documentation or consolidation work.
5. Obtain D1 and Vectorize read/provision authority through the release owner, then repair Signals and the remaining environment-isolation gaps.
6. Re-run no-publish preflights and the focused regression suite from the immutable candidate commit.
7. Release to test, capture route/binding/state evidence, and close `FWB-080` through `FWB-087` as applicable.
8. Require explicit production approval before any publish, rebind, provisioning mutation, or deletion.

## 8. Correction matrix

| Previous statement | Decision | Corrected position |
| --- | --- | --- |
| The failed token made account state wholly unverifiable. | **ADAPT** | It made account state unverifiable from that runtime. The supplied same-day operator session subsequently authenticated and queried the account. |
| `gateway-prod` deployment state was only historical. | **ADAPT** | The operator-session `10007` result verifies absence at that query time; refresh before release because account state can drift. |
| `integratewise-spine-prod` may be built from source outside this repository. | **DELETE** | Git history proves this repository produced that Worker name before `41e1fee25`; the deployed revision remains unknown. |
| Align the two Spine names as a configuration repair. | **SPLIT** | First determine deployed version/contract lineage; only then decide canonical naming, migration, binding, and retirement. |
| No provisioning occurred. | **SPLIT** | The earlier documentation-review session provisioned nothing; the later operator session reports two KV namespaces and three queues provisioned, with no Worker deployment. |
| Production readiness remains blocked. | **KEEP** | Signals, D1/Vectorize permissions/resources, environment isolation, committed lineage, test release, and end-to-end runtime evidence remain open. |

## 9. Explicitly prohibited conclusions

- Do not describe the current runtime's `9109` as proof that the operator-session token was invalid.
- Do not describe `gateway-prod` as deployed; the latest supplied live query found it absent. Recheck before release.
- Do not claim either deployed Spine Worker contains current repository source without version/content evidence.
- Do not claim `integratewise-spine-prod` has no repository source lineage.
- Do not rename, delete, or redirect either Spine Worker during documentation reconciliation.
- Do not claim D1/KV/Queue/Vectorize isolation from configuration or resource names alone.
- Do not treat a typecheck, test count, preflight, or generated config as a release certificate.
