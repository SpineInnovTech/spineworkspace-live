# Production Ring Readiness Record

**Status:** Blocked — production deployment is not authorized  
**Reviewed:** 2026-08-21  
**Branch:** `feat/hermes-prod-profile`  
**HEAD:** `5b5f7fd8ca043e6569108b253c03e7771b524541`<br>
**Scope:** Gateway production profile, core Worker bindings, environment isolation, Spine Worker lineage, and release-evidence prerequisites  
**Companions:** [Request Path & Service Wiring](../architecture/REQUEST_PATH_AND_SERVICE_WIRING.md) · [Functional Test Cases](FRONTEND_BACKEND_FUNCTIONAL_TEST_CASES.md)

## 1. Evidence classification

This record distinguishes two same-day execution contexts. A valid query in one context is not erased by a credential failure in another, but neither context may be silently attributed to the other.

| Evidence class | What it establishes | What it cannot establish |
| --- | --- | --- |
| Current checkout and Git history | Source/config state, working-tree changes, commit membership, and historical Worker naming in this repository. | Deployed Worker versions, live bindings, or production behavior. |
| Supplied 2026-08-21 operator session | The operator reports authenticated account inventory, exact Wrangler/API results, resource creation, no-publish preflights, and tests from that session. | Independent reproduction by this Codex runtime or deployed-code lineage without the raw version metadata. |
| Earlier Codex runtime lookup | `wrangler whoami` was retried from that runtime and returned Cloudflare error `9109`. | That the operator-session token was invalid, that all tokens are invalid, or that the same environment variables were loaded. |
| Provider receipt or runtime trace | Environment-specific behavior when linked to deployment version, actor, route, and correlation evidence. | Unrelated routes, resources, or later account state. |

## 2. Current checkout and commit verification

The checkout is on `feat/hermes-prod-profile` at `5b5f7fd8ca043e6569108b253c03e7771b524541`, matching `origin/feat/hermes-prod-profile`. The worktree was clean at the cited post-commit recheck. While this documentation reconciliation was in progress, a subsequent uncommitted delta appeared in Agent Registry, Signals, Spine, and Task Management configuration, Signals dependency metadata, and the lockfile. Those changes are preserved and classified separately below; they are not part of `5b5f7fd8`, the original 20-command evidence run, or any deployment claim. This record was introduced by `3a203764e` and was not updated by `5b5f7fd8`, so its earlier working-tree statements are historical rather than current.

Commit `64bd305d1` includes the frontend/backend documentation artifacts, but it is not an eight-file-only commit. Git reports 780 changed paths, 4,376 insertions, and 237,454 deletions. Name-status evidence records 740 deleted Markdown paths under `docs/`, not 478. References to “the eight files” therefore identify only a service-path subset of the consolidation.

The narrower eight-service-path statement is accurate. The commit includes `services/gateway/src/index.ts`, `services/gateway/wrangler.toml`, `services/loader/package.json`, `services/loader/wrangler.toml`, and the Wrangler configs for Schema AI, Store, Task Management, and Telemetry.

Commit `3a203764e` committed the production-ring repairs in the following nine service paths. The path list is accurate, but the commit also contains 19 other paths: 13 documentation files, five `packages/spine-network` files, and one root document. It is a 28-file mixed-scope commit rather than a focused nine-path repair commit:

1. `services/agent-registry/wrangler.toml`
2. `services/connector-sync/wrangler.toml`
3. `services/continuity/wrangler.toml`
4. `services/folder-watcher/wrangler.toml`
5. `services/iw-agent-runtime/wrangler.toml`
6. `services/provider-management-mcp/wrangler.toml`
7. `services/task-management/src/scheduler-do.ts`
8. `services/task-management/wrangler.toml`
9. `services/twin-orchestrator/wrangler.toml`

Commit `5b5f7fd8` then added test-profile binding corrections to seven Wrangler files and corrected the `iw-spine-network` package CLI path. The seven Worker configurations are Agent Registry, Connector Sync, Continuity, Folder Watcher, Provider Management MCP, Task Management, and Twin Orchestrator. No continuation was present at the cited clean recheck. The later uncommitted delta now proposes additional D1 IDs for Agent Registry and Task Management, canonical Signals profiles/resources, and a Spine production-name change. It must be reviewed as a distinct candidate change.

| Item | Current source observation | Status |
| --- | --- | --- |
| Missing service binding guard | Gateway dispatch returns an explicit JSON `503 binding_not_configured` when a service fetcher is absent. | **Source verified** |
| Hub Controller prod binding | `HUB_CONTROLLER` is intentionally omitted; the bare `/api` fallback is documented to return controlled `503`. | **Source verified; deployed behavior unverified** |
| Binding-inheritance repairs | Production named-environment repairs are committed in `3a203764e`; seven corresponding test-profile corrections are committed in `5b5f7fd8`. | **Source verified and committed; no deployment claim** |
| Connector target | `connector-sync` now targets `connector-prod` rather than `integratewise-connector-prod`. | **Source verified; account target reported present** |
| Agent Registry candidate remediation | The later uncommitted diff replaces dev/test placeholders with UUID-shaped IDs, but dev and prod now reference the same exact D1 UUID. | **Uncommitted/preflight only; configuration-level isolation blocker** |
| Task-management blockers | At committed HEAD, both test and production D1 IDs are empty. The later uncommitted diff supplies UUID-shaped IDs and bundles locally, but their account existence, ownership, migrations, and isolation are unverified. | **Uncommitted/preflight only; test and production deploys remain blocked** |
| Signals canonical profiles | At committed HEAD, Signals lacks `[env.test]` and `[env.prod]`, carries a non-UUID D1 ID, and has an incomplete queue producer. The later uncommitted diff adds canonical profiles, UUID-shaped D1 IDs, and named queues; both profiles bundle locally. Its retained `[env.production]` dry-run warns that D1/Queues/Analytics are not inherited and reports no bindings. | **Uncommitted/preflight only; provider and test-release evidence required** |
| Spine target | Gateway test/prod target `integratewise-spine-test`/`integratewise-spine-prod`; committed Spine source produces `integratewise-live-test`/`integratewise-live-prod`. The later uncommitted diff renames only the prod Worker back to `integratewise-spine-prod`. | **Unapproved lineage-sensitive change; do not deploy, rename, or rebind** |

### 2.1 Independent local verification in this review

The following checks were re-run from the clean `5b5f7fd8` checkout. They made no provider calls and published no Worker:

- Wrangler 4.76 no-publish dry-runs completed for both `test` and `prod` across Agent Registry, Connector Sync, Continuity, Folder Watcher, IW Agent Runtime, Provider Management MCP, Task Management, Twin Orchestrator, Schema AI, and Gateway. All 20 commands exited `0` with no Wrangler `WARNING` or `ERROR` output.
- The checked-in configuration-only release validator passed for both profiles across its explicitly defined 11-service core: Pipeline, Connector, MCP Connector, Connector Sync, Knowledge, Continuity, Intelligence, IW Agent Runtime, Hermes, Workflow, and Gateway.
- Direct Gateway TypeScript validation passed.
- Direct Gateway tests passed: 17 files, 239 of 239 tests.
- Signals failed for both canonical profiles: it has only `[env.production]`, its queue producer lacks `queue`, and its D1 identifier is not a UUID.
- Loader, Store, and Telemetry each failed `--env test` because none defines `[env.test]`; their named pre-production profile remains `[env.staging]`. MCP Pool also has no `[env.test]`. Gateway test nevertheless binds `integratewise-loader-test`, `integratewise-store-test`, `integratewise-telemetry-test`, and `integratewise-mcp-pool-test`.

After that immutable-HEAD run, the later uncommitted configuration appeared. Eight additional no-publish dry-runs were executed against the preserved working tree. Seven canonical checks—Agent Registry test; Task Management test/prod; Signals test/prod; and Spine test/prod—exited `0` without Wrangler `WARNING` or `ERROR` output. The eighth check, Signals `--env production`, exited `0` but warned that D1, Queue, and Analytics bindings are not inherited and reported `No bindings found`. The direct Signals TypeScript check exited `0`; Signals has no configured test script. These checks prove only that the candidate source typechecks/bundles on the exercised paths. They do not verify the new D1 IDs or Queue names in the Cloudflare account, approve the Spine alias change, establish environment isolation, or supersede the clean-HEAD evidence above.

The repository does not define a canonical 16-service ring. The operator clarified that “16” counted unresolvable `gateway-prod` target bindings in a separate check, not services in a release ring. That observation must be retained as a target-inventory result rather than reported as “15 of 16 services.”

Successful bundling is not runtime completeness or resource isolation. At committed HEAD, static source contains these blockers:

- Agent Registry test uses a `to-be-created-*` D1 identifier.
- Task Management test and production D1 identifiers are empty.
- Schema AI test and production D1/Vectorize targets, and its production KV target, remain `to-be-created-*` placeholders.
- Twin Orchestrator test and production share the same D1 and Vectorize targets; Folder Watcher and Knowledge also share Vectorize target names across test and production.
- IW Agent Runtime's test profile contains a literal JWT secret value in versioned Wrangler configuration. The value is intentionally not reproduced here; it must be treated as exposed, removed from source, and rotated through the approved secret path before a test release.

The uncommitted delta replaces the Agent Registry test placeholder and the Task Management empty IDs with UUID-shaped values and repairs the canonical Signals profiles syntactically. Because no current provider inventory was performed, those values remain unverified target claims rather than release evidence. The Agent Registry candidate also makes dev and prod reference the same exact D1 UUID, which is a configuration-level non-isolation defect. Schema AI placeholders, other exact shared D1/Vectorize targets, the versioned secret, the incomplete legacy Signals alias, and missing Loader/Store/Telemetry/MCP Pool test profiles remain unchanged. These conditions are accepted by a Wrangler dry-run or fall outside the guarded 11-service list, so a zero-warning result cannot close them.

## 3. Same-day operator-session evidence

The supplied 2026-08-21 handoff reports the following results from a session in which Cloudflare authentication worked:

| Operator-session result | Evidence classification | Consequence |
| --- | --- | --- |
| `wrangler whoami` authenticated and the Workers scripts inventory returned 107 Workers. | Same-day operator evidence; raw output not attached here. | Account inspection was available in that session. |
| `pnpm exec wrangler deployments list --name gateway-prod` returned Cloudflare `10007`: “This Worker does not exist on your account.” | Same-day operator evidence with exact command/result. | `gateway-prod` was absent at query time; recheck immediately before release because account state can change. |
| Both `integratewise-spine-prod` and `integratewise-live-prod` were present. | Same-day operator evidence. | The Gateway target reportedly resolves, but Worker source/version ownership remains unresolved. |
| KV namespaces `MCP_IDEMPOTENCY_PROD`, `TWIN_CACHE_PROD` and queues `connector-sync-prod`, `ops-dlq-prod`, `ops-dlq-prod-parked` were provisioned. | Same-day operator evidence; no deployment. | Resource existence does not prove binding correctness, isolation, or application behavior. |
| D1 and Vectorize creation/list access remained unavailable. | Same-day operator evidence. | Signals, task-management, schema-ai, and cross-environment isolation gates remain open. |
| Gateway typecheck passed, 239 tests passed, and the operator reports zero configuration warnings for test and production preflights across the named repaired services, Schema AI, and Gateway. | Local/no-publish operator evidence; independently reproduced in §2.1 at current HEAD. | Useful source/configuration evidence, not a deployment, target-existence, isolation, or release certificate. |
| The operator clarified that “16” counted unresolvable `gateway-prod` target bindings, not members of a production service ring. | Same-day operator target-resolution evidence; raw binding/target inventory is not attached here. | The guarded release core remains 11 services; target failures must be tracked individually rather than summarized as “15 of 16 services.” |
| No Worker was deployed. | Operator statement consistent with the handoff. | No runtime state changed through a Worker publish in that session. |

## 4. Earlier Codex runtime lookup

An earlier Codex runtime retried the read-only identity check on 2026-08-21:

**Action:** `./node_modules/.bin/wrangler whoami`  
**Mutation:** None  
**Result:** Cloudflare API error `9109` — invalid access token.

This result is scoped to that runtime's loaded credential. It does **not** supersede the successful operator-session query and must not be generalized into “the Cloudflare token is invalid.” No live inventory query was attempted during the current documentation reconciliation.

## 5. Spine Worker lineage finding

The two operator-reported production names must be treated as a version-lineage problem, not a cosmetic naming mismatch:

1. Before commit `41e1fee25`, this repository's `services/spine/wrangler.toml` named production `integratewise-spine-prod`.
2. Commit `41e1fee25` renamed that environment to `integratewise-live-prod`.
3. The same commit substantially rewrote `services/spine/src/index.ts` (115 insertions and 692 deletions).
4. Current Gateway production configuration still targets `integratewise-spine-prod`, while Gateway test targets `integratewise-spine-test`; committed Spine configuration at `5b5f7fd8` still publishes the `integratewise-live-*` naming family.
5. MCP Pool independently binds the base `integratewise-spine` alias at top level and in its dev/prod blocks; it has no `[env.test]`. This is a third target name in the older naming family, not proof of a third code lineage.
6. The operator reports that both production Worker names are deployed.
7. A later uncommitted Wrangler edit changes the Spine prod name back to `integratewise-spine-prod` and includes an evidence claim in comments, but no raw account inventory or version metadata was attached to this reconciliation. That edit is not an approved lineage decision and must not be published.

Therefore, the claim that `integratewise-spine-prod` was built from source absent from this repository is **not supported**. Repository history contains a configuration and source revision that produced that name. What remains unknown is the exact commit/content deployed under each live Worker name.

Do not rename, delete, or rebind the production or test aliases until deployment/version metadata, bindings, routes, compatibility settings, and behavior are compared against the pre-`41e1fee25` and current source revisions.

Additional source-verified release gaps reinforce that freeze:

- no current Gateway or MCP Pool binding targets an `integratewise-live*` name;
- Gateway test still targets the older `integratewise-spine-test` alias, while current Spine source would publish `integratewise-live-test`;
- MCP Pool independently targets the base `integratewise-spine` alias; whether that target exists in the account and, if so, its deployed version are unknown;
- the guarded core release list, manual Worker workflow, and single-Worker wrapper do not include Spine; the separate change detector also omits Spine but appears unwired to current workflows;
- cleanup automation's explicit keep set names only the base `integratewise-spine`, not either production alias; despite a comment claiming unknown Workers are skipped, confirmed execution with `confirm=DELETE` and `dry_run=false` would delete every non-kept Worker without a custom-domain attachment;
- the Spine Wrangler comment names `FORTRESS_DATABASE_URL`, current Neon code reads `DATABASE_URL`, and the secret-setup script provisions `NEON_CONNECTION_STRING`;
- an unwired raw direct-deploy script includes Spine but has no production confirmation guard. It is not referenced by current package scripts or workflows and must not be treated as an authorized release path.

These are source findings, not proof of live routes, traffic, secrets, or cleanup eligibility. They require explicit release and operations controls before any production action.

## 6. Known production gates

| Gate | Current evidence | Required evidence to close |
| --- | --- | --- |
| Gateway production deployment | Operator-session query returned `10007`; `gateway-prod` was absent at query time. | Approved immutable release ref, successful test release, production deployment record, and authenticated route trace. |
| Gateway service targets | Production and test configuration repairs are committed in `3a203764e` and `5b5f7fd8`; local preflights are warning-free, but the operator separately reported 16 unresolvable `gateway-prod` target bindings. | Retain the exact binding/target inventory, tie every target to an account Worker version, and run test-environment route probes. |
| Production-ring changes | The nine production repair paths were committed in mixed-scope commit `3a203764e`; seven test-profile corrections were committed in `5b5f7fd8`. A later uncommitted delta now changes Agent Registry, Signals, Spine, and Task Management configuration plus Signals dependency metadata and the lockfile. | Review the subsequent delta separately, reject or approve each provider target and the lineage-sensitive Spine rename, then retain PR/release lineage, immutable no-publish logs, and test-deployment evidence. Commit existence or local bundling alone is not release approval. |
| Test-profile parity | Loader, Store, Telemetry, and MCP Pool still cannot produce the canonical test targets Gateway expects. The later uncommitted delta gives Agent Registry and Task Management UUID-shaped test D1 IDs and adds a Signals test profile, but none of those provider targets was verified in this reconciliation. | Verify ownership/existence of every proposed test resource, add or explicitly migrate the four missing profiles, then complete an immutable dependency-ring preflight and successful test deployment. |
| Versioned test secret | IW Agent Runtime includes a literal JWT secret under `[env.test.vars]`. | Remove it from versioned configuration, rotate it, bind it through the approved secrets path, and retain a non-disclosing verification receipt. |
| Spine target/source authority | Both production aliases are operator-reported present; Git history proves both names were produced by this repo at different revisions. A later uncommitted edit renames Spine prod back to the Gateway target without attached version/content evidence. Base/test target existence and all deployed versions remain unverified here. | Worker inventory plus version/content lineage, explicit disposition of the uncommitted rename, and safe contract/health comparison before a canonical alias decision. |
| D1 isolation | At committed HEAD, Task Management IDs are empty and Agent Registry/Schema AI use placeholders; the later uncommitted delta supplies UUID-shaped Agent Registry/Task Management IDs, but account existence and ownership were not verified. Agent Registry dev/prod and Twin test/prod each share one exact D1 target. | D1 inventory, approved IDs, migrations, and cross-environment marker test (`FWB-082`, `FWB-084`). Exact shared UUIDs establish configuration-level non-isolation; provider inventory is still required for live existence and ownership. |
| Vectorize readiness | Schema AI uses placeholder indexes; Twin, Folder Watcher, and Knowledge source configs share target names across test/prod; operator lacked Vectorize permission. | Separate approved indexes, account inventory, ownership, environment-isolation evidence, and query smoke tests. |
| Signals deployability | At committed HEAD, canonical `test`/`prod` profiles are absent, its D1 ID is invalid, and its queue producer is incomplete. The later uncommitted repair adds profiles/resources; both canonical profiles bundle and the direct typecheck passes. The retained `[env.production]` dry-run emits three non-inheritance warnings and reports no bindings. Signals has no Vectorize binding, so Vectorize is not a direct blocker. | Review the candidate diff, remove or fully bind the ambiguous legacy alias, verify the D1/Queue targets and isolation, commit an immutable candidate, run clean preflights, and retain successful test-deployment evidence. |
| Guarded Spine release/cleanup ownership | Guarded release paths omit Spine; cleanup protection does not name its production aliases and can delete non-kept Workers lacking custom domains when destructive inputs are confirmed. | Add an owned guarded release path, quarantine the unwired direct-deploy path, validate target-to-source lineage, protect every retained alias found by inventory, assign CODEOWNER/reviewer, and retain rollback evidence. |
| Pages/BFF compatibility | CI deploys `apps/web/out` while Workbench uses route handlers. | `FWB-083` build artifact and deployed route proof. |
| Provider action completion | Not tested in this review. | `FWB-041` through `FWB-049` evidence bundle. |

## 7. Required sequence

1. Preserve both operator-reported production Spine Workers and capture their versions, creation/deployment timestamps, bindings, routes, compatibility settings, and source/content identifiers; inventory the base and test aliases as well.
2. Compare those versions with the pre-`41e1fee25` Spine revision and current `feat/hermes-prod-profile` source; run read-only health/schema probes where authorized.
3. Decide which Worker implements the intended canonical Spine contract. Record migration/rollback implications before changing the Gateway binding or accepting the later uncommitted prod-name edit.
4. Review `3a203764e` as the 28-file mixed-scope commit that contains the nine production repairs, review `5b5f7fd8` as the eight-file test-profile/CLI follow-up, and review the subsequent uncommitted Agent Registry/Signals/Spine/Task Management delta independently. Preserve focused diffs and approval evidence without rewriting or obscuring the existing history.
5. Remove and rotate the versioned IW Agent Runtime test JWT secret through the approved secret owner and binding mechanism.
6. Obtain D1 and Vectorize read/provision authority through the release owner; verify or replace the proposed Agent Registry, Task Management, and Signals targets; eliminate Agent Registry dev/prod D1 sharing; remove or fully bind the legacy Signals `[env.production]` alias; decide the Loader/Store/Telemetry/MCP Pool test-profile convention; and close the remaining isolation gaps.
7. Protect every retained Spine alias from cleanup, quarantine the unwired unguarded direct-deploy path, and add an owned guarded Spine release path only after the lineage decision.
8. Re-run no-publish preflights and the focused regression suite from the immutable candidate commit.
9. Release to test, capture route/binding/state evidence, and close `FWB-080` through `FWB-087` as applicable.
10. Require explicit production approval before any publish, rebind, provisioning mutation, or deletion.

## 8. Correction matrix

| Previous statement | Decision | Corrected position |
| --- | --- | --- |
| The failed token made account state wholly unverifiable. | **ADAPT** | It made account state unverifiable from that runtime. The supplied same-day operator session subsequently authenticated and queried the account. |
| `gateway-prod` deployment state was only historical. | **ADAPT** | The operator-session `10007` result verifies absence at that query time; refresh before release because account state can drift. |
| `integratewise-spine-prod` may be built from source outside this repository. | **DELETE** | Git history proves this repository produced that Worker name before `41e1fee25`; the deployed revision remains unknown. |
| Align the two Spine names as a configuration repair. | **SPLIT** | First determine deployed version/contract lineage; only then decide canonical naming, migration, binding, and retirement. |
| No provisioning occurred. | **SPLIT** | The earlier documentation-review session provisioned nothing; the later operator session reports two KV namespaces and three queues provisioned, with no Worker deployment. |
| The nine production repair paths are uncommitted. | **DELETE** | They were committed in `3a203764e`, together with 19 other paths; review the mixed-scope commit rather than asking for another commit. |
| The repaired test profiles still warn about inherited bindings. | **ADAPT** | `5b5f7fd8` closes the seven identified inheritance-warning defects. A later uncommitted delta also proposes Agent Registry/Task Management D1 IDs and Signals profiles, but it does not close provider verification, exact shared Vectorize/D1 resources, or the Loader/Store/Telemetry/MCP Pool profile gaps. |
| The repository has a 16-service production ring. | **DELETE** | The guarded release profile contains 11 core services. The operator clarified that 16 counted unresolvable `gateway-prod` target bindings. |
| `64bd305d1` deleted 478 documentation files. | **ADAPT** | Git records 740 deleted Markdown paths under `docs/`, within a 780-path commit containing 237,454 deleted lines. |
| Test and production are isolated because dry-runs are warning-free. | **DELETE** | Exact shared D1/Vectorize targets—including Agent Registry dev/prod in the candidate delta—plus empty/placeholder/unverified IDs and missing profiles are source-visible isolation failures or blockers. |
| MCP Pool's base Spine binding establishes a third source lineage. | **ADAPT** | It is a third target alias in the pre-`41e1fee25` naming family; deployed content lineage remains unknown. |
| Cleanup automation skips every unknown Worker. | **DELETE** | With destructive inputs confirmed, it deletes every non-kept Worker without a custom-domain attachment; Spine production aliases are not explicitly kept. |
| Production readiness remains blocked. | **KEEP** | Commit lineage and inheritance warnings are improved, but the subsequent uncommitted delta, Spine deployed-version lineage, secret rotation, D1/Queue/Vectorize existence and isolation, test-profile parity, a successful test release, live target resolution, and end-to-end runtime evidence remain open. |

## 9. Explicitly prohibited conclusions

- Do not describe the earlier runtime's `9109` as proof that the operator-session token was invalid.
- Do not describe `gateway-prod` as deployed; the latest supplied live query found it absent. Recheck before release.
- Do not claim either deployed Spine Worker contains current repository source without version/content evidence.
- Do not claim `integratewise-spine-prod` has no repository source lineage.
- Do not rename, delete, or redirect any named Spine alias during documentation reconciliation.
- Do not claim D1/KV/Queue/Vectorize isolation from configuration or resource names alone.
- Do not treat a typecheck, test count, preflight, or generated config as a release certificate.
- Do not treat a warning-free dry-run as proof that placeholder, empty, or shared resources can deploy safely.
- Do not describe UUID-shaped values in an uncommitted Wrangler diff as proof that those resources exist, are owned by the intended account, or are isolated.
- Do not describe the wider Gateway test dependency graph as complete while Loader, Store, Telemetry, and MCP Pool cannot produce the canonical test targets Gateway expects and the Agent Registry/Task Management/Signals targets remain provider-unverified.
- Do not run cleanup, the unwired direct-deploy script, or any Spine publish until alias protection, guarded ownership, and deployed-version lineage are established.
- Do not publish the uncommitted Spine rename based on its comment text; retain raw account/version evidence and approve the lineage decision first.
- Do not reproduce the versioned JWT value in documentation or logs; rotate it through the approved secrets process.

---

### Platform tips

**Google Docs:**

- Keep the status line in a red callout and freeze the evidence-classification table as the first table after the title.
- Convert the known-gates table into a shared release-owner table with `Owner`, `Evidence link`, and `Closed at commit` columns.

**Notion:**

- Mirror each gate as a database row keyed by the stable gate name; use filtered views for `Blocked`, `Needs provider evidence`, and `Ready for test`.
- Put the explicit prohibited conclusions in a locked toggle or callout so a green local check cannot be mistaken for release approval.

**Coda:**

- Add an approval button only to a separate release record, never to this evidence page.
- Link each required-sequence item to immutable commit, deployment, route-trace, and provider-receipt records.
