# Component Wiring Ledger — every component, nothing idle (2026-07-29)

> **Status:** Full mechanical excavation. Every workspace package and service was
> checked for _actual references_ — not intent. `DEPENDED_BY` = other
> `package.json` files declaring it; `IMPORTED` = source files importing it;
> `BOUND_BY` = wranglers declaring a `service =` binding to its worker name;
> `IN_CORE` = present in `CORE_SERVICES` (`scripts/release/deploy-platform.sh`).
>
> This is the accounting doc: **no component is left unlisted.** Each row gets a
> verdict and the wiring it needs. Companion to
> [`BUILT_VS_NEEDED_MAP_2026-07-29.md`](BUILT_VS_NEEDED_MAP_2026-07-29.md).

---

## 0. The root cause (one chain explains most islands)

```
CORE_SERVICES contains only 9 of 30 services
   → the other 21 have no automated deploy path
      → an undeployed worker cannot be bound (a dangling `service =` FAILS the deploy)
         → so bindings are commented out / omitted
            → the code behind them is unreachable at runtime
               → it looks "built" but is an island
```

This is **stated in the code itself** — `services/mcp-pool/wrangler.toml`:

> _"Not yet deployed (uncomment once their workers exist in the account):
> `PROVIDER_MANAGEMENT → integratewise-provider-management-mcp`"_
> _"a binding may only target a worker that is actually deployed, or the deploy
> itself fails on the dangling reference."_

So the fix order is forced: **deploy lane first, bindings second, code third.**
Adding bindings before deploying the target would break the release.

### Deploy coverage (hard check against `scripts/release` + `.github/workflows`)

| Service                                                                                                                           | Deploy path                                                                       |
| --------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| `provider-management-mcp`, `twin-orchestrator`, `agent-registry`, `signals`, `marketplace-installation`, `telemetry`, `schema-ai` | **NEVER deployed by any path**                                                    |
| `hermes`, `integration-management-mcp`                                                                                            | appear **only in `cleanup-workers.yml`** (referenced for deletion, never release) |

---

## 1. Services — all 30 accounted for

### 1a. ACTIVE — in core release lane (9)

`pipeline` · `connector` · `mcp-connector` · `connector-sync` · `knowledge` ·
`continuity` · `intelligence` · `workflow` · `gateway`

Deployed in canonical order, gateway last. Densely bound (e.g. `pipeline` is bound
by 7 services; `intelligence` by 5). **Healthy — no action.**
(`gateway` shows `BOUND_BY: none` correctly — it is the entry point, nothing routes _to_ it.)

### 1b. REACHABLE but outside the core lane (11)

Bound by a live worker, so functional — but not covered by `release:deploy --service core`,
meaning they drift and are deployed by hand.

| Service            | Bound by                 | Action                                                                          |
| ------------------ | ------------------------ | ------------------------------------------------------------------------------- |
| `spine`            | gateway, mcp-pool        | **Add to CORE_SERVICES** — it is the canonical Spine; must not be hand-deployed |
| `mcp-pool`         | gateway, task-management | **Add to CORE_SERVICES** — the Capability Fabric                                |
| `iw-agent-runtime` | gateway, mcp-connector   | **Add to CORE_SERVICES** — Twin/agent runtime                                   |
| `webhook-ingress`  | gateway                  | Add to lane                                                                     |
| `tenants`          | gateway                  | Add to lane                                                                     |
| `admin`            | gateway                  | Add to lane                                                                     |
| `billing`          | gateway                  | Add to lane                                                                     |
| `task-management`  | mcp-pool, self           | Add to lane (12 `tasks.*` capabilities)                                         |
| `store`            | connector                | Confirm role or fold into `knowledge`                                           |
| `loader`           | connector                | Confirm role                                                                    |
| `folder-watcher`   | webhook-ingress (prod)   | Confirm role                                                                    |

### 1c. ISLANDS — bound by nothing, unreachable (10)

| Service                          | What it contains                                                                  | Wire it to                                                                | Priority                                                                                        |
| -------------------------------- | --------------------------------------------------------------------------------- | ------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| **`provider-management-mcp`**    | 15 caps: `provider.*`, `apps.*`, **`connections.*`**, **`oauth.*`**               | Deploy → then uncomment `PROVIDER_MANAGEMENT` in `mcp-pool`               | **P0** — this is the OAuth token + connection path; connector activation cannot work without it |
| **`integration-management-mcp`** | 28 caps: `connectors.*`, `sync.*`, `webhooks.*`, `schemas.*`                      | Deploy per-env → fix the `-prod` binding (see §4)                         | **P0**                                                                                          |
| **`twin-orchestrator`**          | reasoning, proposals, proactive-monitor, coordination, workflow-engine, Vectorize | Deploy → bind from gateway + agent runtime                                | **P0** — Twin surfacing + agent-to-agent                                                        |
| **`hermes`**                     | orchestration / memory promotion                                                  | Deploy → bind from pipeline (`MEMORY_PROMOTE` queue exists)               | **P1** — operational→canonical promotion                                                        |
| **`agent-registry`**             | agent capability registry + coordination                                          | Deploy → bind from mcp-pool                                               | **P1** — agent mesh registry                                                                    |
| **`signals`**                    | signal bus (observe/replay)                                                       | Deploy → bind from gateway (`SIGNAL_QUEUE` already exists in pipeline)    | **P1** — Signal contract                                                                        |
| **`marketplace-installation`**   | install state machine (initiated→active)                                          | Deploy → bind from gateway                                                | **P1** — marketplace activation                                                                 |
| **`telemetry`**                  | telemetry sink                                                                    | Deploy → bind broadly                                                     | P2                                                                                              |
| **`schema-ai`**                  | schema inference                                                                  | Deploy → bind from pipeline/connector                                     | P2                                                                                              |
| **`vercel-mcp`**                 | Vercel MCP                                                                        | **Retire** — Vercel is being dropped (account blocked / Hobby-plan limit) | P2                                                                                              |

---

## 2. Packages — all 37 accounted for

### 2a. ACTIVE (densely used)

`types` (26 dependents / 68 imports) · `connector-contracts` (4/168) ·
`connectors` (7/7) · `lib` (5/7) · `connector-utils` (5/1) · `core` (1/6) ·
`spine-entities` (3/2) · `sdk` (1/4) · `bootstrap` (0/4) · `gateway-sdk` (0/3) ·
`workbench-config` (1/2) · `accelerators` (1/2) · `projection-engine` (1/1) ·
`provider-base` (1/1) · `adk` (1/1). **Healthy.**

### 2b. DECLARED BUT NEVER IMPORTED — the dangerous four ⚠️

Zero source imports (subpath-inclusive check). These are load-bearing concepts
that exist as packages while the runtime does its own thing:

| Package                           | Why it matters                                                                                      | Consequence of it being idle                                                                                                                       |
| --------------------------------- | --------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| **`@integratewise/config`**       | The env SSOT — _"No service may read process.env directly. All env access goes through this file."_ | **The rule is unenforced.** Services read env ad hoc; this is exactly how `DEFAULT_CHAT_MODEL` drift and the 4-way `NEXT_PUBLIC_*` split happened. |
| **`@integratewise/rbac`**         | Role-Based Access Control engine                                                                    | RBAC is not applied anywhere in source — permission checks are hand-rolled per service                                                             |
| **`@integratewise/tenancy`**      | Multi-tenancy primitives                                                                            | Tenant scoping is hand-rolled (`tenant_id IN ('global','iw-customer-zero')` inline SQL)                                                            |
| **`@integratewise/spine-schema`** | Canonical Spine v1 schema (**publishable**)                                                         | The canonical schema is not consumed by any service — schema truth lives in ad-hoc SQL instead                                                     |

**These four are the highest-value wiring in the repo** — each one, when adopted,
removes a whole class of drift rather than adding a feature.

### 2c. ISLANDS — zero dependents, zero imports (19)

| Package                                                                                                                         | Verdict                                                                                                    |
| ------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| `spine-schema`, `config`, `rbac`, `tenancy`                                                                                     | **ADOPT** (see §2b — these must be wired, not retired)                                                     |
| `handoff-adapters`                                                                                                              | **ADOPT** — the agent-to-agent substrate (`HandoffPackage`) the mesh spec needs                            |
| `hermes-spine-memory`                                                                                                           | **ADOPT + reconcile** — describes a "CouchDB substrate"; must map to operational D1/KV + canonical Neon    |
| `db`                                                                                                                            | **RECONCILE/RETIRE** — describes "Supabase"; Supabase is a retired term                                    |
| `ui`, `design-system`, `knowledge-bank-ui`                                                                                      | **CONSOLIDATE** — three UI layers; `apps/web` uses its own `components/ui` instead. Pick one.              |
| `contracts`                                                                                                                     | ADOPT — "frozen integration contracts" should be the import source                                         |
| `auth`                                                                                                                          | RECONCILE — auth lives in gateway (`clerk-auth`/`descope-auth`); either adopt or retire                    |
| `adapters`, `analytics`, `coda-pack`, `bootstrap`(imported only)                                                                | Confirm role or retire                                                                                     |
| `hub-controller-api`, `integratewise-webhooks`, `integratewise-mcp-tool-connector`, `memory-repo-connector`, `iw-spine-network` | **Deployment units mislabeled as packages** — they are Workers/artifacts, not libraries. Move or document. |
| `spine-schema-generator`                                                                                                        | Build-time tool — document as such                                                                         |
| `integration-tests`                                                                                                             | Excluded from vitest config; wire into CI or retire                                                        |

---

## 3. Frontend (`apps/web`) — accounted for

| Tree                                                                                                                                                  | Files                       | Verdict                                                                |
| ----------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------- | ---------------------------------------------------------------------- |
| `components/l1`                                                                                                                                       | 215 tsx                     | Routed via `domain-view-registry` — **reorganize** (drop L-naming, D4) |
| `components/core`, `connectivity`                                                                                                                     | 21                          | Routed                                                                 |
| `components/ui`, `common`, `shells`                                                                                                                   | 74                          | Shared primitives (transitive) — consolidate with `packages/ui`        |
| `components/workbench`                                                                                                                                | 23                          | **Duplicates** `l1/workbench` — merge                                  |
| `components/l2/l4/l7/layers`                                                                                                                          | 38                          | Orphaned layer trees — **remove** (D4)                                 |
| `components/_deprecated`                                                                                                                              | 90                          | **Delete**                                                             |
| `hooks`                                                                                                                                               | 42 files, 0 direct app refs | Used transitively; audit for dead hooks                                |
| `legacy-pages`                                                                                                                                        | 23                          | Migration remnant — migrate or delete                                  |
| `clients`, `content`                                                                                                                                  | 14                          | 0 app refs — triage                                                    |
| `components/activation`, `billing`, `bi`, `entity-detail`, `marketplace`, `platform`, `proactive-capabilities`, `capability-shell`, `inline-executor` | ~26                         | Built, not route-imported — **promote to routes or retire**            |

---

## 4. Concrete defects found (fix with the wiring)

1. **`PROVIDER_MANAGEMENT` binding absent from `mcp-pool`** → the 15
   `oauth.*` / `connections.*` / `provider.*` capabilities resolve to
   _"Service binding not available"_. Root cause: the worker is never deployed.
   **This is why connector marketplace activation cannot complete an OAuth
   connection.** Fix: add `provider-management-mcp` to the release lane, deploy,
   then uncomment the binding.
2. **`INTEGRATION_MANAGEMENT` targets `integratewise-integration-management-mcp-prod`
   in _every_ environment** (default, `env.dev`, `env.prod`) — a production
   binding used by non-prod, contradicting the isolation rule in `CLAUDE.md`
   (_"Do not make a warning disappear by copying a production binding into
   `env.test`"_). Fix: per-env worker names once each env is deployed.
3. **`mcp-pool` has no `env.test`** (only default/`dev`/`prod`) while the
   platform mandates a `test` surface.
4. **The 55-capability claim is currently ~12 reachable** (`task-management` 12 +
   `SPINE`), since 15 + 28 sit behind the two unbound MCPs.

---

## 5. The wiring sequence (dependency-ordered, so nothing stalls)

**Phase 1 — deploy lane (unblocks everything else).** Extend `CORE_SERVICES` with
`spine`, `mcp-pool`, `iw-agent-runtime`, `task-management`, `webhook-ingress`,
`tenants`, then `provider-management-mcp`, `integration-management-mcp`,
`twin-orchestrator`, `hermes`, `agent-registry`, `signals`,
`marketplace-installation`. Add `env.test` where missing. Validate with
`pnpm release:deploy -- --environment test --service core --dry-run` (must be
warning-free) before any non-dry run.

**Phase 2 — bindings.** Uncomment `PROVIDER_MANAGEMENT`; fix
`INTEGRATION_MANAGEMENT` per-env; bind `twin-orchestrator` + `agent-registry`
from gateway/pool; bind `signals`, `hermes`, `marketplace-installation`.
→ Capability Fabric reaches all 55; **OAuth/connection path goes live**.

**Phase 3 — adopt the four idle core packages.** `config` (env SSOT — enforce it),
`rbac`, `tenancy`, `spine-schema`. Each removes a class of drift.

**Phase 4 — agent mesh.** `handoff-adapters` + resolver → agent-to-agent;
`hermes-spine-memory` reconciled to operational/canonical + promotion.

**Phase 5 — frontend consolidation (D4).** Delete `_deprecated`, drop
`l2/l4/l7/layers`, merge `workbench` duplication, one sidebar, remove
`TwinSidebar`, consolidate the three UI packages.

**Phase 6 — retire honestly.** `vercel-mcp` (Vercel dropped), `db`'s Supabase
framing, `legacy-pages`. Retiring is also a decision — an island left unlabeled
is what makes work feel stale.

---

## 6. Scoreboard

| Layer          | Total | Active                | Reachable, off-lane      | Island  |
| -------------- | ----- | --------------------- | ------------------------ | ------- |
| Services       | 30    | 9                     | 11                       | **10**  |
| Packages       | 37    | 15                    | 3 (declared, unimported) | **19**  |
| Frontend trees | 21    | 3 routed + primitives | —                        | **~12** |

Every row above has an owner action. Nothing is unlisted; nothing stays idle
without an explicit "retire" decision.

---

## 7. Phase 1 progress log

### Landed (validated)

| Change                                                                                                                                                         | Effect                                                                                                                                                                               |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `spine`, `iw-agent-runtime`, `webhook-ingress` added to `CORE_SERVICES`                                                                                        | No longer hand-deployed                                                                                                                                                              |
| `provider-management-mcp` + `integration-management-mcp` given `[env.test]`/`[env.prod]` with `-test`/`-prod` names, added to the lane **ahead of `mcp-pool`** | Their Workers exist by the time the Pool deploys                                                                                                                                     |
| `mcp-pool`: **`PROVIDER_MANAGEMENT` bound for the first time**, isolated `[env.test]` added, prod Worker named                                                 | The 15 `oauth.*` / `connections.*` / `provider.*` capabilities became reachable — the connector-marketplace OAuth/connection path. Pool went from ~12 to ~43+ reachable capabilities |
| `gateway`: `MCP_POOL` was pointing at the **dev-named** Pool Worker in both test and prod                                                                      | Now per-env `-test`/`-prod`, matching `spine`                                                                                                                                        |
| `twin-orchestrator` added to the lane                                                                                                                          | Was deployed by no path at all                                                                                                                                                       |
| `hermes`: `env.staging`/`env.production` → canonical `env.test`/`env.prod` with `-test`/`-prod` names                                                          | Removes a non-canonical surface (CLAUDE.md allows only dev/test/prod)                                                                                                                |

Verification: `validate-platform-deployment.sh` passes for **test and prod** with
all 16 services; no `env.test` block references a `-prod` Worker; deployment
policy check + tests pass; 211 tests pass across mcp-connector, mcp-pool,
gateway and iw-agent-runtime.

### Newly discovered — deployment is not enough for `twin-orchestrator`

`services/twin-orchestrator/src/index.ts` exposes only **four** routes:
`/health`, `/v1/twin/observe`, `/v1/chat/completions`, `/v1/models`.

Its substantial modules — `reasoning.ts`, `proposals.ts`, `proactive-monitor.ts`,
`coordination.ts`, `workflow-engine.ts`, `memory.ts`, `capability-registry.ts` —
are **libraries with no HTTP surface**. Deploying the Worker therefore does not
make them reachable; they need either routes or in-process callers.

Meanwhile `iw-agent-runtime` already serves the full Twin surface
(`/v1/twin/:userId/{chat,proactive,memories,act,config,state,profile,handoff}`).

**Open product decision (needs an owner, not a guess):** which traffic belongs to
`twin-orchestrator` versus `iw-agent-runtime`? `/v1/twin/observe` (continuous
pipeline observation) is the one clearly non-overlapping capability. Until that
split is decided, adding a Gateway route/binding would be speculative
half-wiring, so it was deliberately not done.

### Still blocked on Cloudflare account resources (cannot be done from the repo)

- `task-management` — D1 `database_id` is empty; `ops-dlq` queue shared across envs.
- `hermes` — `env.test`/`env.prod` carry **no bindings**, and Wrangler does not
  inherit top-level bindings into a named environment; needs per-env KV
  (`EXECUTION_META`, `RATE_LIMIT`) and an `execution-outcomes` queue per surface.
- `tenants`, `admin`, `billing`, `store`, `loader` — no `env.test`/`env.prod` at all.
- `agent-registry`, `signals`, `marketplace-installation`, `telemetry`, `schema-ai`
  — still deployed by no path.
- Isolation debt inside the lane: `twin-orchestrator` shares one D1
  (`integratewise-spine-cache`) and one Vectorize index
  (`integratewise-knowledge`) across test and prod; `mcp-connector` shares the
  `MCP_IDEMPOTENCY` KV id.

---

## 8. Binding isolation audit (automated)

`pnpm check:binding-isolation` (`scripts/check-binding-isolation.mjs`) turns the
manual audit into a repeatable check. It detects three defect classes:

| Class            | Meaning                                                                                                                                                                                                    |
| ---------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **UNUSABLE**     | a stateful binding whose id is empty or a placeholder — `wrangler deploy` cannot bind it                                                                                                                   |
| **SHARED**       | the **same resource id** used by both `env.test` and `env.prod`. Wrangler binds by **ID, not name**, so a config can look isolated (`-test` / `-prod` names) while both environments point at one resource |
| **PROD-IN-TEST** | an `env.test` block binding a `-prod` Worker                                                                                                                                                               |

Core-lane findings FAIL; off-lane findings are warnings so the backlog stays
visible without blocking. `CORE_SERVICES` is parsed from `deploy-platform.sh`, so
the two cannot drift.

### Current result: 54 core-lane failures — systemic and pre-existing

This is the single largest correctness gap found so far, and it contradicts the
hardest deployment rule in `CLAUDE.md`: _"Test and prod must never share KV
namespaces, Queues, or D1 databases… must also use distinct R2, Vectorize,
Durable Object, secret-store and service-binding targets."_

| Shared resource                                                                                                                     | Used by test **and** prod in                                                                                                                                    |
| ----------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| D1 `ed1f534a-df1e-4783-8a74-8d6d70d067ff` (the **dev** spine-cache)                                                                 | pipeline, gateway, knowledge, workflow, connector, connector-sync, continuity, intelligence, mcp-connector, iw-agent-runtime, twin-orchestrator, agent-registry |
| Vectorize `integratewise-knowledge`                                                                                                 | knowledge, twin-orchestrator                                                                                                                                    |
| KV `16510bf2…`, `f7a3d773…`, `18aa20df…`, `747166a3…`, `e80ee409…`, `8f61d841…`, `508ba759…`, `d610b2da…`, `d546c00b…`, `39608aa6…` | gateway, pipeline, connector, knowledge, workflow, webhook-ingress, mcp-connector, iw-agent-runtime                                                             |
| D1 `b829f7b0-7889-43d5-ba65-5ff31a2be8d6`                                                                                           | workflow                                                                                                                                                        |

**Note the disguised case:** `agent-registry` declares
`database_name = "integratewise-spine-cache-test"` / `"-prod"` but the **same
`database_id`** in both — the names imply isolation that does not exist.

### Provisioning manifest (only the account owner can do this)

Create one resource per environment, then paste the returned id into the matching
`[env.test.*]` / `[env.prod.*]` block:

```bash
# D1 — operational spine cache (the most widely shared resource)
wrangler d1 create integratewise-spine-cache-test
wrangler d1 create integratewise-spine-cache-prod
# D1 — workflow state
wrangler d1 create integratewise-workflow-test
wrangler d1 create integratewise-workflow-prod
# D1 — currently unusable (empty / placeholder ids)
wrangler d1 create integratewise-schema-ai-test        # + -prod
wrangler d1 create integratewise-marketplace-installation-test   # + -prod
wrangler d1 create integratewise-tasks-test            # + -prod  (task-management)
# Vectorize — AI search
wrangler vectorize create integratewise-knowledge-test --dimensions=768 --metric=cosine
wrangler vectorize create integratewise-knowledge-prod --dimensions=768 --metric=cosine
# KV — one namespace per shared id above, per environment
wrangler kv namespace create <BINDING_NAME> --env test    # repeat --env prod
# Queues — hermes execution outcomes + task-management dlq
wrangler queues create execution-outcomes-test          # + -prod
wrangler queues create ops-dlq-test                     # + -prod
```

Then re-run `pnpm check:binding-isolation` — it should report zero core-lane
failures — followed by
`pnpm release:deploy -- --environment test --service core --dry-run`.

> The check exits non-zero **by design**: the violations it reports are real.

### It is now a release gate (2026-07-30)

`deploy-platform.sh` runs the check immediately after the validator, before any
Wrangler preflight or publication. The validator only proves each config is
well-formed; it never compared `env.test` against `env.prod`, so nothing on the
deploy path stopped a release that shared production state with test.

Behaviour:

| Invocation                         | Result                                                        |
| ---------------------------------- | ------------------------------------------------------------- |
| `--dry-run`                        | reports the failures, continues (a dry run publishes nothing) |
| non-dry, no override               | **blocked before the first Wrangler call** — exit 1           |
| non-dry, `--allow-shared-bindings` | publishes, logging that the override was accepted             |

**Consequence, stated plainly:** `pnpm deploy:test` and `pnpm deploy:prod` are
blocked until the provisioning manifest above is executed in the Cloudflare
account. That is the intended behaviour of a hard gate — the previous state let
a test release write to production D1, KV, Vectorize and queues. The override
exists for the same reason `--allow-wrangler-warnings` does: an operator with
explicit approval can proceed, and the log records that they did.

It is still deliberately **not** wired into `preflight` or the git hooks, so
ordinary development is unaffected.
