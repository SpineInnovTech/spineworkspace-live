# 01 — Fundamental Issues Audit

**Baseline:** branch `dev` @ `b92b27b26` ("Merge pull request #643", 2026-10-21 16:41 IST). 22 files were uncommitted in the working tree.

**Method:** canon was compared with code at the baseline by static inspection:

- doc 38
- locked canon v2
- the triage and org-memory canon
- the runtime-canon-conformance requirements

On 2026-10-21 I also ran unauthenticated DNS and HTTP probes against the public hostnames. No credentials were used, so anything behind authentication was not exercised.

**Status classes:** CONFORMANT · PARTIAL · NON-CONFORMANT · MISSING · STALE · DUPLICATE · UNVERIFIED (vocabulary of the conformance programme).

## Summary

The canon is coherent. The fundamental problems are in how the code relates to it. Five responsibilities are each implemented in more than one component, and three findings sit directly on the product's core promise: AI proposes, a human approves, the source system confirms.

| ID | Finding | Severity | Class |
|---|---|---|---|
| FI-01 | Production MCP and workbench hostnames do not resolve | Critical | NON-CONFORMANT (prod BLOCKED) |
| FI-02 | The Workbench web app is a second backend: it executes provider writes, signs receipts and writes canonical records | Critical | DUPLICATE + NON-CONFORMANT |
| FI-03 | An AI host can approve its own action through `approve_action` | Critical | NON-CONFORMANT |
| FI-04 | Memory: one database, five writer services, three lifecycle vocabularies | High | PARTIAL |
| FI-05 | Two triage implementations; the documented Triage Bot's output is never consumed | High | DUPLICATE |
| FI-08 | Published status claims run ahead of the evidence | High (YC credibility) | — |
| FI-09 | Four different wedges across your own documents | High (YC clarity) | **RESOLVED 21 Oct: Account Success + Technical Account Success** |
| FI-13 | Many workbench UIs: two Lovable apps outside the repo; inside `apps/web`, five overlapping view families; and `apps/platform` | High | DUPLICATE |
| FI-14 | A second MCP server (`apps/mcp-servers`, 59 tools including internal agent, AI and fabric tools) whose README claims the production MCP host | Medium | DUPLICATE |
| FI-06 | Canon doc 38 lists the wrong 29 MCP tools | Medium | STALE (docs) |
| FI-07 | Two sources of truth for capability eligibility | Medium | PARTIAL |
| FI-10 | Retired-brand identifiers remain on live request and tooling paths | Low–Medium | STALE |
| FI-11 | Two "locked canon" files; v1 is not marked superseded | Low | STALE |
| FI-12 | Workflow DAGs and specialist provisioning live in the web app | Low | PARTIAL |

**Root cause.** The repository has 3,639 commits since 12 Feb 2026. Git authorship includes six AI coding agents: v0 (393 commits), Cursor Agent (350), Devin (101), Kiro (75), Claude (60) and Copilot (29). Each agent solved its own task locally.

The conformance repair pass reports GATE-01 at "0 canonical writes outside `services/spine` (with recorded scope)". Yet `apps/web` contains ten such writes (FI-02), so the web app is either outside the gate's scope or allowlisted. Without a gate there, responsibilities accumulated wherever the latest change happened. The conformance gates are the right mechanism; they need to cover `apps/**` and the memory tables.

---

## Critical

### FI-01 — Production entry points do not resolve

**Evidence.**
- Public resolvers 1.1.1.1 and 8.8.8.8 (2026-10-21, ~21:15 IST) return no A record for `mcp.spineworkspace.com`, `workbench.spineworkspace.com` or `app.spineworkspace.com`.
- `mcp.dev.spineworkspace.com` and `mcp.test.spineworkspace.com` resolve and answer unauthenticated POSTs with HTTP 401, so they are alive and enforcing auth.
- `spineworkspace.com` returns 200.

**Where the dead host is configured.**
- `.mcp.json` and `config/capabilities/mcp-global.json` (`iw-spine`) point every host at `https://mcp.spineworkspace.com/mcp`.
- `services/mcp-connector/wrangler.toml:276` declares that custom domain for the prod environment.
- `config/public-sites.yaml` names `app.spineworkspace.com`.
- `services/workbench/STATUS.md` names `workbench.spineworkspace.com`.

**Impact.** Anyone using the generated host configs today gets a DNS failure. The 18 Oct YC playbook's wedge, "connect ChatGPT or Claude in 60 seconds", cannot be reproduced on production hostnames.

**Minimum repair.**
1. Either deploy the mcp-connector prod environment and the workbench host, then attach their DNS records; or re-render the host configs to the environment that is live.
2. Add a CI check that every hostname in `config/` and in the generated host configs resolves and answers.

**Verify by.** `dig @1.1.1.1 +short <host>` returns records, and an unauthenticated `POST <host>/mcp` returns 401.

### FI-02 — The Workbench web app is a second backend

The locked canon v2 and doc 38 §7 assign these responsibilities:

- the Workbench is a projection only;
- Hermes coordinates execution;
- runtime adapters call providers with the tenant's ConnectionBinding;
- only Spine and the pipeline write canonical state (GATE-01).

In the code, `apps/web` also performs each of these responsibilities:

| Responsibility | Canon owner | Also implemented in `apps/web` |
|---|---|---|
| Execute provider mutations | Hermes + runtime adapters | `app/api/capability/execute/route.ts` tries Hermes (L299–350). If that fails it falls back to "governed execution" in process (header comment L8; error handling L914–915), calling `api.github.com` directly (L459–518) |
| Provider credentials | Tenant ConnectionBinding | Same file, L62–64: one process-wide `GITHUB_TOKEN \|\| GH_TOKEN \|\| GITHUB_MODELS_TOKEN` |
| Sign ActionReceipts | Hermes | `lib/capability/receipt-verifier.ts`: `hmacSign` (L68), `signActionReceipt` (L132). No HMAC signing exists in `services/hermes/src` |
| Write canonical records | Spine / pipeline | `lib/capability/authority-store.ts`: `INSERT spine.decision_records` (L419, 510, 642), `UPDATE spine.work_records` (L714), `UPDATE spine.kpi_signal_links` (L732), `UPDATE spine.account` (L785). Also `lib/spine/create-canonical-work-record.ts:153` and `app/api/capability/approve/route.ts:305` |
| Hermes endpoint | Required configuration | L56–57: if `HERMES_URL` is unset, defaults to `https://integratewise-hermes-test.connect-a1b.workers.dev` (a test worker under the retired brand) |

**Why it matters.**
- The journey certified on 21 Oct (`docs/evidence/2026-10-21/first-successful-run/`) explicitly goes through this fallback. So "Approve → Hermes → source tool" currently means "Approve → Next.js route → GitHub with a platform token".
- The certification's own phase N, "Real provider execution", is BLOCKED on a live connector.
- Every tenant's approved action would run with the same platform credential.
- If prod lacks `HERMES_URL`, approvals dispatch to a test worker.

**Minimum repair.**
1. Delete the in-process execution path. If Hermes is unavailable, fail closed.
2. Remove the `HERMES_URL` default; fail at boot when it is unset.
3. Move receipt signing into Hermes. `apps/web` only verifies receipts.
4. Route the canonical writes through `services/spine` or pipeline APIs.
5. Extend GATE-01 to `apps/**`: no `spine.*` writes, no provider hostnames, no provider tokens.

**Verify by.**
- The extended gate passes.
- Re-running the renewal-risk journey produces a Hermes-signed receipt.
- With Hermes stopped, the journey fails closed.

**Status (21 Oct, iteration 3; working tree, uncommitted):** steps 1 and 2 repaired.

In `app/api/capability/execute/route.ts`:
- The in-process executor and every provider token are removed (952 → 462 lines; no `api.github.com`, `GITHUB_TOKEN` or `GH_TOKEN`).
- Execution happens only through Hermes, in every environment.
- `HERMES_URL` is required: 503 `hermes_not_configured` if unset.
- Hermes "accepted but not reconciled" now returns 202 pending and is never recorded as reconciled.

In `app/api/connectors/[provider]/{connect,callback}`, the own-OAuth routes return 410 `own_connections_retired`.

Evidence: the execute route has 9 tests and the retired-route test 6. The apps/web evidence run passed 22 files and 157 tests; `tsc` is clean.

**Open:** steps 3–5 — receipt signing in Hermes, canonical writes through Spine/pipeline, and GATE-01 extended to `apps/**`.

### FI-03 — An AI host can approve its own action

**Evidence.**
- `approve_action` is one of the 29 public MCP tools. `services/mcp-connector/server.json` describes it to every host as *"This is the human approval gate."*
- The handler (`src/continuity-bridge.ts:2375`) checks only `canApprove(actor)`. That function (L1430) is true for roles admin, approver, manager and owner, and the actor is the human principal behind the host's OAuth session.
- I searched `services/mcp-connector`, `services/govern` and `packages/capability`. None of them checks for human presence, step-up or out-of-band confirmation, and none rejects an approval coming from the session that proposed the plan.

**Consequence.** Suppose ChatGPT or Claude is connected with the founder's OAuth session (role `owner`). It can call `prepare_action` and then `approve_action` on the same plan in one conversation. The host's "allow this tool call?" prompt is host UX: Spine does not enforce it, and the user can switch it off.

**Canon violated.**
- INV-38-9: no autonomous consequential writes.
- INV-38-3: proposer ≠ approver.
- The public positioning: *"AI builds the context. Humans keep the authority."*

**Minimum repair.**
1. Over MCP, `approve_action` creates an approval request and returns a Workbench link. The approval itself happens only in an interactive Workbench session (later also push or passkey).
2. Record `proposed_by` (host, client and session) on every ExecutionPlan. Govern rejects approval from the same client or session.
3. Correct the `server.json` description.

**Verify by.** A negative test where one MCP session prepares and approves the same plan, expecting rejection. Approval from the Workbench succeeds.

**Status (21 Oct, iteration 3; working tree, uncommitted):** repaired.
- MCP `approve_action` never approves. It returns a link to `/workspace/approvals?plan=…&decision=…`.
- The schema is strict, so caller-asserted `interactive_confirmation` and `user_presence_token` are rejected.
- Govern is never called from MCP approval.
- Evidence: `continuity-bridge.test.ts` "FI-03: a host cannot claim human presence to approve over MCP". mcp-connector: 14 files, 137 tests pass; `tsc` is clean.

**Still open:** proposer ≠ approver in Govern for Workbench approvals.

**YC note.** Once fixed, this is a real insight for the application. MCP lets an AI call tools, but that does not make approval safe: a host holding a person's token can satisfy any approval it can reach.

## High

### FI-04 — Memory: one database, five writer services, three vocabularies

**Physical layout.**
- `services/intelligence` owns the memory migrations (`migrations/d1_memory.sql`, `d1_knowledge.sql`). At top level it binds only D1 `spineworkspace-spine-cache`.
- Five more services bind the same database read/write: pipeline (`CACHE_DB`), knowledge, gateway, continuity and the agent runtime.
- The user, AI and org planes are separate tables, isolated by query discipline, not by credentials.
- Doc 38 calls this store "authoritative" while its name says "cache".

**Writers of `org_memory`.** Eight code sites across five services:

| Service | Code site |
|---|---|
| pipeline | `src/index.ts:308`; `src/memory-promoter.ts` |
| intelligence | `src/memory/evolutionary-memory.ts:113`; `src/handoff/outcome.ts:106` |
| knowledge | `src/memory-consolidator.ts:895`; `src/index.ts:1108` |
| gateway | `src/host-execution.ts:743` |
| continuity | `src/continuity-assembler.ts:282` — an in-place `UPDATE` of approved content from the read path |

**Lifecycle values.** Three vocabularies are in use, and no CHECK constraint exists:

| Source | Values |
|---|---|
| Promoter (`memory-promoter.ts:119`) | `"approved" \| "staging"` |
| `pipeline/migrations/0014_org_memory_continuity_contract.sql` | `governance_state` default `'pending_review'` |
| `intelligence/migrations/d1_knowledge.sql` | default `'staging'` |
| Triage canon | `candidate → pending_approval → published` |

**Scope enum.** `packages/hermes-spine-memory/src/types.ts:50` defines `MemoryScope = "personal" | "org" | "ai"`. The canon defines five scopes: personal, conversational, agent, org-staging and org-published.

**Derived approval.** `knowledge/src/memory-consolidator.ts` (L369, 414, 442, 495) writes a consolidated memory as `approved` whenever every source item was approved. No human approves the consolidated text itself.

**Conformant parts.** `memory-promoter.ts:185` `isAiOrigin()` forces AI-origin events into staging, and most other writers write `staging`.

**Impact.**
- A writer that omits the column creates `pending_review` rows. That value is not in the promoter's vocabulary, so review queues keyed on `staging` miss them.
- Approval can be inherited without review.
- "Three planes vs. five scopes" is not a documentation debate: the code implements three.

**Minimum repair.**
1. Define one lifecycle enum, shared by Zod and a SQL CHECK. Map `pending_review → staging` and `published → approved`.
2. Make the pipeline promoter the only writer of `org_memory`. Other services submit candidates on `MEMORY_PROMOTE`.
3. Land consolidations in staging, or record an ADR permitting deterministic derivation.
4. Move grounding state out of `content`.
5. Give `personal_memory` its own binding or database.

### FI-05 — Two triage systems that don't connect

**The Triage Bot that doc 38 describes** (`services/iw-agent-runtime/src/agents/triage-agent.ts`) behaves correctly in isolation: it redacts secrets and PII (`redactTriageText`, L78) and writes only `triage_items` (L319, L381). But no other component ever reads `triage_items`.

**The path that actually feeds memory** is different:
- `triage_results` is written by `services/knowledge/src/triage-bot.ts:109`, `knowledge/src/index.ts` (L472, 1555, 1703) and `pipeline/src/index.ts:392`.
- The consolidator reads it through `GET /v1/triage/approved`. `knowledge/src/index.ts` registers that route twice (L522 and L1583); only the first registration is reachable.

**Credential boundary.** The agent runtime binds the same database that holds `org_memory`. Triage activation condition #6 ("direct canonical writes impossible by credentials/bindings") is therefore not met.

**Minimum repair.**
1. Keep one triage. The knowledge path appears to be the wired one: route `triage-agent` output into it, or retire `triage-agent`.
2. Delete the duplicate route.
3. Give triage a binding that cannot reach `org_memory`.

### FI-08 — Status claims run ahead of the evidence

**Claimed.** `docs/evidence/2026-10-18/executive-baseline-velocity-report-and-yc-playbook.md` says "100% platform completion" and "Customer Zero E2E 100%".

**Shown by the repo's own evidence:**
- runtime-canon-conformance: 61 of 86 tasks done;
- `release-evidence-manifest.md`: 13 UNVERIFIED and 5 BLOCKED;
- no conformance evidence file records a CONFORMANT verdict;
- runtime-verification-certification: **CONDITIONAL PASS**, 15 of 16 phases, run on a local dev mesh on 2026-09-14, with phase N ("Real provider execution") BLOCKED;
- the 21 Oct journey was verified with in-process and integration harnesses;
- production hosts do not resolve (FI-01).

Your own `docs/marketing/MARKETING-CLAIM-VALIDATION-GATE.md` prohibits "fully verified" claims without proof.

**Repair.** Replace percentages with a ledger of what a user can do today, each line linked to evidence (04 §1). If a YC partner catches one inflated claim, they will discount every other claim in the application.

### FI-09 — Four wedges in your own documents

| Source | Wedge |
|---|---|
| 18 Oct YC playbook | "Account 360 + Cross-Host Continuity via Spine Network MCP" |
| `docs/marketing/POSITIONING-DIFFERENTIATION.md` | Lists presenting Account 360 as a day-one feature as a *mistake* |
| Your positioning (21 Oct) | A shared workbench for people and their AI twins |
| The only journey proven end to end (21 Oct) | Renewal risk → Twin proposal → approval → GitHub issue → verification → KPI refresh |

**Resolved (21 Oct).** The first workflow is **Account Success + Technical Account Success** (CSMs and TAMs): the account team's recurring work on each account. Renewal risk is one example job. The verified example — a renewal-risk signal that becomes a GitHub issue — is a CSM-to-TAM handoff, so the wedge, the new positioning and the evidence agree. The domain specification is the *Accounts Intelligence* model (14 tables, 233 fields); see 02 §9 and 04 §2.

### FI-13 — Many workbench UIs

**Outside the repo:**
- `NirmalPrinceJ/Business_Intelligence` (Lovable): the full workbench UX, running on mock data by default.
- A Lovable TAM app wired to its own Supabase.

See 04 §2.

**Inside `apps/web/components`,** five view families cover the same ground:

| Family | Files | Lines | Notes |
|---|---|---|---|
| `l1` | 283 | 65.7k | Bound into My Work through `lib/projection-registry/view-bindings.ts` |
| `domain-views` | 436 | 49.4k | Imported by only 11 files |
| `views` | 52 | 17.4k | |
| `workbench` | 51 | 11.9k | |
| `workbenches` | 28 | 7.0k | |

**Other apps:**
- `apps/platform` (24 pages) repeats My Work, Approvals and Workbench. Its host, `platform.spineworkspace.com`, has no DNS record.
- `apps/connector` and `apps/one-access-console` share a structure and have diverged (17 files differ).

**Minimum repair.**
1. Declare `apps/web` + `components/l1` the UI of record.
2. Freeze `domain-views`, `views` and `workbench(es)`; delete each once its bindings have moved to `l1`.
3. Limit `apps/platform` to operator/admin scope.
4. Keep the Lovable apps as design references.

## Medium

### FI-06 — Doc 38 lists the wrong 29 MCP tools

**The code is consistent.** `PUBLIC_CONTINUITY_BRIDGE_TOOL_DEFINITIONS` equals `server.json`, enforced by `src/server-json-parity.test.ts` (ADR-2026-09-27-02).

**Doc 38 §4.1 shares only 14 of the 29 names.**

- **Listed but non-existent (15):** `get_account_team`, `get_contacts`, `get_stakeholders`, `get_risk_register`, `get_account_health`, `get_entity_timeline`, `get_provenance`, `get_source_record`, `get_audit_log`, `get_kpi_correlations`, `get_decision_lineage`, `update_work_status`, `get_timeline`, `get_milestones`, `get_upcoming_renewals`. Several of these are account-specific, which contradicts the requirement that the platform stay domain-agnostic.
- **Real but omitted (15):** `ask_twin`, `assign_twin`, `get_prepared_work`, `get_available_actions`, `get_action_plan`, `get_my_continuity`, `get_my_focus`, `get_context`, `get_changes`, `get_related`, `get_history`, `get_commitments`, `get_decisions`, `get_permitted_memory`, `get_relevant_knowledge`.

**Also stale.** `mcp/server.json` (deprecated) claims 29 tools but contains 19.

**Repair.**
1. Regenerate doc 38 §4.1 from `server.json`.
2. Add a doc-parity test.
3. Delete `mcp/server.json` and its `.bak`.

### FI-07 — Two sources of truth for eligibility

This is the precise form of the "host-connected capabilities vs. Workbench" confusion.

**Conformant.**
- `discovery-agent.ts` writes only `discovery_scans` (L145) and treats an unreadable permit envelope as "never eligible" (L259).
- `spine.connection_binding` has one writer, `pipeline/src/canonical/connection-binding-store.ts` (L42, L111).

**The gap.**
- The discovery agent's permit envelope is `tenant_spine_config.connected_connectors`, not ConnectionBinding.
- That JSON list is rewritten by loader (`index.ts:433`, `540`), workflow (`index.ts:1218`) and connector (`routes/internal.ts:178`).
- A sync job can therefore make a provider "eligible" with no consent, health or grant record.

**Doc 38 also names the wrong inventory writer.** `platform.host_environment_inventory` is written by `integration-management-mcp/src/capability-registry-store.ts:372`, not by the Discovery Agent.

**Repair.**
1. Derive eligibility only from `connection_binding` (health + consent + grants).
2. Make `connected_connectors` a projection rebuilt from bindings, or delete it.

### FI-14 — A second MCP server with internal tools

**Evidence.**
- `apps/mcp-servers` (`spine-mcp-gateway`) registers 59 tool names. They include `agents_list`, `ai_chat`, `ai_list_models`, `approve_proposal`, `delegate_to_agent`, `fabric_chat`, `fabric_embed`, `fabric_vector_query` and `cloudflare_get_worker_status`.
- Its README states "Host Binding: `mcp.spineworkspace.com`", the canonical host of `services/mcp-connector`.
- Its `wrangler.toml` prod route is `mcp-gateway.spineworkspace.com`, which has no DNS record.

**Canon violated.** INV-38-6 and R9: only the 29 ratified tools are public, and internal families stay behind service bindings.

**Impact.** It is not reachable today. Deployed, it would expose internal tools and give hosts two different MCP surfaces.

**Repair.** Archive it, or fold anything unique into `services/mcp-connector`. Remove the README host claim.

## Low

### FI-10 — Retired brand on live paths

My earlier statement that the brand split was pervasive was wrong. The code is migrated:

- 106 `@spineworkspace/*` packages;
- no `integratewise-*` worker names;
- `integratewise` appears in 16 code/config files, against 1,812 for `spineworkspace`;
- `.kiro/steering` is already renamed (only the copies in `~/IW/Downloads` carry old paths).

What remains sits on request or tooling paths:

- the `HERMES_URL` default (FI-02);
- D1 `integratewise-signals`;
- your desk steering `spine-desk.md`, which points MCP at `https://mcp.integratewise.ai` (not in DNS);
- desk `STATUS.md`, which still refers to `INTEGRATEWISE_MCP_TOKEN`.

`AGENTS.md` allows leftover resource IDs as inventory. Defaults and URLs on request paths should not be left over.

### FI-11 — Two locked canons

`.kiro/steering/spineworkspace-locked-canon.md` (v2) says it supersedes `-v1.md`, but v1 still calls itself the authoritative source. Agents loading steering see both. Add a SUPERSEDED banner to v1 or archive it.

### FI-12 — Workflows live in the web app

- The 40 DAGs that doc 38 describes exist in `apps/web/lib/agents/role-domain-provisioner.ts` (40 `steps:` blocks).
- The role↔twin contract and `isAuthorizedRoleSpecialist` are in `packages/contracts/src/platform/role-twin-pairing.ts`, with tests.
- No runtime execution of the DAGs is evidenced.

This is the same pattern as FI-02.

## Confirmed conformant

- **MCP Pool is metadata-only.** `services/mcp-pool/wrangler.toml` has no D1, KV, R2, Vectorize or Durable Object bindings, only service bindings (PROVIDER_MANAGEMENT, TASK_MANAGEMENT, INTEGRATION_MANAGEMENT, SPINE).
- **The 29-tool surface is parity-tested.**
  - Write tools are annotated `GOVERNED_WRITE`.
  - `prepare_action` never executes.
  - Approval issues a single-use token bound to the plan's content hash, and Hermes re-verifies the chain.
- **Tenant isolation.** Certification phases B, I and M passed. F-V16 (cross-tenant continuity read) is CLOSED via assertion-gated middleware (`runtime-verification-certification/evidence/conformance-matrix.md`).
- **Agents and promoter.** The discovery agent fails closed, the triage agent redacts before persisting, and the promoter quarantines AI-origin events.
- **Reconciliation is wired.** Pipeline `/v1/spine/work/verify` (L2815) emits `reconciliation_completed` (L2834–2858), and the 21 Oct evidence shows it is now called.
- **Dev and test MCP endpoints are up** and reject unauthenticated calls (401).

## Corrections to earlier statements in this session

- **F1 (brand split "high, pervasive")** is downgraded to FI-10.
- **F3 (29-tool drift)** is a documentation error, not a code error, and doc 38 is 15 of 29 names wrong, not "slightly" off.
- **F6 (MCP Pool bindings)** is CONFORMANT.

## Repair order

Following `docs/canon/E2E-FIRST-DELIVERY-DOCTRINE.md`: one working journey first.

1. **Before the YC submission:**
   - FI-03;
   - the FI-02 minimum (fail closed, no `HERMES_URL` default, Hermes signs receipts) — estimate about two days;
   - FI-01, FI-08 and FI-09 (plan in 04).
2. **After submission:** the rest of FI-02 (canonical writes), then FI-04, FI-05, FI-07, FI-13, FI-14 and FI-06.
3. **Hygiene:** FI-10, FI-11, FI-12.
