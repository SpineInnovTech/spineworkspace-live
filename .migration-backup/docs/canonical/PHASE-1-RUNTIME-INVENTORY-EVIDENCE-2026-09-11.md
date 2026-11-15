# SpineWorkspace Live — Phase 1 Runtime Inventory Evidence

**Classification:** EVIDENCE / READINESS REPORT — not canon and not an architecture change  
**Survey date:** 2026-09-11  
**Public probe timestamp:** 2026-09-11T13:33:46Z  
**Repository:** `spineworkspace/spineworkspace-live`  
**Branch:** `main`  
**Source SHA:** `d4203efaf9997c5162d374a330febd295a58046f`  
**Source tree SHA:** `16c220abbd1d55ea5016dc64ead230487276ce18`  
**Commit timestamp:** `2026-09-11T11:51:21Z`  
**Commit:** `Merge pull request #168 from spineworkspace/gaps/wave2-continuity-agent-planes`  
**Deployment SHA:** **UNVERIFIED**  
**Runtime environment:** **UNVERIFIED**  
**Release posture:** **Customer Zero / Controlled Beta**

## 1. Authority and scope

This report inventories the current source tree, declared deployment topology, available release evidence, observable public runtime, state/binding declarations, MCP/AI/provider surfaces, OmniRoute integration status, security findings, and gate maturity. Its evidence chain is: repository SHA and deployment correlation (§4) → runtime plus state/binding inventory (§§5–6) → provider inventory (§7) → MCP inventory (§8) → OmniRoute inventory (§9) → security/governance findings (§10) → conformance gates (§11) → gap/mismatch matrix (§12) → Phase 2 execution plan (§13).

It validates implementation evidence against the locked canon; it does not amend the canon. The working-tree control documents are:

- `.kiro/steering/spineworkspace-locked-canon.md`
- `.kiro/steering/spineworkspace-runtime-conformance.md`

Both were untracked when this survey began and therefore are **not part of source SHA `d4203ef`**. This report is also generated after that SHA and must not be represented as evidence already contained in the commit.

Evidence maturity follows the controlled vocabulary in `.kiro/steering/spineworkspace-runtime-conformance.md`:

| Maturity                 | Meaning                                                                                                                       |
| ------------------------ | ----------------------------------------------------------------------------------------------------------------------------- |
| **Documented**           | Architecture or a contract exists in current documentation.                                                                   |
| **Code present**         | An implementation surface exists at the exact audited SHA.                                                                    |
| **Statically verified**  | Relevant build, type, schema, dependency, or architecture checks pass.                                                        |
| **Runtime verified**     | Behavior is demonstrated in a named environment with traceable evidence tied to the deployed artifact.                        |
| **Production certified** | Required positive, negative, failure, recovery, security, and reconciliation scenarios pass under production-like conditions. |

`Deployment-declared` and `probe-observed` are report-local evidence dimensions, not maturity states. A manifest can be deployment-declared without a provider resource existing; a DNS/HTTP response can be probe-observed without being attributable to the audited SHA. No conformance gate reached **Runtime verified** or **Production certified** during this pass.

## 2. Executive verdict

The source repository contains material implementations of Loader/Normalizer/Pipeline, Spine-oriented state, Projection/Workbench, the semantic Continuity Bridge, an internal MCP Pool, connector adapters, Governance/Hermes contracts, and portions of OmniRoute-compatible routing.

The running system cannot be tied to source SHA `d4203ef` with the access and evidence currently available.

Key results:

1. Local `main` and remote `main` both resolve to `d4203efaf9997c5162d374a330febd295a58046f`.
2. No accessible current-SHA release or deployment-correlation evidence was found. The only Actions run returned for the SHA is a startup failure with zero artifacts; no accessible current-SHA Worker release, Pages release, live-verification record, deployment artifact, or release manifest was found.
3. Source counting found 49 tracked Wrangler TOML files, of which 47 remain after excluding one config template and one documentation snapshot. Within that 47-file scope, only 24 parse with a root-level executable `main` or assets entry; 20 parse with the entrypoint fields mis-scoped under `[observability.traces]`, two fail TOML parsing, and one root config has no entrypoint. Separately, the canonical release script targets 12 Workers; these are attempted release targets, not provider-side resource counts.
4. Both source-only release validators pass for customer-zero and external profiles. Their current scope does not query Cloudflare or cover several binding, target-name, catalog, release-closure, and runtime-contract risks found by deeper inspection.
5. Cloudflare account inventory is unavailable: the sandbox has no Cloudflare credentials/profile, Wrangler reports unauthenticated, GitHub deployment/Pages APIs return 403, and no provider resource mapping is available.
6. At `2026-09-11T13:33:46Z`, public DNS probes for production Gateway and Intelligence failed, while test/dev and several other declared domains returned a Cloudflare managed challenge that blocked machine health evaluation. These observations do not prove that provider routes are absent.
7. MCP protected-resource metadata was probe-observed and reports `private_alpha`; the advertised production authorization-origin probe returned Cloudflare 522 and the test authorization-origin DNS probe failed. OAuth activation is not demonstrated from the observed endpoints.
8. OmniRoute-shaped contracts and clients exist, but the audited-source Twin path bypasses them and independently routes through Intelligence to OpenRouter/Workers AI. A coherent deployed SpineWorkspace Runtime based on the accepted vendored OmniRoute fork is not established.
9. The best-aligned observed IW Spine Tools source surface is the exact 19-tool public Continuity Bridge catalog. This does not establish the authoritative catalog for every runtime caller. MCP Pool is a module-scoped, pre-wired, in-memory router with isolate-local mutation—not completed host federation; discovery, registration, binding, and invocation do not form one durable chain.
10. A separate specialized Intelligence Twin directly executes model-produced MCP steps and queues playbook work, a P0 violation of the canonical Twin→proposal→Governance→ExecutionPlan→Hermes boundary. The same source path contains a hard-coded bearer fallback; the value is omitted and requires managed-secret remediation.
11. Hermes contains meaningful governed dispatch, observation, reconciliation, and promotion code, but no real-provider execution trace tied to this SHA exists. Its control flow has an unconditional Connector preflight before route selection and independent background recording/promotion/cache tasks. The asynchronous Pipeline promotion attempt does not check non-2xx responses, swallows rejected requests, and has no proved durable retry.

**Overall status: implementation is materially present but runtime conformance is not proven. Keep Customer Zero / Controlled Beta.**

## 3. Method and access boundaries

### 3.1 Evidence collected

- Exact local Git SHA, tree SHA, branch, commit timestamp, remote-main SHA, tag state, and working-tree state.
- Current source topology and runtime entry points.
- Canonical release scripts and GitHub workflows.
- All current Wrangler deployment/resource declarations.
- GitHub workflow/check/run/environment metadata available through REST.
- Current-SHA artifact metadata.
- Non-destructive source-only release validation for customer-zero and external profiles.
- Non-destructive public DNS/HTTP probes of declared health, MCP metadata, and authorization endpoints.
- Static traces of OmniRoute/model routing, MCP Pool, Continuity Bridge, host discovery, provider adapters, Capability/Hermes execution, and reconciliation.
- Environment-variable presence checks by name only.

### 3.2 Evidence unavailable

- Cloudflare account inventory: scripts/versions, routes, service bindings, D1, KV, R2, Queues, Durable Objects, Workflows, Vectorize/AI Search, Pages, secrets, schedules, and logs.
- GitHub deployment records and GitHub Pages metadata; both APIs returned HTTP 403 to the available identity.
- Vercel project/deployment records.
- Deployment artifact digest or version-to-Git attestation.
- Runtime secret values; none were retrieved or reproduced. Credential-shaped literals in tracked source were detected only to record affected locations and are never reproduced here.
- Authenticated Gateway, MCP, provider, or Workbench transactions.
- A complete distributed trace across ingestion, cognition, governance, execution, reconciliation, and projection.

### 3.3 Safety constraints

This pass performed no deployment, database mutation, queue publication, external provider action, OAuth registration, credential copy, secret retrieval, or Git commit. Static validators and public read-only HTTP probes were the only executable validation steps.

## 4. Exact Git and release evidence

### 4.1 Source identity

| Item                 | Evidence                               | Result                                               |
| -------------------- | -------------------------------------- | ---------------------------------------------------- |
| Local HEAD           | `git rev-parse HEAD`                   | `d4203efaf9997c5162d374a330febd295a58046f`           |
| Remote main          | `git ls-remote origin refs/heads/main` | Same SHA as local HEAD                               |
| Tree                 | `git rev-parse HEAD^{tree}`            | `16c220abbd1d55ea5016dc64ead230487276ce18`           |
| Branch               | `git branch --show-current`            | `main`                                               |
| Tag at HEAD          | `git tag --points-at HEAD`             | None                                                 |
| Nearest description  | `git describe --tags --always --dirty` | `v0-descope-foundation-761-gd4203efa`                |
| Baseline dirty state | `git status --short`                   | Only two untracked steering files before this report |

### 4.2 Current-SHA automation evidence

| Evidence search                               | Result                                    | Interpretation                                                                         |
| --------------------------------------------- | ----------------------------------------- | -------------------------------------------------------------------------------------- |
| GitHub Actions runs returned for `d4203ef`    | One run: `34596037051`, `startup_failure` | No workflow jobs completed for the current SHA.                                        |
| Current-SHA artifacts returned                | `0`                                       | No accessible deployable or evidence artifact is tied to the SHA.                      |
| Check runs returned                           | Mintlify Deployment: `skipped`            | Not build, runtime, or deployment evidence.                                            |
| Successful CI record for current SHA          | None found                                | Static quality of the current merge is not certified by accessible GitHub CI evidence. |
| Worker release correlation for current SHA    | None found                                | No accessible source-to-Worker correlation evidence.                                   |
| Pages release correlation for current SHA     | None found                                | No accessible source-to-frontend correlation evidence.                                 |
| Live-verification correlation for current SHA | None found                                | No accessible current-SHA runtime proof.                                               |

The latest successful records are historical only:

- CI on `main`: `e2b1d56a233c3ed44ae8484fe8c20eb65313ee2d` on 2026-07-20.
- Deploy-workers workflow: historical successful runs exist on older SHAs, including `e2b1d56...`.
- Live Verification: one successful manual run at `6f5d35353a7cd92cbfabab422d7dbb1416a71c02` on 2026-06-13.
- No accessible successful manual Pages release record was returned.

Historical deployment success is weak evidence because prior workflow versions continued after partial service failures and treated failed health checks as warnings. It cannot certify the current release script or current SHA.

### 4.3 Deployment provenance gap

The canonical Worker release does not publish a Git SHA/version marker that can be read from `/health`. The optional packaging path can create a SHA-named archive and `RELEASE_MANIFEST.json`, but it is not integrated into Worker or Pages releases. Exposed MCP metadata also contains no deployment SHA.

Therefore the relationship below is not currently provable:

```text
Git SHA d4203ef
    ?
Cloudflare Worker version / Pages deployment / Vercel deployment
```

## 5. Source topology and declared release inventory

### 5.1 Monorepo topology

At the audited SHA, the source tree contains:

- 15 direct application manifests.
- 41 direct service manifests.
- 39 files at `services/*/wrangler.toml` (a path count, not a validity or deployment claim).
- 56 package-side workspace candidates.
- 49 tracked files matching the Wrangler TOML inventory.
- 47 Wrangler config files in survey scope after excluding `configs/templates/services/wrangler.toml` and the documentation snapshot under `docs/codex-sessions/`.
- Additional standalone/container/mobile/desktop/runtime candidates outside the canonical release.

Within the 47-file Wrangler scope, parser/entrypoint classification found:

| Category                    | Files | Meaning                                                                                                                                                                         |
| --------------------------- | ----: | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Valid root executable entry |    24 | TOML parses and has a root-level `main` or assets entry.                                                                                                                        |
| Mis-scoped entry fields     |    20 | TOML parses, but `main`/compatibility fields are nested under `[observability.traces]` rather than the root; `services/continuity/wrangler.toml` is a canonical-target example. |
| Invalid TOML                |     2 | `services/govern/wrangler.toml` and `wrangler.dev.toml` fail parsing.                                                                                                           |
| No executable entry         |     1 | Root `wrangler.toml` has no root `main` or assets entry.                                                                                                                        |

These are reproducible **source-file/configuration counts**, not provider-resource totals. Direct application/service manifests count immediate manifest-bearing children of `apps/` and `services/`; workspace candidates are package-side candidates rather than all positive workspace-glob matches. The release validator's lexical `^main` check does not establish TOML parse validity or root-level entrypoint scope. Provider-side scripts, versions, and attachments remain unverified.

The declared request path is primarily:

```text
Next/Web surface
  → Gateway
  → Cloudflare service binding
  → service/state plane
```

The source nevertheless contains direct Worker routes, alternate gateway/base URLs, server/API routes, standalone Workers, legacy scripts, and duplicate MCP surfaces. Gateway cannot be assumed to be the only public ingress without provider-side route evidence.

### 5.2 Canonical 12-Worker release target

`scripts/release/deploy-platform.sh` targets the following deployment order when executed; this table does not establish that any attempt completed or that the named provider resources exist:

| Order | Service          | Customer-zero Worker          | External Worker               |
| ----: | ---------------- | ----------------------------- | ----------------------------- |
|     1 | pipeline         | `pipeline-test`               | `pipeline-prod`               |
|     2 | connector        | `connector-test`              | `connector-prod`              |
|     3 | mcp-connector    | `mcp-connector-test`          | `mcp-connector-prod`          |
|     4 | connector-sync   | `connector-sync-test`         | `connector-sync-prod`         |
|     5 | knowledge        | `knowledge-test`              | `knowledge-prod`              |
|     6 | continuity       | `continuity-test`             | `continuity-prod`             |
|     7 | intelligence     | `intelligence-test`           | `intelligence-prod`           |
|     8 | iw-agent-runtime | `iw-agent-runtime-test`       | `iw-agent-runtime-prod`       |
|     9 | hermes           | `spineworkspace-hermes-test`   | `spineworkspace-hermes-prod`   |
|    10 | workflow         | `workflow-test`               | `workflow-prod`               |
|    11 | mcp-pool         | `spineworkspace-mcp-pool-test` | `spineworkspace-mcp-pool-prod` |
|    12 | gateway          | `gateway-test`                | `gateway-prod`                |

Both static release validators passed:

```text
validate-platform-deployment --environment customer-zero --service core: PASS
validate-platform-deployment --environment external --service core: PASS
```

This means only that the validators' current lexical/config-presence and profile-isolation checks passed. They do not parse every TOML file and therefore do not prove valid root entrypoint scope. They also do not prove that a deployment attempt occurred or completed, that target Workers exist, that bindings resolve, or that runtime contracts match.

### 5.3 Declared Cloudflare resource types

Across the canonical release target, Wrangler source text contains the following attachment declarations; this inventory does not assume every file parses or scopes the declaration correctly:

- Worker service bindings.
- D1 databases.
- KV namespaces.
- R2 buckets.
- Queue producers and consumers.
- Durable Objects.
- Cloudflare Workflows.
- Workers AI.
- Vectorize/AI Search.
- Secrets Store references and plain vars.
- Custom domains/routes.
- Top-level scheduled triggers.

No active canonical source declaration for Hyperdrive, browser-rendering, Analytics Engine, or a static-assets binding was found. These are attachment declarations only; no provider-side resource existence, identifier, attachment, health, or environment isolation was verified.

### 5.4 Material declaration mismatches

| Priority | Area                                | Source evidence                                                                                                                                                                                                                                             | Consequence                                                                                                         |
| -------- | ----------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| P0       | Connector production                | Prod loses all downstream service bindings declared in test/top-level config.                                                                                                                                                                               | Canonical connector execution can deploy without required internal dependencies.                                    |
| P0       | Agent Runtime production            | Prod omits AI, seven Durable Objects, five service bindings, and runtime security/config fields.                                                                                                                                                            | The declared production Agent Runtime is not equivalent to test/dev and cannot establish OmniRoute/agent execution. |
| P0       | Hermes MCP Pool                     | Intended env-specific `MCP_POOL` entries are scoped as root `[[services]]`, not env service tables.                                                                                                                                                         | Approved MCP execution can fail because the runtime binding is absent.                                              |
| P0       | MCP Pool targets                    | Spine/Continuity/provider/task target names conflict with declared canonical/environment names.                                                                                                                                                             | Readiness/invocation can bind to nonexistent or cross-environment Workers.                                          |
| P0       | Release closure                     | Pool/Gateway bind services not deployed by the canonical 12, including Provider/Integration/Task management and a separate Spine Worker.                                                                                                                    | A clean canonical release is not self-contained.                                                                    |
| P0       | Wrangler parse/entrypoint integrity | Of 47 scoped configs, 20 mis-scope entrypoint fields under `[observability.traces]`, two fail TOML parsing, and one has no entrypoint; the validator uses a lexical root-line check.                                                                        | Release validation can pass without establishing deployable Wrangler configuration.                                 |
| P0       | Govern                              | Attempted prod section is malformed and Govern is not in the canonical 12 although MCP Connector/Hermes depend on it.                                                                                                                                       | Governance service availability cannot be assumed.                                                                  |
| P1       | Connector Sync                      | Remote envs omit queue, KV, and scheduler DO declarations; target names conflict with callers.                                                                                                                                                              | Sync/scheduling and outcome closure can be absent or misbound.                                                      |
| P1       | Pipeline                            | Remote envs omit top-level AI and cache aliases; multiple logical bindings alias physical namespaces.                                                                                                                                                       | Behavior differs by environment; state boundaries are unclear.                                                      |
| P1       | Knowledge/Intelligence              | Test and prod share Vectorize/AI Search/Workflow names in source.                                                                                                                                                                                           | Environment isolation is not demonstrated.                                                                          |
| P1       | Workflow                            | Test aliases analytics DB to Spine DB; caller target names differ from canonical connector-sync names.                                                                                                                                                      | State-plane separation and binding closure are at risk.                                                             |
| P1       | Gateway                             | Gateway binds 29/30 services, many noncanonical, missing, placeholder, or differently named.                                                                                                                                                                | Readiness and route closure cannot be inferred from the canonical release.                                          |
| P1       | Release workflow/operator UI        | `.github/workflows/deploy-workers.yml` individual-service choices and its displayed sequence omit `iw-agent-runtime`, `hermes`, and `mcp-pool`; validator help text also says nine, while `core` dispatch reaches the 12-target script and validator array. | Core and individual/operator-facing release surfaces communicate different release closures.                        |
| P1       | Cleanup workflow                    | Keep names conflict with canonical prod names and deletion logic can remove unknown route-less Workers.                                                                                                                                                     | A cleanup run can delete required canonical Workers.                                                                |
| P2       | Public exposure                     | Several route-less internal Workers do not explicitly set `workers_dev=false`.                                                                                                                                                                              | Static config does not prove they are private.                                                                      |

## 6. Public runtime observations

These are timestamped public DNS/HTTP probe results collected at `2026-09-11T13:33:46Z`. They are report-local observations—not maturity states—and are not attributable to `d4203ef` because responses expose no SHA and provider deployment records are unavailable. A DNS or HTTP failure from this probe position does not establish that a provider route or service is absent.

| Endpoint                                                         | Timestamped probe result                                  | Bounded interpretation                                                       |
| ---------------------------------------------------------------- | --------------------------------------------------------- | ---------------------------------------------------------------------------- |
| `gateway.spineworkspace.com/health`                                | DNS resolution failed; HTTP probe recorded `000`.         | Application health and provider-route state unverified.                      |
| `gateway.test.spineworkspace.com/health`                           | Cloudflare managed-challenge `403`.                       | Edge reachable; application health not observed.                             |
| `gateway.test.spineworkspace.com/health/ready`                     | Cloudflare managed-challenge `403`.                       | Dependency readiness not observed.                                           |
| `gateway.dev.spineworkspace.com/health`                            | Cloudflare managed-challenge `403`.                       | Edge reachable; application health not observed.                             |
| `pipeline.spineworkspace.com/health`                               | Cloudflare managed-challenge `403`.                       | Edge reachable; application health not observed.                             |
| `pipeline.test.spineworkspace.com/health`                          | Cloudflare managed-challenge `403`.                       | Edge reachable; application health not observed.                             |
| `intelligence.spineworkspace.com/health`                           | DNS resolution failed; HTTP probe recorded `000`.         | Application health and provider-route state unverified.                      |
| `intelligence.test.spineworkspace.com/health`                      | Cloudflare managed-challenge `403`.                       | Edge reachable; application health not observed.                             |
| `mcp.spineworkspace.com/health`                                    | Cloudflare managed-challenge `403`.                       | Edge reachable; application health not observed.                             |
| `mcp.spineworkspace.com/.well-known/oauth-protected-resource`      | `200 application/json`; metadata reports `private_alpha`. | Protected-resource metadata observed only; activation not proved.            |
| `auth.spineworkspace.com/.well-known/jwks.json`                    | Cloudflare `522`.                                         | JWKS was not retrieved from this probe; cause and provider state unverified. |
| `mcp.test.spineworkspace.com/.well-known/oauth-protected-resource` | `200 application/json`; metadata reports `private_alpha`. | Protected-resource metadata observed only; activation not proved.            |
| `auth.test.spineworkspace.com/.well-known/jwks.json`               | DNS resolution failed; HTTP probe recorded `000`.         | JWKS and provider-route state unverified.                                    |
| `spineworkspace.com/`                                              | Cloudflare managed-challenge `403`.                       | Edge reachable; frontend readiness not observed.                             |

The observed challenge policy blocks unattended application-health evaluation from this probe position. A production health contract should use an authenticated machine probe or a minimal non-sensitive liveness endpoint with an explicitly reviewed edge policy.

## 7. Provider, agent, connector, and execution inventory

### 7.1 Executable client/adapter code present

Concrete source adapters or executable generic clients exist for:

- OpenAI.
- Anthropic/Claude model API.
- Perplexity model API.
- Cohere.
- Kimi.
- Hugging Face.
- Google Gemini through the generic OpenAI-compatible client in `packages/lib/src/ai-provider.ts`, configured for the Google Generative Language endpoint and a Gemini model.
- Cloudflare Workers AI.
- OpenRouter paths.
- llama.cpp/local OpenAI-compatible APIs.
- Descope provider management.
- A broad SaaS catalog covering CRM, support, communications, marketing, finance, analytics, engineering, productivity, commerce, and PostgreSQL.

This is source code/catalog evidence. It does not prove deployed consumers, valid credentials, OAuth grants, schema compatibility, health, synchronization, or provider execution. In particular, a deployed Gemini consumer or runtime invocation was not proved.

### 7.2 Placeholder or incomplete surfaces

- Kiro as an external host: comment/generic-MCP possibility only.
- Dedicated ChatGPT/Perplexity/Gemini host activation: no complete host adapter/registration flow.
- `ai-provider-mcp`: always returns simulated responses.
- Hugging Face Worker: can return successful simulated output when upstream/auth fails.
- n8n: configuration and pending-state stubs, no real client execution.
- Browser runtime: Playwright/MCP and test tooling exist; no production Browserbase/Stagehand/Selenium/Puppeteer runtime was established.
- Keep-list-only Anthropic/Perplexity MCP Workers have no matching source tree at this SHA.

### 7.3 Direct Twin execution-boundary violation

A separate implementation at `services/intelligence/src/agents/specialized/twin-orchestrator.ts` directly executes model-produced `coda.*` MCP steps and queues playbook work. This is a **P0 static canon violation**: Twin must produce a proposal, then route consequential work through Capability resolution → Governance → immutable/versioned ExecutionPlan → Hermes → Runtime Adapter. It must not directly execute model-selected steps.

The same selected source path contains a hard-coded bearer fallback. Its value is intentionally omitted. Remove the fallback, use a managed secret/reference, and verify that missing authorization fails closed.

### 7.4 Hermes execution and closure

Hermes source implements selected parts of the intended responsibility split, but its observed control flow is not a serial Governance-record-to-promotion chain:

```text
AuthorizedExecutionCommand
  → unconditional Connector binding preflight
  → approved route selection
  → Connector or MCP Pool dispatch
  → execution acknowledgement / observation / reconciliation
  → independent background waitUntil fan-out
       ├── reconciliation recording
       ├── conditional Pipeline promotion attempt
       └── execution cache write
```

Important limitations:

- Tests use stubs; no live provider trace exists.
- The unconditional Connector preflight occurs before route selection, so an otherwise approved MCP Pool route can be blocked when Connector is unavailable.
- The MCP Pool route can also be unavailable because of Wrangler binding-scope errors.
- Reconciliation recording, conditional promotion, and caching are scheduled as independent background tasks; their order is not guaranteed.
- Promotion uses a direct asynchronous Pipeline `fetch`; absent/non-promotable work is silently skipped, non-2xx responses are not checked, and rejected requests are swallowed. A source comment refers to Pipeline retry, but no durable retry mechanism was proved.
- A handoff to Pipeline is not evidence that ingestion, normalization, promotion evaluation, Spine write, projection invalidation, and Workbench rehydration completed.
- Local orchestration is not equivalent to the governed provider path.
- n8n and Durable Object execution types are not fully wired.

This is selected-path source evidence, not a runtime-verified closed outcome loop.

## 8. MCP, Spine Tools, and federation inventory

### 8.1 Best-aligned observed semantic source surface

`services/mcp-connector/src/continuity-bridge.ts` defines an exact 19-tool public business-semantic catalog:

```text
get_my_continuity
get_active_context
get_my_focus
get_context
get_changes
get_related
get_history
get_commitments
get_decisions
get_permitted_memory
get_relevant_knowledge
get_prepared_work
get_available_actions
get_action_plan
ask_twin
assign_twin
prepare_action
approve_action
store_in_spine
```

This is the best-aligned observed IW Business Context Spine Tools public catalog in the selected paths; internal definitions also exist. The authenticated actor is resolved before server instantiation, and `tools/list` plus invocation are filtered by scope. The public tools read active context and governed continuity, call Knowledge/Governance services, prepare actions rather than executing, and store cognition as a proposal rather than a canonical direct write. Static inspection does **not** establish that this is the authoritative catalog for every deployed runtime or caller.

Material gaps:

- `ask_twin` and `assign_twin` prepare responses but do not invoke Agent Runtime.
- `get_prepared_work` is placeholder output.
- `get_related` is an empty bounded projection.
- The Bridge does not pass active entity/account identity into continuity assembly.
- `approve_action` advertises fewer required arguments than its runtime validator requires.
- Internal context exchange records delivery intent but has no delivery adapter.
- Production MCP Connector lacks a Governance service binding in source.

### 8.2 MCP Pool

MCP Pool has executable internal discovery, governance checks, and service-binding invocation, but it is a module-scoped, pre-wired, in-memory router with isolate-local mutation—not completed federation:

- Registry is an in-memory `Map` initialized in module scope; its state is isolate-local and non-durable.
- `/register` is disabled in test and production, while `/unregister` remains enabled; mutation policy is asymmetric and the registry is not durable.
- The API-key guard permits requests when no Pool API key is configured, so deployment configuration determines whether the boundary fails open.
- Discovery is custom `/capabilities`, not downstream MCP `initialize`/`tools/list` federation.
- Manifest normalization drops governance fields.
- Exact-name first-registration resolution creates a source-level collision risk; no runtime collision was observed.
- Provider catalog names do not match provider Worker names.
- The Pool advertises a separate 20-tool Continuity catalog, but the bound Continuity Worker has no matching `/invoke` dispatcher.
- Hermes sends `actorId` to the Pool, while the Pool requires/reads `userId`; caller identity does not satisfy the receiving contract.
- Readiness omits Continuity.
- The Pool trusts tenant/user context from ingress and has no durable invocation audit.

### 8.3 Host discovery

The cascade discovery package contains prototype flows for ChatGPT/Claude-style hosts, but:

- No deployable entry point or production consumer was found in the selected source paths; provider deployment remains unverified.
- Host clients use speculative/private APIs and suppress many failures to empty results.
- Integration Manager persistence is process-local memory.
- Tenant indexing is defective.
- Discovered tools are not normalized into durable Pool registrations/bindings.
- Released environments cannot dynamically register Pool capabilities.
- UI discovery uses fixtures/simulated state.

No working chain exists for:

```text
Host discovery
  → classify/authorize
  → durable capability registration
  → ConnectionBinding
  → Capability Fabric/MCP Pool
  → governed invocation
```

### 8.4 Duplicate/unsafe alternate MCP surfaces

Source also contains:

- An older raw MCP server with direct D1 entity/signal/proposal access.
- A stubbed vault MCP server.
- `apps/mcp-servers`, a parallel static gateway with incomplete bearer validation.
- `packages/spineworkspace-mcp-tool-connector`, a direct-D1 MCP without tenant/auth/governance boundaries.
- Provider/Integration/Task MCP workers with in-memory or direct-storage behavior.

They are not targeted by the canonical 12-Worker release script, but their continued presence and deployment declarations create ambiguity and potential bypass risk.

### 8.5 Public MCP/OAuth probe evidence

At the recorded probe timestamp, production and test protected-resource metadata responded and reported `private_alpha`; health/config routes returned an interactive challenge. The production JWKS probe returned 522 and the test JWKS DNS probe failed. These bounded observations do not establish provider-route absence, but they also do not demonstrate that a host can complete the advertised OAuth/JWKS activation flow.

## 9. OmniRoute / SpineWorkspace Runtime inventory

### 9.1 Source surfaces present

| Surface                                 | Evidence                                            | Maturity                                               |
| --------------------------------------- | --------------------------------------------------- | ------------------------------------------------------ |
| OmniRoute request/profile contract      | `packages/model-gateway/src/omni-route-adapter.ts`  | Code present                                           |
| Local profile resolver                  | `packages/model-gateway/src/local-omni-route.ts`    | Code present; selects names only                       |
| OpenAI-compatible OmniRoute HTTP client | `packages/model-gateway/src/providers/omniroute.ts` | Code present; no deployed consumer proved              |
| Agent Runtime AI SDK adapter            | `services/iw-agent-runtime/src/ai-sdk-adapter.ts`   | Code present; default local endpoint `127.0.0.1:20128` |
| Model routing policy YAML               | `infrastructure/config/models.yaml`                 | Documented; no runtime loader found                    |
| Developer MCP declaration               | `.mcp.json`                                         | Tracked developer configuration; not deployment proof  |

### 9.2 Audited-source wiring

The selected `services/twin-orchestrator` source path is:

```text
Twin Orchestrator
  → Intelligence `/v1/test/rag`
  → hard-coded tier router
  → OpenRouter through Cloudflare AI Gateway
  → redundant OpenRouter retry on the balanced path
  → Workers AI fallback
```

This is an audited-source trace, not evidence of the currently deployed runtime, and it is distinct from the specialized Intelligence Twin direct-execution violation in §7.3. The path does not consume `packages/model-gateway` or its OmniRoute adapter. `iw-agent-runtime` contains an OmniRoute-compatible adapter, but its public invoke route constructs stub providers and returns a no-provider-wired response. No production deployable or consumer of the dedicated model-gateway was found in the selected paths.

Additional source overlap exists:

- `packages/omni-router`: a connector/tool router used by web agent code; it is not a model router.
- `services/intelligence`: its own model/provider router.
- `services/ai-provider-mcp`: a simulated multi-provider endpoint.
- Knowledge and other services contain separate provider selection/fallback logic.

These are source-level ownership risks; no duplicate deployed routing behavior was runtime-observed.

### 9.3 Accepted target and runtime evidence

`docs/canonical/adr/ADR-2026-09-06-02-spineworkspace-runtime-fork-vendored-omniroute.md` is accepted and mandates the owned vendored OmniRoute fork—the SpineWorkspace Runtime. Implementation selection is therefore not open in Phase 3. Duplicate routing/MCP plumbing may be retired only after representative workloads are proved through that accepted runtime.

Available runtime evidence is insufficient:

- `OMNIROUTE_BASE_URL` and `OMNIROUTE_API_KEY` were unset in the available environment.
- No service listened on `127.0.0.1:20128`.
- No accessible remote SpineWorkspace Runtime endpoint, deployment descriptor, version record, health trace, or current-SHA invocation was found.

**Verdict: relevant code is present, but implementation, deployment, and runtime-invocation proof for the accepted vendored SpineWorkspace Runtime are absent. OmniRoute reuse is not Runtime verified.**

## 10. Security and governance findings

| Priority | Finding                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         | Required disposition                                                                                                                                                            |
| -------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| P0       | Static inspection found at least five distinct credential-shaped literals replicated across tracked configuration, source, script, export/snapshot, and documentation files. Representative locations include `.envrc`, `.kiro/settings/mcp.json`, `.mcp.json`, MCP export files, `services/intelligence/src/agents/specialized/twin-orchestrator.ts`, `scripts/merge-mcp-configs.sh`, and docs/snapshots. Values are intentionally omitted; active validity was not tested, and the extent of reachable-history persistence/exposure has not yet been bounded. | Determine validity without reproducing values; revoke/rotate any live credentials; replace with managed references; remove every tracked copy and scrub history as appropriate. |
| P0       | OAuth activation is not demonstrated from observed endpoints: the production JWKS probe returned 522 and the test JWKS DNS probe failed.                                                                                                                                                                                                                                                                                                                                                                                                                        | Verify provider resources, DNS, JWKS, issuer/audience, and end-to-end positive/negative token flows in a trusted environment.                                                   |
| P0       | Machine health endpoints returned interactive challenges to the public probe.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   | Establish authenticated machine probing or an explicitly reviewed minimal health policy.                                                                                        |
| P0       | Several internal MCP/control-plane endpoints trust caller tenant/user context or lack a fail-closed boundary; MCP Pool's API-key guard permits requests when no key is configured.                                                                                                                                                                                                                                                                                                                                                                              | Enforce Gateway/service assertions, require explicit production secrets, and fail closed at each service boundary.                                                              |
| P0       | Direct-D1/unsafe alternate MCP paths remain in source/deployment declarations.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  | Quarantine or prove unreachable; do not expose them as canonical business tools.                                                                                                |
| P1       | `services/iw-agent-runtime/wrangler.toml` base/development and test sections contain plaintext `JWT_SECRET` placeholder/reference-like configuration strings. No evidence establishes that they are live credentials or three-segment JWTs.                                                                                                                                                                                                                                                                                                                     | Keep non-secret placeholders explicitly marked; move any sensitive/live value to managed secret bindings and rotate it if it was ever used.                                     |
| P1       | Provider Management secret resolver mishandles Secrets Store object values.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     | Correct secret retrieval before treating Descope provider health as valid.                                                                                                      |
| P1       | Widespread shared physical KV/D1 aliases obscure logical state-plane boundaries.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                | Document intentional sharing and add checks for prohibited cross-plane access.                                                                                                  |

## 11. Twelve-gate conformance evidence matrix

The two release validators passed, but their scope is lexical/config-presence and profile isolation—not gate-level architecture conformance. Only selected source paths were inventoried; no gate-specific static suite or complete repository-wide writer/caller proof was run. Consequently, every gate is at most **Code present**: **0/12 Runtime verified** and **0/12 Production certified**.

The locked canon names Gate 7 **Bridge boundary**; the runtime-conformance steering expands the same gate label to **Continuity Bridge boundary**. The matrices preserve the locked-canon title and treat the expanded phrase as an alias, not a separate gate.

### 11.1 Source and static conformance findings

|   # | Canonical gate                    | Selected source/code finding                                                                                                                                         | Static conformance result                                                                                                                                     |
| --: | --------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
|   1 | Spine authority                   | Spine/Pipeline/Continuity code exists; alternate direct-D1 paths also exist.                                                                                         | Selected paths inventoried; exclusive-writer authority not statically proved.                                                                                 |
|   2 | Canonical ingestion               | Loader/Normalizer/Pipeline and governed-writer concepts exist.                                                                                                       | Declarations inspected; real-source replay/idempotency path not executed.                                                                                     |
|   3 | Unified continuity                | Continuity assembler and scope-filtered semantic tools exist.                                                                                                        | Actor/tenant handling traced in selected paths; unified authority not proved.                                                                                 |
|   4 | OmniRoute reuse                   | OmniRoute clients/contracts exist; the audited-source Twin path bypasses them.                                                                                       | Accepted vendored runtime is not implemented/proved in the selected path.                                                                                     |
|   5 | Federated connectivity            | MCP Pool and host-discovery prototypes exist.                                                                                                                        | Discovery-to-durable-registration/binding/invocation chain is disconnected.                                                                                   |
|   6 | Semantic Spine interface          | A best-aligned exact 19-tool public business-semantic Bridge catalog exists.                                                                                         | Contracts traced; placeholders and an approval-schema mismatch remain.                                                                                        |
|   7 | Bridge boundary                   | Bridge code is release-targeted and largely semantic/governed.                                                                                                       | Context/proposal paths traced; delivery and deployment authority remain incomplete.                                                                           |
|   8 | Provider-independent capabilities | Capability/MCP abstractions exist.                                                                                                                                   | Source catalog/handler naming and contract risks remain; runtime behavior not inferred.                                                                       |
|   9 | Execution responsibility          | Governance/Hermes adapters and reconciliation code exist, but the specialized Intelligence Twin directly executes model-produced MCP steps and queues playbook work. | **P0 static violation observed:** Twin bypasses proposal/Governance/ExecutionPlan/Hermes ownership; Plan Builder and Runtime Adapters also remain unassessed. |
|  10 | Governed promotion and provenance | Proposal/spawn/provenance-oriented code exists.                                                                                                                      | Contracts inspected; rejection, immutability, and origin-preservation were not executed.                                                                      |
|  11 | Closed outcome loop               | Hermes has an asynchronous Pipeline promotion handoff.                                                                                                               | Handoff failure is unchecked/swallowed and does not prove re-ingestion through refreshed Workbench.                                                           |
|  12 | Existing ecosystem first          | A large adapter/MCP ecosystem and overlapping routers are present.                                                                                                   | Reuse through the accepted runtime and evidence-based retirement are not proved.                                                                              |

### 11.2 Evidence maturity

|   # | Canonical gate                    | Highest demonstrated maturity | Runtime verified | Production certified | Primary blocker                                                                                        |
| --: | --------------------------------- | ----------------------------- | ---------------- | -------------------- | ------------------------------------------------------------------------------------------------------ |
|   1 | Spine authority                   | **Code present**              | No               | No                   | Provider state unavailable; exclusive authorized-writer proof absent.                                  |
|   2 | Canonical ingestion               | **Code present**              | No               | No                   | No attributable real source-to-Spine trace.                                                            |
|   3 | Unified continuity                | **Code present**              | No               | No                   | Authenticated cross-scope runtime and denial evidence absent.                                          |
|   4 | OmniRoute reuse                   | **Code present**              | No               | No                   | Accepted vendored SpineWorkspace Runtime not demonstrated.                                              |
|   5 | Federated connectivity            | **Code present**              | No               | No                   | In-memory registry; no durable authorized binding chain.                                               |
|   6 | Semantic Spine interface          | **Code present**              | No               | No                   | No authenticated semantic-tool invocation tied to the SHA.                                             |
|   7 | Bridge boundary                   | **Code present**              | No               | No                   | Deployment/auth evidence and completed delivery adapter absent.                                        |
|   8 | Provider-independent capabilities | **Code present**              | No               | No                   | No attributable capability invocation/failover evidence.                                               |
|   9 | Execution responsibility          | **Code present**              | No               | No                   | Direct Twin execution violation; Plan Builder/Runtime Adapters unassessed; no real approved execution. |
|  10 | Governed promotion and provenance | **Code present**              | No               | No                   | No cognitive-to-operational trace or negative provenance tests.                                        |
|  11 | Closed outcome loop               | **Code present**              | No               | No                   | No verified provider outcome through re-ingestion and rehydration.                                     |
|  12 | Existing ecosystem first          | **Code present**              | No               | No                   | Runtime reuse path and duplicate-retirement evidence absent.                                           |

No row is a pass: each gate still lacks attributable runtime evidence and required negative/failure evidence.

## 12. Gap and mismatch register

| ID     | Priority | Gap/mismatch                                                                                                                                                                                  | Evidence boundary                                                                                                                                                                                                                                                      | Conformance consequence                                                                                                       | Required proof/action                                                                                                                                                  |
| ------ | -------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| RI-G01 | P0       | Deployed SHA cannot be determined.                                                                                                                                                            | No readable version endpoint/manifest; provider APIs inaccessible.                                                                                                                                                                                                     | No observed result can be attributed to the audited source.                                                                   | Obtain read-only provider inventory and immutable deployment provenance.                                                                                               |
| RI-G02 | P0       | Accessible current-SHA automation evidence is a startup-failed run with no artifacts.                                                                                                         | Run `34596037051`; zero artifacts returned.                                                                                                                                                                                                                            | The current source is not CI/build certified.                                                                                 | Diagnose startup failure and produce reproducible current-SHA build evidence.                                                                                          |
| RI-G03 | P0       | Cloudflare inventory is unavailable.                                                                                                                                                          | Wrangler unauthenticated; no token/profile/resource mapping.                                                                                                                                                                                                           | Actual services, stores, routes, and bindings remain unknown.                                                                 | Run a sanitized read-only inventory in trusted operator/CI context.                                                                                                    |
| RI-G04 | P0       | Production Gateway/Intelligence public probes failed DNS resolution at the recorded timestamp.                                                                                                | DNS/HTTP probes recorded `000`; provider-route state is unverified.                                                                                                                                                                                                    | Public application health and canonical-path reachability are unknown.                                                        | Reconcile intended routes with provider/DNS inventory; repeat attributable probes.                                                                                     |
| RI-G05 | P0       | Interactive edge challenges block unattended application-health evaluation.                                                                                                                   | Declared health paths returned managed-challenge 403.                                                                                                                                                                                                                  | Automated runtime go/no-go cannot be established from this probe position.                                                    | Add authenticated machine probes or an explicitly reviewed safe health policy.                                                                                         |
| RI-G06 | P0       | OAuth activation is not demonstrated.                                                                                                                                                         | Protected-resource metadata responded; prod JWKS returned 522 and test JWKS DNS failed.                                                                                                                                                                                | External-host authorization cannot be certified.                                                                              | Verify provider resources and execute end-to-end OAuth positive/negative tests.                                                                                        |
| RI-G07 | P0       | Credential-shaped literals are replicated across tracked config, source, scripts, exports/snapshots, and docs; the extent of reachable-history persistence/exposure has not yet been bounded. | Static scan found at least five distinct shapes, including a hard-coded bearer fallback in the specialized Intelligence Twin; values omitted.                                                                                                                          | Potential credential exposure is a release/security blocker until triaged.                                                    | Determine validity, revoke/rotate live values, replace references, remove all copies, and scrub reachable history as appropriate.                                      |
| RI-G08 | P0       | Canonical release closure and Wrangler config integrity are incomplete in source.                                                                                                             | Gateway/Pool/Hermes bind Workers outside the 12 targets; names drift; 20 scoped configs mis-scope entry fields, two are invalid TOML, and one has no entrypoint.                                                                                                       | A clean 12-target release cannot be assumed self-contained or deployable as declared.                                         | Produce a resolved binding graph, fix/validate parsed root entrypoints, and reconcile deployment ownership.                                                            |
| RI-G09 | P0       | Customer-zero Connector closure is not demonstrated.                                                                                                                                          | Test-profile declarations were inspected, but provider attachments and an attributable Connector→downstream invocation are unavailable; unresolved release-target dependencies remain.                                                                                 | The Phase 2 customer-zero ingestion path cannot yet be trusted.                                                               | Resolve the customer-zero binding graph and prove one authenticated invocation before the transactional trace.                                                         |
| RI-G10 | P0       | Connector production profile drifts from test/top-level declarations.                                                                                                                         | Production omits the downstream service bindings present elsewhere in source.                                                                                                                                                                                          | A production Connector path may lack required internal dependencies.                                                          | Make environment intent explicit and verify the resolved production attachment graph.                                                                                  |
| RI-G11 | P0       | Agent Runtime production profile and Phase 3 target drift from lower environments.                                                                                                            | Production omits AI, seven Durable Objects, five service bindings, and runtime security/config fields.                                                                                                                                                                 | The accepted SpineWorkspace Runtime/agent proof cannot rely on this profile.                                                   | Reconcile declarations with the accepted runtime ADR and verify deployed attachments.                                                                                  |
| RI-G12 | P0       | A specialized Intelligence Twin directly executes model-produced MCP steps and queues playbook work.                                                                                          | `services/intelligence/src/agents/specialized/twin-orchestrator.ts` selected-path inspection.                                                                                                                                                                          | Twin bypasses the required proposal→Governance→immutable ExecutionPlan→Hermes→Runtime Adapter boundary.                       | Remove direct execution; emit proposals and route all consequential work through the canonical governed execution chain.                                               |
| RI-G13 | P0       | Hermes routing has preflight, binding, and identity-contract mismatches.                                                                                                                      | Connector is required before route selection; `MCP_POOL` is mis-scoped; Hermes sends `actorId` while Pool requires/reads `userId`.                                                                                                                                     | An approved MCP execution can be blocked before route resolution, unavailable, or lose required caller identity.              | Correct preflight/route ownership and identity contracts, validate attachment scope, and prove identity-preserving invocation.                                         |
| RI-G14 | P0       | The accepted vendored OmniRoute/SpineWorkspace Runtime is not implemented or runtime-proved in the selected path.                                                                              | The `services/twin-orchestrator` path bypasses model-gateway; no attributable runtime endpoint/invocation found.                                                                                                                                                       | Gate 4 and Phase 3 cannot pass.                                                                                               | Implement and prove the already accepted vendored runtime ADR; do not reopen implementation selection or retire duplicates before workload proof.                      |
| RI-G15 | P0       | Host discovery/federation is disconnected and MCP Pool has source-level authorization/catalog contract risks.                                                                                 | No deployable durable discovery→authorization→registration→binding chain; Pool guard permits requests when no key is configured; static names differ from Workers; advertised 20-tool Continuity catalog has no matching `/invoke`; no runtime collision was observed. | Federation cannot be certified and capabilities may be unauthorized, ambiguously advertised, or fail if deployed as declared. | Require fail-closed Pool auth, prove one authorized durable host binding, then generate/validate manifests against actual handlers and the runtime-authorized catalog. |
| RI-G16 | P1       | Multiple raw/direct-D1 alternate MCP implementations remain.                                                                                                                                  | Selected source trace; deployment/reachability not established.                                                                                                                                                                                                        | Canonical semantic/governance boundaries could be bypassed if exposed.                                                        | Quarantine or prove unreachable; add boundary checks before retirement decisions.                                                                                      |
| RI-G17 | P1       | Release validator scope and workflow/operator interfaces drift from the 12-target script.                                                                                                     | Validators use lexical checks; workflow individual choices and displayed sequence omit three canonical targets; validator help text says nine, although `core` reaches the 12-target script/array.                                                                     | A validator pass or operator UI can be misread as broader/complete release conformance.                                       | Parse TOML in validation, document exact scope, and align workflow choices/help/summary with the canonical 12-target release.                                          |
| RI-G18 | P1       | Complete state-plane ownership is unproved.                                                                                                                                                   | Shared IDs/aliases and selected direct-access paths exist; provider stores unavailable.                                                                                                                                                                                | Canonical truth authority remains at risk.                                                                                    | Inventory physical stores and prove authorized readers/writers per plane.                                                                                              |
| RI-G19 | P1       | The best-aligned exact 19-tool public catalog contains placeholders and a contract mismatch.                                                                                                  | `get_prepared_work`, `get_related`, and approval schema inspection; internal definitions exist separately.                                                                                                                                                             | Initial business-context calls may not satisfy their advertised semantics.                                                    | Use only demonstrated public reads in the first trace; repair and test required contracts.                                                                             |
| RI-G20 | P0       | No live correlated trace/identity contract was observed.                                                                                                                                      | No attributable runtime trace carrying the required IDs.                                                                                                                                                                                                               | Cross-service attribution, isolation, diagnosis, and closure cannot be proved.                                                | Carry and verify tenant/workspace/principal/capability/plan/execution/correlation/trace IDs across the selected path.                                                  |

## 13. Phase 2 execution plan — real source to Spine to Workbench

Phase 2 must not add a new architecture layer. It should prove one existing connector and one business object through the existing ingestion, canonical state, projection, and Workbench path.

### 13.1 Entry gate

Do not start the transactional proof until these Phase 1 blockers are closed:

1. Obtain a sanitized read-only Cloudflare inventory or operator-produced export for the exact account/environment.
2. Identify the deployed SHA/version for Gateway, Connector, Pipeline, Spine/Continuity, Projection/Workflow, and Workbench frontend.
3. Restore or explicitly select one reachable customer-zero Gateway path for authenticated machine use.
4. Confirm the exact customer-zero D1/KV/R2/queue/service bindings and migrations.
5. Resolve the current-SHA CI startup failure or produce an equivalent reproducible build artifact.
6. Triage the tracked credential-shaped literals, rotate any live values, remove tracked copies/history as appropriate, and use managed references for testing.
7. Parse and validate the selected customer-zero Wrangler configs with root-level entrypoints; do not rely on the lexical release validator alone.
8. Keep the specialized direct-execution Twin path out of the Phase 2 slice and remediate it before any governed action proof.

If any deployed component cannot be attributed to a Git SHA, stop and classify the environment as **unknown build**.

### 13.2 Recommended bounded technical slice

Use the existing GitHub connector against one designated Customer Zero test repository because concrete connector and mapping code exists. This is a bounded technical proof of ingestion mechanics; it does **not** replace the frozen customer-renewal-at-risk Reference Execution in `ADR-2026-09-01-02`.

The current GitHub mapping in `packages/connectors/src/project-management/github-spine-mapping.ts` is:

```text
repository  → repository
issue       → task
pull request → pull_request
commit      → activity
contributor → contact
```

Select exactly one issue mapped to `task`, or one pull request mapped to `pull_request`, for the first trace. Do not assert a `Work` or `Evidence` conversion unless that additional canonical normalization is implemented and evidenced; otherwise record it as a missing conversion. Use least-privileged Customer Zero authorization. Phase 2 performs no external/source-system mutation, but it must perform and verify the governed Spine mutation required to establish canonical operational state.

### 13.3 Execution steps

The connection lifecycle must be evidenced in this exact order:

```text
Connect → Authenticate → Discover → Consent/authorize → Bind
```

1. **Freeze evidence identity**
   - Record source SHA, deployment SHA/version, environment, tenant/workspace, schema migration versions, and trace/correlation ID.
2. **Connect**
   - Establish the transport/provider connection attempt without yet treating discovery or authorization as complete.
3. **Authenticate**
   - Authenticate with a least-privileged Customer Zero identity; emit no raw token/session material.
4. **Discover**
   - Discover the designated repository and selected object through the actual connector; reject fixtures, simulated state, and hard-coded counts.
5. **Consent/authorize**
   - Record explicit scopes, principal, purpose, consent/authorization decision, expiry/revocation semantics, and denied-scope behavior.
6. **Bind**
   - Create the authorized ConnectionBinding linking provider connection, tenant/workspace, principal, selected repository/object scope, and connector. Record the binding ID.
7. **Acquire with batching/incremental evidence**
   - Trigger one webhook or controlled incremental fetch into Loader. Capture cursor/checkpoint or batch boundary, source event ID, source timestamp, connector, tenant, and provenance. Do not mutate the external/source system.
8. **Load and retry proof**
   - Demonstrate accepted event, idempotency key, retry policy, batching/checkpoint advancement, and dead-letter/failure behavior without establishing canonical state prematurely.
9. **Normalize**
   - Emit the mapping actually implemented: GitHub issue→`task` or pull request→`pull_request`, plus provider-independent actor/repository/project relationships and activity semantics where implemented. Mark any additional `Work`/`Evidence` conversion missing rather than assuming it.
10. **Resolve entity**

- Bind the source object to the intended tenant/workspace/project identity; record ambiguity/confidence if resolution is not deterministic.

11. **Governed Spine write**

- Show that the governed Pipeline/Spine writer is the only operational writer. Capture canonical IDs and immutable source provenance.

12. **Project**

- Invalidate/update Projection and hydrate the Engineering Workbench from Spine-owned state.

13. **Verify reality**

- Compare source object, normalized envelope, canonical Spine record, projected API response, and rendered Workbench object under one correlation/trace chain.

14. **Replay, reconnect, stale-source, and denial cases**

- Replay the same source event and prove no duplicate canonical object.
- Exercise a duplicate webhook/event and an overlapping incremental batch.
- Reconnect with an existing valid binding, then exercise expired/revoked credentials and prove fail-closed reauthorization behavior.
- Present an older source version after a newer one and prove stale-source handling does not regress canonical truth.
- Attempt Tenant B access and prove fail-closed behavior without disclosure.
- Submit malformed/unauthorized source data and prove hold/reject/dead-letter behavior.
- Interrupt one pipeline step and prove safe retry/recovery from the recorded checkpoint.

15. **Evidence package**

- Store sanitized requests/responses, IDs, policy decisions, traces, screenshots/API snapshots, state diffs, cursor/batch records, and exact commands. Do not store credentials or unrestricted payloads.

### 13.4 Phase 2 acceptance criteria

Phase 2 passes only when all are true:

- The deployed components are tied to exact Git SHAs/artifacts.
- The lifecycle is evidenced in order: Connect → Authenticate → Discover → Consent/authorize → Bind.
- One real authorized GitHub issue→`task` or pull request→`pull_request` enters through Loader and Normalizer.
- Provider-specific shape does not become the canonical internal model; any additional Work/Evidence conversion is implemented and evidenced or explicitly marked missing.
- One governed writer establishes Spine operational state; no external/source-system mutation is performed by this read-only slice.
- Provenance identifies provider, connection/binding, event, tenant/workspace, timestamps, normalization lineage, cursor/checkpoint, and batch.
- Duplicate delivery and overlapping batches are idempotent; incremental checkpoint behavior is observable.
- Reconnect, expired/revoked authorization, stale-source, partial-failure, and replay cases have evidence.
- Cross-tenant access fails closed and is audited.
- Projection and Workbench show the canonical object without a parallel source of truth.
- One correlated trace spans source → Loader → Normalizer → Spine → Projection → Workbench.
- Failure/retry/recovery evidence exists.
- The result is labeled a bounded technical slice, not completion of the customer-renewal Reference Execution.

Do not proceed to OmniRoute/Twin execution merely because the UI renders an object.

### 13.5 Phase 3 handoff after Phase 2 passes

The next proof should validate the runtime-authorized catalog, beginning with the best-aligned observed public Bridge catalog rather than assuming it is universally authoritative. The accepted ADR places Spine tools and the curated catalog **inside** the owned runtime:

```text
Workbench/host
  → accepted owned vendored OmniRoute fork / SpineWorkspace Runtime
      → authorized customer catalog / MCP-A2A orchestrator
      → runtime invokes IW Business Context Spine Tools
      → canonical Spine / IQ governed context assembly
      → governed Evidence / Continuity Bundle returns to runtime
      → runtime-selected model / agent
      → Twin proposal
```

Phase 3 must implement and prove the accepted runtime in `ADR-2026-09-06-02`; it must not choose a different OmniRoute implementation. Do not delete overlapping routers or MCP plumbing from static inspection. First pass representative workloads through the accepted runtime, prove model/agent/MCP routing plus tenant/security boundaries, and only then make evidence-based retirement decisions.

## 14. Immediate operator evidence request

To close Phase 1 without exposing secrets, a trusted operator or CI job should produce a sanitized snapshot containing:

```text
Cloudflare account/environment identifier
Worker script names, versions, deployment timestamps, and source/version metadata
custom routes/domains
service-binding source → target graph
D1/KV/R2/Queue/Workflow/Vectorize logical names and IDs
queue producers/consumers and schedules
Pages projects/deployments
secret/binding names only, never values
MCP and auth endpoint versions/health
OmniRoute endpoint/version/model/provider inventory
frontend deployment URL/version
```

The snapshot must identify its collection timestamp and the Git/deployment SHA it is intended to represent. Until that evidence exists, these resources are **source-declared; provider existence and attachment remain unverified**.

## 15. Final Phase 1 status

| Item                                    | Status                                                                                                                                 |
| --------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| Exact local/remote source SHA           | **VERIFIED**                                                                                                                           |
| Repository/runtime topology             | **SELECTED SOURCE PATHS INVENTORIED**                                                                                                  |
| Canonical release/config declarations   | **INVENTORIED; TWO SCOPE-LIMITED VALIDATORS PASS, BUT 20 CONFIGS MIS-SCOPE ENTRY FIELDS, 2 ARE INVALID TOML, AND 1 HAS NO ENTRYPOINT** |
| Provider resource existence/bindings    | **UNVERIFIED**                                                                                                                         |
| Deployment SHA/artifact mapping         | **UNVERIFIED; NO ACCESSIBLE CURRENT-SHA CORRELATION EVIDENCE FOUND**                                                                   |
| Current-SHA CI/build                    | **ACCESSIBLE RUN FAILED TO START; NO ARTIFACT RETURNED**                                                                               |
| Production Gateway public probe         | **DNS PROBE FAILED AT RECORDED TIMESTAMP; PROVIDER-ROUTE/APPLICATION STATE UNVERIFIED**                                                |
| Production Intelligence public probe    | **DNS PROBE FAILED AT RECORDED TIMESTAMP; PROVIDER-ROUTE/APPLICATION STATE UNVERIFIED**                                                |
| Automated application health/readiness  | **PUBLIC PROBE CHALLENGE-BLOCKED; HEALTH UNVERIFIED**                                                                                  |
| MCP metadata                            | **PROBE-OBSERVED; REPORTS PRIVATE ALPHA; NOT RUNTIME-VERIFIED**                                                                        |
| MCP OAuth activation                    | **NOT DEMONSTRATED FROM OBSERVED ENDPOINTS**                                                                                           |
| OmniRoute-related source                | **CODE PRESENT; AUDITED TWIN PATH BYPASSES IT**                                                                                        |
| Accepted vendored SpineWorkspace Runtime | **IMPLEMENTATION/DEPLOYMENT/INVOCATION UNVERIFIED**                                                                                    |
| IW semantic Spine Tools                 | **BEST-ALIGNED EXACT 19-TOOL PUBLIC CATALOG PRESENT; INTERNAL DEFINITIONS ALSO EXIST; RUNTIME AUTHORITY UNVERIFIED**                   |
| Host MCP federation                     | **NOT ESTABLISHED**                                                                                                                    |
| Twin execution responsibility           | **P0 STATIC VIOLATION: SPECIALIZED INTELLIGENCE TWIN DIRECTLY EXECUTES MODEL-PRODUCED STEPS**                                          |
| Hermes governed closure                 | **CODE PRESENT; PREFLIGHT/IDENTITY/ORDERING GAPS; ASYNC HANDOFF IS NOT CLOSED-LOOP PROOF**                                             |
| Twelve conformance gates                | **0/12 RUNTIME VERIFIED; 0/12 PRODUCTION CERTIFIED**                                                                                   |
| Release posture                         | **CUSTOMER ZERO / CONTROLLED BETA**                                                                                                    |

> **Phase 1 result: the repository contains substantial implementation, but the deployed runtime cannot be identified or certified from available evidence. The next valid engineering move is to obtain an attributable provider inventory, then prove one real connector through Loader → Normalizer → Spine → Projection → Workbench before expanding features, hosts, models, or connectors.**
