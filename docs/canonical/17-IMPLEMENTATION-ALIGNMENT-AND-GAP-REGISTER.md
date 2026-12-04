# Implementation Alignment and Gap Register

**Class:** ALIGNMENT — this document **describes** the repository. It never defines architecture.
Where it disagrees with
[`00-SPINEWORKSPACE-SPINEINNOVLABS-CANON.md`](00-SPINEWORKSPACE-SPINEINNOVLABS-CANON.md), the
disagreement is a gap to close in code.

Part I maps the nine planes to real code. Part II is the ranked gap register.

Canon §28 sets the standard this document is held to:

> Readiness must be evidence-based across at least: implemented, wired, deployed and verified
> end-to-end. **Presence of code or a Wrangler manifest is not proof of production readiness.**

That is why several entries below downgrade a finding from "broken" to "dead" or "unwired" — and
why one stays **Not verified** rather than being closed on inference.

**Describes commit:** `0ebc224c` (main, with uncommitted changes across 38 files)
**Surveyed:** 2026-08-31 · 40 services · 58 packages · 15 apps
**Method:** every claim below was checked by reading the file it names. Claims that could not be
closed by reading code are marked **Not verified** rather than inferred.

### Amendment 2026-10-08 — Dynamic Tenant Binding Fabric (P0)

Founder correction: a first-customer / payment-failure certification exercise is the wrong
framing. SpineWorkspace must dynamically resolve and bind every tenant, workspace, connected
host, and authorized capability. Customer Zero is an ordinary tenant on the same fabric.

Canon: [`adr/ADR-2026-10-08-02-dynamic-tenant-binding-fabric.md`](adr/ADR-2026-10-08-02-dynamic-tenant-binding-fabric.md).
Revised P0: **Dynamic Multi-Tenant Authority and Binding Closure** (One Access + Flow D +
tenant-scoped Context Assembly + governed execution). Remaining live
`if (tenantId === iw-customer-zero)` product branches are defects, not dogfood entitlements.

This file is ALIGNMENT. It does not redefine architecture. The body below remains a 2026-08-31
survey; new binding-fabric evidence lives in `docs/evidence/2026-10-08/dynamic-tenant-binding-fabric.md`.

### Amendment 2026-10-08 — many-to-many membership persistence

`tenant_users.id` is no longer the principal primary key. Membership is
`(tenant_id, principal_id)` with `UNIQUE(tenant_id, email)`. Sync returns
`{ ok: false }` on a failed projection and the Gateway sign-in path responds
503. Identity-trust bypasses, Flow D certification, and Work-scoped Context
Assembly remain open. Evidence: `docs/evidence/2026-10-08/many-to-many-tenant-membership.md`.

### Amendment 2026-11-03 — re-survey against `696a650a`

Status deltas for G-02, G-05, G-07, G-10, G-13, G-14, G-21, Q-1 and the 2026-10-08 amendment,
plus new entries G-26–G-29, are recorded in the
[2026-11-03 re-survey addendum](#2026-11-03-re-survey-addendum--describes-696a650a) at the end of
this file. Evidence: `docs/evidence/2026-11-03/gap-analysis.md`. The body below remains the
2026-08-31 survey with dated addenda; the "Describes commit" header above is historical.

---

## Verdicts on the drifts named in the Founder Canon

The canon's drift list was written against the Aug 1 freeze. The tree has since moved past one of
its four items, so each was re-checked rather than carried forward.

### ADK middleware is a governance bypass — confirmed, but it was orphaned

**Status: RESOLVED (deleted 2026-08-31).**

The canon's description was accurate: `services/gateway/src/adk-middleware.ts` fabricated a
`Capability` with `requiresApproval: false` hardcoded (line 108) and dispatched straight to a
runtime (lines 114–128) with no Governance call, no Hermes and no authority check in 362 lines.

But it was **dead code** — nothing imported it outside its own test, and it was absent from the
Gateway's `index.ts` and `runtime-wiring.ts`. It was a _latent_ bypass waiting to be wired by
someone who assumed it worked, not an active hole.

The correct action was therefore deletion, not redesign. The file and its test were removed; no
dangling references remain.

### Hermes n8n-first orchestration and `spine.write` — already fixed

`services/hermes/src/orchestrator.ts:130–139` rejects both `spine.write` and `http.request` with
`ungovernedNodeError`, and states the canon's own reasoning in the comment: a Spine write from an
orchestration node bypasses Pipeline promotion; an arbitrary HTTP node bypasses capability
resolution and Governance. The n8n-first path is gone from the orchestrator.

_Loose end:_ the string `n8n` still appears in `services/hermes/src/types.ts` and `index.ts`.
Probably inert handoff-adapter typing, but unread — it should be removed or explicitly scoped so
the next audit does not re-flag it.

### Capability Fabric → Governance → Hermes — correctly built

Not a drift. This is the strongest part of the codebase and matches the canon's authority boundary
precisely.

- `services/capability/src/index.ts:51` — _"Descriptive catalogue only. Resolution, governance and
  approval happen in the Governance service."_
- `services/govern/src/index.ts` — owns `/v1/capability/prepare`, `/v1/approvals`,
  `/v1/authority/{decisions, approvals/consume, idempotency/claim, reconciliations}`
- `services/hermes/src/authority.ts:2` — _"Hermes reads its authority from Governance, never from
  itself."_ Line 115 **fails closed**: a Governance outage is refused rather than read as
  "not replayed."
- `services/gateway/src/workbench-capabilities.ts:928,462` — plans are prepared and signed before
  reaching an approval surface; status `pending_approval`.

**Per canon §5, this separation should not be redesigned.**

### MCP Pool staying out of the core data path — NOT VERIFIED

The _shape_ is right: `services/mcp-pool/src/` is built as a registry and router
(`registry.ts`, `pool.ts`, `invocation-router.ts`, `manifest-loader.ts`, `health-monitor.ts`),
and the Workbench data plane runs through Projection and context-fetch on separate Gateway routes.
`services/gateway/src/index.ts:1687` confirms `/api/v1/capabilities/resolve` is introspection, not
execution.

**The L1 read path was not traced end to end.** This is deliberately left open. The canon's own
warning was that MCP Pool had previously been accepted "without actual routing evidence," and
converting an architectural intention into an implementation claim is the exact failure mode this
document exists to prevent.

---

## Nine planes → code

| #   | Plane                         | Status    | Implementation                                                                                                                                                |
| --- | ----------------------------- | --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | **Identity & Authority**      | Question  | `packages/auth`, `packages/rbac`, `packages/tenancy`, `services/tenants`, `apps/one-access`, `apps/one-access-console`, `apps/auth`                           |
| 2   | **Ecosystem & Integration**   | Aligned   | `services/connector`, `connector-sync`, `mcp-connector`, `webhook-ingress`, `marketplace-installation`, `packages/connectors`, `packages/connector-contracts` |
| 3   | **Discovery & Activation**    | **Gap**   | `apps/activation` (UI), `gateway/platform-discovery.ts`, `gateway/platform-catalog.ts`                                                                        |
| 4   | **Ingestion & Normalization** | Aligned   | `services/gateway`, `loader`, `normalizer`, `pipeline`, `store`, `folder-watcher`, `packages/loader`, `packages/normalizer`                                   |
| 5   | **Spine & Continuity**        | **Gap**   | `services/spine`, `knowledge`, `continuity`, `context`, `signals`, `packages/spine-schema`, `spine-entities`, `hermes-spine-memory`                           |
| 6   | **Projection & Experience**   | Naming    | `packages/projection-engine`, `projection-contracts`, `services/projection`, `context-fetch`, `packages/workbenches`, `apps/web`, `apps/workspace`            |
| 7   | **Cognitive & Agent Runtime** | Partial   | `services/twin-orchestrator`, `iw-agent-runtime`, `agent-registry`, `intelligence`, `packages/adk`, `packages/model-gateway`                                  |
| 8   | **Capability & Governance**   | Strongest | `services/capability`, `govern`, `mcp-pool`, `packages/lib/capability-fabric`, `packages/spine-network`                                                       |
| 9   | **Execution & Closure**       | Aligned   | `services/hermes`, `services/pipeline/promotion`, `packages/core/execution-orchestrator`, `services/workflow`                                                 |

### Plane notes

**1 — Identity & Authority.** Well covered, with one open question: the Gateway carries **both**
`clerk-auth.ts` and `descope-auth.ts`. "One Auth" with two identity providers wired needs a stated
reason — mid-migration, or deliberate IdP layering — or it becomes a drift by accident. _Needs a
founder or engineering answer, not a code change._

**3 — Discovery & Activation.** The weakest plane. **Activation Bridge** — the canon's runtime
configuration compiler, distinct from the human-facing Activation Manager — has zero presence by
name. **Discovery Engine** matches only UI components and knowledge search, not a discovery
service. `packages/bootstrap` has no `src/`. The capability may exist under other names; the
naming does not survive a canon reader's grep, which is the test that matters for a freeze.

**4 — Ingestion.** Gateway → Loader → Normalizer → governed writers all present. Flows A/B/C/D are
not labelled as such in code — a vocabulary gap, not a capability one.

**5 — Spine & Continuity.** The Business Spine is real and well built. The continuity model is
not: only **two** memory scopes exist where canon mandates three. See `G-01`, `G-02`.

**6 — Projection.** Projection Engine and Active Context Bundle both exist and are wired.
"Workbench Contract" does not exist under that name. The word _Workbench_ is overloaded — see
`G-04`.

**7 — Cognitive & Agent Runtime.** Twin, ADK and model routing are present. **Spine Agents** as
canon defines them are not first-class; `services/agent-registry/src` is a single file. Blocked
behind the memory-scope work.

**9 — Execution & Closure.** Outcome → reconciliation → governed promotion → projection
invalidation is implemented end to end. `services/pipeline/src/memory-promoter.ts` enforces the
canon invariant directly: Twin-sourced writes can **never** auto-promote into organizational
memory, landing in `staging` pending approval. This is the invariant already working in code.

---

## What is already canonical and should not be touched

Recorded explicitly, because an alignment document that only lists problems invites unnecessary
redesign:

- Capability / Governance / Hermes separation, including fail-closed behaviour on Governance
  outage.
- Hermes' refusal to perform canonical Spine writes.
- Governed memory promotion, including the rule that AI-sourced observations never auto-promote.
- Projection Engine as the sole composition layer, and the Active Context Bundle.
- Outcome → sync → verify → reconcile → projection invalidation.

---

# Part II — Gap Register

Ranked by structural consequence, not by effort.

---

## G-01 · Three continuity domains collapsed into two — **CLOSED 2026-08-31**

**Was:** `packages/hermes-spine-memory/src/types.ts:29` defined
`MemoryScope = "personal" | "org"`, and the namespace header described `personal:user:{id}` as
holding _"twin chat history, personal notes"_ — one namespace, two participants. `routeTwinMemory()`
could only route Twin into `personal` or `org`; AI had no namespace of its own.

**Now:** three scopes — `org` (tenant-addressed), `personal` (user-addressed), `ai`
(agent-addressed). Twin defaults to its own `ai` continuity. Every scope refuses to resolve without
the subject it addresses, rather than falling back to another participant's id. 27 tests added; the
package previously had none.

**Also fixed:** a latent round-trip bug where `dbNameFromPath(ns.path)` and `ns.dbName` produced
**two different database names for the same namespace**. The path grammar is now uniformly
`{scope}:{subjectType}:{subjectId}`.

**Decision:** [ADR-2026-08-31-02](adr/ADR-2026-08-31-02-three-continuity-scopes.md)

**Correction to the original assessment:** this register previously implied live commingled data.
It does not exist. `packages/hermes-spine-memory` has **zero consumers**; `services/continuity`
binds D1 exclusively and no longer has a CouchDB client; `apps/web/lib/core/twin-memory/store.ts`
is an in-memory `Map` marked dev-only. **No CouchDB memory databases are provisioned, and AI
continuity has no persistent home today.** No migration was required — see `G-10`.

**Note:** the promotion side was already correct — `memory-promoter.ts` never auto-promotes
AI-sourced writes. Unchanged.

---

## G-02 · Personal Contextual Spine does not exist — **CRITICAL**

**Code:** no match for the term anywhere across `services`, `packages`, `apps` or `contracts`. The
closest construct is the `personal` memory namespace, which is a memory store, not a contextual
spine.

**Canon:** a first-class personal context plane, distinct from both organizational Spine truth and
AI continuity, with its own privacy boundary and governed promotion rules.

**Decision:** [ADR-2026-08-31-03](adr/ADR-2026-08-31-03-personal-contextual-spine.md)

---

## G-03 · "Twin Workbench" contradicts "AI Workbench" — **CRITICAL**

Two live documents, two different models — and this is the drift that caused the whole class of
problem.

**Code / docs:**

- `apps/web/public/docs/architecture/PRODUCT_FRAMING_LOCK.md` §8, §15 — defines _Twin Workbench_
  as "the agentic work environment used by the user's Twin." Per-user, Twin-owned. Was still
  marked **CURRENT PRODUCT FRAMING**.
- `docs/architecture/SPINEWORKSPACE_CANONICAL_PRODUCT_MANUAL.md` — headed _"THE DEFINITIVE
  END-STATE MODEL… frozen source of truth."_ Lists **Twin Workbench** as architectural layer 10
  and **Coworker** as layer 9.

**Canon:** _Twin is not the AI Workbench._ Twin is the human-facing AI coworker operating inside
the AI Workbench, which hosts Twin **and** Spine Agents.

**Decision:** [ADR-2026-08-31-01](adr/ADR-2026-08-31-01-ai-workbench-supersedes-twin-workbench.md).
Both documents have been stamped superseded.

**Coworker — RESOLVED against the Founder Canon.** This was previously recorded as needing a
founder decision. The Founder Canon settles it: "coworker" appears only as a **common noun
describing Twin** — _"Twin is the human-facing contextual AI coworker operating within the AI
Workbench"_ (§0.3 item 6, §32) — never as a distinct layer or component. Appendix C item 5 names
the human-AI interface as **Twin**, with no Coworker beside it.

So the Product Manual's layer-9 _Coworker_ is **retired, absorbed into Twin**. Not a separate
concept, not a second orchestration authority.

---

## G-04 · "Workbench" means several different things — **PARTLY CLOSED 2026-08-31**

### Correcting the original entry

This entry originally said `WorkbenchType` was a departmental enum competing for the word, and
prescribed "rename the departmental lens — mechanical but wide." **Both halves were wrong**, and
the correction matters more than the original finding.

**`WorkbenchType` was dead.** `packages/types/src/projection-layers.ts` had **zero importers** —
all 25 exports unreferenced. The apparent hits on `Twin` (1,179), `Insight` (52), `Correlation`
(21) and `WorkbenchContext` (5) were coincidental collisions with types defined independently
elsewhere; none imported from this file.

**The live departmental model is somewhere else, and it is load-bearing.**
`packages/workbench-config` and `packages/workbenches` carry the real departmental surface, and
they are consumed by the Gateway (`projections.ts`, `cors.ts`), the Projection Engine, and
`services/projection`. Critically, `DomainWorkbench` carries a **`hostname`** field — these map to
deployed subdomains. Renaming them is not a mechanical rename; it is a routing, CORS and
deployment change.

**There are at least three senses in play, not two:**

| Sense                        | Where                                               | Example values                           |
| ---------------------------- | --------------------------------------------------- | ---------------------------------------- |
| Participant class _(canon)_  | `00-SPINEWORKSPACE-CANON.md`                         | Human Workbench, AI Workbench            |
| Department / domain _(live)_ | `packages/workbench-config`, `packages/workbenches` | cs, finance, engineering, founder        |
| Surface / modality _(live)_  | `apps/web/components/workbenches/`                  | email, calendar, tasks, inbox, approvals |

### Action taken

`packages/types/src/projection-layers.ts` **deleted**, and its barrel export removed from
`@spineworkspace/types`. Beyond squatting on `WorkbenchType`, it defined **`TwinWorkbench`** — the
exact term superseded by [ADR-2026-08-31-01](adr/ADR-2026-08-31-01-ai-workbench-supersedes-twin-workbench.md)
— and being barrel-exported made it reachable by autocomplete and adoptable at any time. Same
shape as `G-06`: dead code encoding a superseded model.

Deleted rather than renamed, because renaming would have preserved a duplicate of a model the live
packages already implement better. Full suite before and after: identical (61 failed / 50 passed —
all pre-existing unresolved imports in an unbuilt workspace).

### Deliberately not done

**The live departmental surface keeps its name.** Renaming it would touch ~315 files plus Gateway
CORS and hostname routing, to resolve a vocabulary concern. That is a bad trade, and the canon does
not require it — canon requires that _Workbench_ mean participant class in canonical documents and
new work, not that every existing identifier be rewritten.

Note the live app layer already disambiguates better than the dead type did:
`apps/web/lib/core/workbenches/types.ts` uses **`DepartmentWorkbench`**.

**Open:** whether to adopt `DepartmentWorkbench` / domain-lens naming consistently in new code. A
naming convention question, not a refactor.

---

## G-05 · Spine Agents are not first-class — **HIGH — contract enforced, live run still open**

The Spine Agent contract is now a checked record: `agent_id`, `tenant_id`, `owner_id`,
`purpose`, `allowed_scopes`, `capability_grants`, `memory_namespace`, `risk_policy`,
`lifecycle_status`, and `policy_version`. Context release and capability selection refuse an
agent with no contract or a disabled/retired lifecycle. Hermes refuses an agent actor on the
same contract before any provider call. Registration stores the contract and will not leave a
disabled agent assignable.

Still open: the agent registry and the context-boundary registry are separate stores, so a
contract written at registration is not yet the same row the boundary reads. No live provider
round trip has been recorded across all 16 loop stages. See
[ADR-2026-11-13-01](adr/ADR-2026-11-13-01-work-loop-and-agent-contract.md).

**Canon:** governed organizational AI actors carrying identity, authority, memory namespace and
capabilities, cooperating through shared Work and evidence state rather than agent-to-agent
re-explanation.

**Depends on G-01** — agents cannot have memory namespaces until the scope model supports them.

---

## G-06 · Orphaned governance-bypass middleware — **RESOLVED 2026-08-31**

`services/gateway/src/adk-middleware.ts` — 362 lines, `requiresApproval: false` hardcoded at line
108, direct runtime dispatch at 114–128, zero importers outside its own test. Harmless as it
stood; a live bypass the moment anyone wired it.

**Action taken:** file and test deleted. No dangling references remain.

---

## G-07 · Activation Bridge and Discovery Engine unfindable — **HIGH**

Plane 3 has no named home.

**Code:** no match for Activation Bridge. Discovery Engine matches only UI components and
knowledge search. `packages/bootstrap` has no `src/`. What exists: `apps/activation` (UI),
`gateway/platform-discovery.ts`.

**Canon:** Discovery Engine discovers data, systems, models, agents and capabilities. Activation
Bridge compiles runtime configuration — distinct from the Activation Manager surface.

**Action:** establish the canonical name → implementation mapping, or build what is missing.
Either resolution is acceptable; leaving the plane unnameable is not.

---

## G-08 · Documentation has no single canonical root — **MEDIUM (partially addressed)**

**State at survey:** 2,586 md/mdx files across three roots — `docs/` (5),
`apps/docs/` (1,921), `apps/web/public/docs/` (661). **Four** documents claimed canonical
authority and disagreed with each other. ADR numbering collides: two independent sequences both
start at `ADR-001` (`apps/docs/internal/adr/decision-register.md` 001–014, and
`apps/web/public/docs/adr/` 001–007).

**Addressed:** `docs/canonical/` now exists with the CANON / ALIGNMENT doctrine, source
precedence, and date-namespaced ADR IDs that cannot collide with either legacy sequence. The two
competing canonical documents are stamped superseded.

**Further addressed (2026-10-06):** `07-FULL-ARCHITECTURE-ASCII-MAP-AND-FLOWS.md` is the
mandatory full architecture map (`ADR-2026-10-06-03`); operating pack companions point to it;
legacy slot `07-INGESTION-FOUR-FLOWS-AND-GOVERNED-WRITES.md` is a supersession pointer only.

**Remaining:** merging the two legacy ADR sequences into this tree, and consolidating the three
documentation roots. Both are disruptive moves that deserve their own change.

---

## G-09 · Contracts tree is one-eighth built — **LOW**

Contracts exist, but not where canon looks.

**Code:** `contracts/` holds only `shared-workbench/`. Authority contracts live in
`services/govern`; projection contracts in `packages/projection-contracts`.

**Canon:** `/contracts/` covering schemas, commands, events, capabilities, projections, authority
and executions.

Largely a **topology** gap — most contracts exist, they are simply not collected.

---

## G-10 · The continuity substrate is designed but unwired — **HIGH** _(new, found 2026-08-31)_

AI continuity has no persistent home. Neither candidate substrate is live.

**Code:**

- `packages/hermes-spine-memory` — a complete CouchDB substrate (client, namespaces, continuity
  object CRUD) with **zero consumers**. Nothing imports it.
- `services/continuity` — binds `env.DB` (D1) exclusively. Its `wrangler.toml` carries the note
  _"SUPABASE\__ secrets removed — service uses env.DB (D1) exclusively (DECISION 22)"\*, and
  `src/couchdb.ts` no longer exists.
- `apps/web/lib/core/twin-memory/store.ts` — in-memory `Map` implementation, headed _"Production:
  Replace with Supabase or database backend."_

**Consequence:** the three-domain model now exists correctly in types (`G-01`), but nothing writes
through it. Twin's working memory does not survive a process restart.

**Stale documentation to correct:** `services/continuity/README.md` still instructs
`wrangler secret put COUCHDB_URL / COUCHDB_USER / COUCHDB_PASSWORD`, and
`apps/web/public/docs/internal/status/SERVICE_ARCHITECTURE_REPORT.md` lists a `src/couchdb.ts` that
no longer exists. Both imply a CouchDB deployment that is not there.

**Decision needed:** which store backs AI Continuity Memory — the existing CouchDB substrate, D1
alongside `services/continuity`, or something else. This is an architecture choice, not a cleanup.

---

# 2026-09-27 verification addendum — describes commit `4b05d4cb0`

Re-surveyed the estate after the September freeze work. Verified green today:
`scripts/validate/validate-mcp-registry.mjs` (86 persisted MCP, 88 semantic capabilities, 16
profiles), `scripts/project-profiles.mjs --check`, and `scripts/customer-zero-gate.sh`
(170 tests across six suites — proof-harness 54, onboarding guard 28, context actions
46, action ledger 24, BFF boundary 8, MCP-pool parity 10). The OmniRoute daemon
profiles (`~/.omniroute/profiles/{customerzero,dev,external}.json`) now carry
`strategy: capability_tiered`, completing the `config/model-routing.toml`
(2026-09-19.freeze) projection.

Entries G-11 through G-15 are new findings. Earlier entries were not re-audited.

---

## G-11 · Provider/External-Account resolution lives only on an unmerged branch — **HIGH**

**Code on `main`:** `apps/web/app/api/onboarding/host-discovery/route.ts` emits
`{provider, account, hosts}` tuples and `scripts/inventory/discover-host-estate.mjs` writes
`config/capabilities/continuity-graph.json` — but nothing on `main` resolves those
strings into canonical ExternalAccount entities.

**Exists on `feat/one-auth-hosts`** (10 ahead / 101 behind `main`; merge-base
`67b3fa95f`, 2026-09-20):

- `config/providers/provider-registry.json` — 56 providers with declarative
  alias→canonical normalization, `fingerprintTemplates`, per-provider
  `identityProbe` specs, and human-verified `knownAccounts`.
- `scripts/resolve-external-accounts.mjs` — staged PASS 1–4 resolver (snapshot
  metadata → host/config evidence → non-destructive provider probes → human review).
- `config/capabilities/ecosystem-graph.json` — generated resolution output for
  `iw-customer-zero` (57 providers, 6-key `auth_graph`).
- `scripts/inventory/persist-ecosystem-graph.mjs` + `sql-migrations/d1/019_ecosystem_graph.sql`
  — persists resolved entities as `spine_entities` + new `spine_entity_links`.
- Canon 26–29 — Host Identity Federation, Secret Reference Hierarchy,
  Provider→External-Account Resolution, Unified Authentication Graph.
- Probe evidence in commit messages: `80baaf65c` (Vercel — five hosts share one
  `vercel:user:*` account).

**Hazard:** tip commit `3072aae4c` ("First Live Proof: Devin estate → Spine →
SpineWorkspace → Work → governed execution") is **local-only, not pushed**.
Safety bundle written: `iw-one-auth-hosts-backup.bundle`.

---

## G-12 · Orphaned 2026-09-26 commit chains — **HIGH** (rescued to branches)

`git fsck --unreachable` (2026-09-27) surfaced three chains with no containing
branch — remnants of deleted worktrees (`iw-current`, `fix/domain-taxonomy-gaps`,
`~/Github/worktrees/bindings`). Rescue branches created and bundled
(`iw-orphan-recovery-2026-09-27.bundle`):

| Rescue branch                            | Tip         | Unique vs `main` | Contents                                                                                                                                            |
| ---------------------------------------- | ----------- | ---------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| `recovered/workbench-l1-implementations` | `338bbef29` | 2 commits        | Real L1 implementations for the 7 planned subdomain workbenches, plus convergence changes across services — **581 files, +7,457/−4,871**              |
| `recovered/iw-current-continuity`        | `ff92e1690` | 36 commits       | Descope JWKS verification chain, deny-by-default AuthorityResolver, membership auto-provisioning, projection passthrough fixes, P0-C entry-to-continuity |
| `recovered/twin-local-sdk7`              | `bb4c64336` | 38 commits       | Same base plus AI SDK v7 typecheck fixes and branch-landing proof files                                                                              |

**Caution:** some orphan commits duplicate main content under different hashes
(e.g. `46d96a7c4` is the pre-merge twin of merged `4efe9250d` / PR #240; `338bbef29`'s
diff includes convergence noise beyond the workbench files). Reconcile by diff before
cherry-picking — do not assume all 36–38 commits are missing work.

---

## G-13 · GitHub Actions fails `startup_failure` on every run — **HIGH**

**Verified 2026-09-27:** `gh run list` shows every recent run — push and
pull_request, all branches — completing in 0s with `startup_failure`, including
`devin/storage-substrate` runs today at 05:15 UTC. No job starts; this is
account/billing-level, not a workflow bug. Consequence: the Customer Zero gate is
green locally but cannot gate PRs, and everything merged since the failure began is
CI-unverified.

---

## G-14 · Live data plane gated on pending secret rotation — **HIGH** (carried forward)

**2026-10-09 (OPS-01):** Verification hooks landed (`scripts/ops/g14-pre-rotation-checklist.mjs`,
`scripts/ops/g14-post-rotation-smoke.mjs`; evidence
`docs/evidence/2026-10-09/ops-01-g14-rotation.md`).

**2026-10-09 (Class A verify):** On the vault Descope project, all eight `iw-host-*` keys
already carry `host_adapter` and `iw-customer-zero:host` (explicit `--host-tenant`, including
`devin`). No re-mint and no deactivation. Class B dashboard rotations and the history purge
were not run. TEST gateway `/health` is 200; minted sessions for two test users are **401
Invalid audience**. G-14 stays **In progress**, not Release-ready.

Operational blockers carried from the 2026-09-20 session state; not re-verified
against providers today:

- Neon `neondb_owner` password rotation — blocked on `infisical login` for the
  write-back path; rotating without writing `DATABASE_URL` drops DB connectivity.
- Provider keys (OmniRoute, ZAI, Perplexity, SuperhumanDocs) require manual rotation
  in provider dashboards — no API path.
- Secret history purge pending a coordinated force-push; pre-rewrite bundle
  (`/tmp/iw-live-pre-rewrite.bundle`, ~254 MB) retained as rollback — confirm or delete.
- Netlify: three legacy sites in `Deploy failed`; needs `netlify login`.
- Perplexity Command Center sync: `auth-check-failed` on the `iw` profile daemon.

---

## G-15 · Seven domain workbenches are stubs on `main` while real implementations sit orphaned — **MEDIUM** → **CLOSED (no-op)**

`4efe9250d` (#240) shipped the admin nav with 7 `PLANNED.md` stub projections. Real
implementations exist on the rescued `338bbef29` (G-12): support ticket queue,
content asset pipeline, HR people directory, legal contract pipeline, ops incident
command, founderops decision queue, technical-account-success health — each wired to
`useSpineEntities` with local-first outbox writes, context publishing, Twin anchors,
and honest empty states. Landing the rescue branch closes this.

**2026-09-27 resolution:** triage showed all seven `apps/web/components/l1/<domain>/`
trees are already **byte-identical** between `main` and `338bbef29` — the real
implementations landed on `main` through a parallel merge (the orphan was a
pre-merge twin). No landing required; closed as no-op.

---

# 2026-09-27 merge-resolution addendum — describes `devin/one-auth-reconcile` + `devin/continuity-reconcile`

- **G-11 → resolved in PR #243** (`devin/one-auth-reconcile`, merge `a3c0eb780`).
  10 commits landed onto current `main`: provider registry + PASS 1–4 resolver +
  ecosystem-graph persistence + canon 26–29 + host access-key exchange. 8 conflicts
  resolved — key decisions: gateway keeps both session-JWT normalization and the
  opaque host-key exchange; `descope-auth` deny-by-default wins; host-adapters
  unions `jules` + `requiredSecretRefs`. Typecheck web+gateway clean, 14/14
  targeted tests pass.
- **G-12 → resolved in PR #244** (`devin/continuity-reconcile`, merge `e66e171f2`
  + `5f4d518ec`). `recovered/iw-current-continuity` (36 commits, 624 files)
  merged — P0-C funnel, JWKS, deny-by-default AuthorityResolver. 6 conflicts,
  all resolved to `main` (branch pre-dates merged work). `recovered/twin-local-sdk7`
  residual docs landed; its code (AI SDK v7 migration) was already on `main`.
- **G-15 → closed no-op** — orphan was a pre-merge twin (see above).
- **PR #242** (`devin/storage-substrate`) — runtime-certified on `gateway.test`
  this session: governed outcome → Neon `cz-test` canonical commit + timeline +
  D1 edge copies + idempotent retry, verified live.
- **Still open:** G-13 (GH Actions `startup_failure` — environmental/account),
  G-14 (pending secret rotation — owner action). The R9/R12/R19 boundary
  findings are resolved �� `check-architecture-boundaries` is all-green on
  `main` (R9 public MCP surface ratified via ADR-2026-09-27-01, R12/R19
  governed-writer confinement enforced).

---

## A note on "memory scope" meaning three different things

Not a gap, but a trap for the next reader. Three unrelated axes share the word _scope_:

| Location                                           | Axis                                        | Values                                              |
| -------------------------------------------------- | ------------------------------------------- | --------------------------------------------------- |
| `packages/hermes-spine-memory`                     | **Ownership / continuity domain**           | `org`, `personal`, `ai`                             |
| `apps/web/lib/core/twin-memory/types.ts`           | **Durability / lifetime**                   | `SESSION`, `WORKING`, `LONG_TERM`, `ORGANIZATIONAL` |
| `packages/context-contracts/src/active-context.ts` | **Retrieval facet** (Active Context Bundle) | `session`, `user`, `work`, `entity`, `organization` |

Only the first is the canonical three-domain model. The other two are legitimate but differently
named concepts, and both use `organization`/`ORGANIZATIONAL` in a sense that overlaps but is not
identical to `org`. Renaming is deferred — recorded so nobody "fixes" the wrong one.

---

## Open questions (not gaps)

Recorded because they need an answer from someone, not a code change from anyone.

| #   | Question                                                                                                                                                     |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Q-1 | The Gateway carries both `clerk-auth.ts` and `descope-auth.ts`. Is "One Auth" with two IdPs a migration in flight, deliberate layering, or accidental drift? |
| Q-2 | Is MCP Pool in the L1 read path? Requires tracing, not opinion.                                                                                              |

**Closed:** _"Is Coworker an aspect of Twin, or retired?"_ — answered by the Founder Canon. Retired, absorbed into Twin. See `G-03`.

---

## G-16 · `fetch_secret_refs` adapter identity is caller-supplied, not claim-bound — **CLOSED (PR #247)**

**Current enforcement (live-proven):** caller role + tenant + package target +
requested adapter + declared ref set + executable package state + server-derived
environment.

**Remaining:** the authenticated host identity is not yet cryptographically
bound to one adapter identity; `adapter_id` is still caller-supplied and
validated only against the package and adapter registry.

**Fix:**
1. Add `host_adapter` to the access-key / exchange claim contract.
2. Resolve it server-side in gateway principal normalization.
3. Forward it through the trusted gateway-to-connector assertion/context.
4. Require `actor.host_adapter === input.adapter_id === package.adapter_target`.
5. Remove any fallback that permits adapter selection from request input.
6. Add permit and mismatch-denial tests.
7. Re-run the deployed proof with a valid host attempting a second registered
   adapter's reference.

**Residual also disclosed:** `fetch_secret_refs` returns raw vault material;
prefer brokered/short-lived provider credentials when the provider supports
them.

**Resolution (2026-09-27, PR #247):** `customClaims.host_adapter` is minted into
the Descope access key; the gateway forwards it as `x-host-adapter` over the
trusted assertion channel; the connector requires
`actor.host_adapter === input.adapter_id === package.adapter_target`, fail-closed
with `adapter_identity_mismatch` audit. Claim-less host credentials are denied —
no request-input fallback. Live-proven on `mcp-connector-test` (permit, mismatch,
unbound). The remaining credential improvement is **credential material
minimization** — prefer scoped, short-lived grants or brokered execution where
provider capabilities permit — not identity binding.

---

## G-17 · Public authorization surface escalation + contract drift — **CLOSED (PR #250)**

External go-live review of `main@82ab3ed5e` surfaced a publicly exploitable
authority chain and four adjacent boundary defects on the MCP OAuth surface.

**Findings and resolutions:**

1. **Committed JWT fallback key (critical).** `DEFAULT_HS256_KEY` in
   `services/gateway/src/lib/jwt.ts` was a literal used for signing and
   verification whenever `OAUTH_PRIVATE_KEY` was unbound — it was unbound
   everywhere — so repository readers could mint valid bearer tokens with
   arbitrary claims. **Fixed:** HS256 is bound to env secret
   `OAUTH_HS256_SECRET` (Infisical + CF Secrets Store, gateway + connector,
   all envs); missing secret fails closed; the value was rotated so the
   committed literal is dead. **Residual:** the literal persists in git
   history — purge is the coordinated rewrite tracked under G-14.

2. **Self-registered privilege (critical).** `/oauth/register` persisted
   caller-chosen scopes and `grant_types` under `iw-customer-zero`, and the
   token endpoint minted `Admin` for `client_credentials`. **Fixed:**
   registration pins `authorization_code` + a fixed public scope set;
   `dyn_`-prefixed clients are refused `client_credentials` outright;
   machine grants mint `Member`, never `Admin`.

3. **Consent was a form field (critical).** `handleAuthorizeConfirm` bound
   the authorization code to a posted `tenant_id`/`user_email` — no
   authenticated human anywhere in the flow; the consent page also rendered
   attacker-supplied `x-tenant-id` headers. **Fixed:** consent requires a
   Descope session JWT verified against the project JWKS (RS256); the
   workspace is derived from the session's `dct` claim; `user_sub` is bound
   into the code and minted as the token subject.
   **Live-proven on `auth.test`:** form-only consent → 401; garbage token →
   401; real session → 302 → code → exchange → Member-scoped token for the
   verified tenant. **Also found live:** the gateway `/oauth/*` proxy threw
   on the consent 302 (streamed-body retransmission) — `redirect:"manual"`
   now returns it to the browser verbatim.
   **Residual:** the consent UX currently takes a pasted session token —
   wiring the real SSO-bound authorize redirect is the follow-up frontend
   item (G-18).

4. **Declared ≠ callable (reader drift).** The 24→29 public-surface
   expansions never updated `CONTINUITY_BRIDGE_SCOPE_MAP` or
   `UNSCOPED_BRIDGE_READ_TOOLS`, leaving ten readers unreachable under
   every token shape. **Fixed:** all 29 declared tools are mapped and
   listable.

5. **Personal-plane leak + handoff gaps.** `get_context_continuity` read
   `active_work_context` (keyed per user) tenant-wide; `/pending` listed
   every tenant package to any host; `/outcome` accepted reports from any
   tenant actor; reconcile failure returned 200 while the idempotency key
   turned retry into a silent duplicate. **Fixed:** context read scoped to
   `actor.user_id`; pending is adapter-scoped for host actors and empty for
   unbound hosts (humans keep the ops view); outcome enforces
   reporter==designated-host for host actors; duplicate idempotency keys
   replay reconciliation from the stored row (which now preserves the
   `reconciliation` block) and return an explicit `reconciled` flag;
   cross-package key reuse is `409 idempotency_conflict`.

**Evidence:** deployed `gateway-test`/`mcp-connector-test`; forged literal-
signed token rejected (`invalid_token: Invalid HMAC signature`);
verified-session consent → code → Member token; register probe pinned;
15/15 oauth tests incl. new regressions; all architecture-boundary rules
green.

---

## G-18 · Consent UX is token-paste, not SSO-bound — **CLOSED (PR #251)**

The token-paste consent is replaced by a browser-bound OIDC flow:
`/oauth/authorize` creates a server-side transaction (KV, 10-min TTL)
holding the client_id, whitelist-validated redirect_uri, resolved scopes,
client state, and an opaque consent nonce; unauthenticated callers are
routed through `/oauth/login` (PKCE S256 + server nonce/state) → Descope
OIDC authorize → `/oauth/callback` verifies the code exchange and the
id_token's signature/issuer/audience/expiry/nonce and establishes a
first-party session (opaque KV record + HMAC-sealed `HttpOnly; Secure;
SameSite=Lax; Path=/oauth/` cookie, 15-min TTL). Consent posts only the
opaque `txn` + `consent_nonce`; subject and tenant derive from the
verified session record; the transaction is consumed exactly once, on
the mint path. `/oauth/logout` clears it. Bearer session tokens remain
for non-browser consent (same verifier, not a form field).

Also fixed: `descopeJwks` cache is now keyed per project — a shared
cache previously let one project's keys poison another's verification.

Live-verified on `auth.test`: authorize → `/oauth/login?txn=�������` →
`api.descope.com/oauth2/v1/<pid>/authorize` with PKCE params. 27/27 oauth
tests cover the callback→session→consent→code→replay chain.

**Release note:** Descope's default OIDC app must allow the
`auth.spineworkspace.com/oauth/callback` (and `auth.test.…`) redirect
URIs — a console-side config to verify on first real sign-in. Bearer
consent remains available for non-browser clients.

## G-19 · Host estate self-reporting — **CLOSED**

Host estate is now attributed to the reporting host's verified credential,
persisted as a receipt, and read by coordinators — never scanned from the
coordinator's filesystem.

**Contract** (`host-estate-report/1` on `POST /api/v1/integrations/host-report`):
the `report` envelope carries `schema_version`, `report_id` (idempotency
anchor, UNIQUE per tenant+host), `host`, `reported_at`, inventory `summary`,
and `evidence` (payload hash + generator). "Signed" = the reporting Descope
access key's minted `host_adapter` claim must equal `report.host` — the same
G-16 binding enforced by `fetch_secret_refs`, now wired into the integration
route's auth context.

**Enforcement** (live-verified on gateway-test):

- Host-class credential without an envelope → `envelope_required` (no
  caller-asserted host fallback).
- `report.host ≠ host_adapter` → 403 `host_identity_mismatch`.
- Unbound host credential (no minted claim) → 403 `unbound_host_credential`.
- Stale (>10 min) / future-dated reports → 400 `report_expired` /
  `report_not_yet_valid` (operator imports relax age to 7d, recorded as
  `attestation: operator`).
- Replayed `report_id` → `{duplicate: true}` from the persisted row —
  projections are never re-run.
- Malformed schema/id/host/timestamp → 400 with a named reason.

**Persistence:** `host_estate_reports` (d1 migration 020) — one receipt row
per accepted report with attestation, reporter, summary, and evidence that
ends carrying the projection outcome counts.

**Read side:** `GET /api/v1/integrations/host-estate` returns persisted truth
per adapter — `reported` (with attestation/report_id/summary) or
`not_reported`; the onboarding host-discovery route in `apps/web` now proxies
it instead of scanning the web server's homedir. `discover-host-estate.mjs
--submit` posts each host's envelope with its own `descope-accesskey:env:*`
credential. The conformance repo-source locator no longer defaults to
`~/Github` — siblings resolve relative to the checkout itself.

**Live proof:** claim-bearing proof key (1h TTL, deactivated after smoke) →
200 + receipt persisted; replay → duplicate; mismatch/expired/no-envelope →
named rejections; estate read shows `devin: reported/principal` and 11
adapters honestly `not_reported`. 19/19 unit+route tests.

**Ops note:** every live `DESCOPE_HOST_KEY_*` predates the claim contract and
is correctly denied — each host key must be re-minted with
`customClaims.host_adapter` before its estate can self-report (and before
`fetch_secret_refs` admits it). Rotation is tracked under G-14.

---

## G-20 · Host-first capability routing — **PARTIAL (resolver + spine rungs + Workbench/handoff unified in composition + cache anchor producer; production evidence open)**

The canonical resolver now carries the full host-first source vocabulary and
explicit terminal states. Previously `packages/capability` resolved only
`host | managed | iw-native` with no boundary awareness and no named
terminals; Spine-canonical/cache rungs and the One Access boundary facet were
absent from the resolution model entirely.

**Contract** (`resolveCapability` in `packages/capability/src/resolver.ts`):

- Sources: `host` → `spine-canonical` → `managed` → `iw-native` →
  `spine-cache` (precedence order; `SOURCE_PRECEDENCE`).
- Terminals (no silent fallback): `resolved_host`,
  `resolved_spine_canonical`, `resolved_managed`, `resolved_cache`,
  `activation_required` (capability exists, no confirmed route —
  `no_connection`), `unavailable` (denied / not found / unusable).
- Spine planes: `SpineCanonicalSourceProvider` + `SpineCacheSourceProvider`
  bind `sourceKind: "spine-canonical" | "spine-cache"` tools **only** when
  `riskClass === "read"` — writes structurally cannot resolve through a data
  plane. Cache answers only while fresh (`maxStalenessMs`, per-call
  requirement overrides provider policy) and complete (`complete` unless
  `allowPartial`). New `SpineNativeAuthority` binding kind
  (`plane: canonical | cache`, `asOf`) carries tenant/workspace/scopes with
  no credential.
- One Access boundary (`input.boundary`, mirrors the facet emitted by
  `services/one-access` and the gateway's activated-manifest plane):
  projection rows visible for the provider/connection where none is
  `active`/`connected` veto the route (terminal rows → `unavailable`,
  unconfirmed rows → `activation_required`); host routes additionally require
  a confirmed projection row and honor per-row `capabilityIds` when the
  manifest plane resolved them — a `hostCapabilities` declaration alone is
  never runtime-access evidence. The boundary vetoes only what it sees; an
  empty plane does not fabricate absence over lanes it cannot observe.
- `ResolutionBoundaryLookup` port + `D1ResolutionBoundaryLookup` (reads
  `tenant_integrations` on the shared edge DB, `connection_registry` plane)
  wired into govern `/v1/capability/prepare` and `/v1/capabilities`.
- `CapabilityRoute` carries `spine_plane`: spine-plane reads never dispatch
  through Hermes — `services/hermes` rejects an approved `spine_plane` plan
  with `spine_plane_route_not_executable` rather than coercing into a
  provider adapter.

**Live lookup surface (2026-10 wiring):**

- `RegistrySpineCanonicalLookup` — the durable ToolCapability registry *is*
  the declaration of which semantic reads the canonical plane serves
  (enabled `spine-canonical` read tools ⇒ `handlerRef
  spine:canonical:{capabilityId}`, granted scopes = union of tool scopes; no
  external binding). `D1SpineCacheLookup` — reads the `spine_read_cache`
  freshness anchor on `CONNECTIONS_DB` (`spineworkspace-spine-cache`,
  migration `d1/021`); the anchor is stamped by the materializing plane —
  absent row or absent table answers null, never fabricated freshness.
- Govern `fabricFor` now composes the full rung:
  `HostCapabilitySourceProvider → SpineCanonicalSourceProvider →
  ManagedCapabilitySourceProvider → IWNativeCapabilitySourceProvider →
  SpineCacheSourceProvider` with `SPINE_CACHE_POLICY` (15 min staleness,
  partial coverage barred; per-call `requirements.maxStalenessMs` tightens).
- Canonical catalog seeds `spine.*` + `spine.cache.*` read tools for
  `crm.account.read`, `crm.opportunity.read`, `support.ticket.read`,
  `crm.task.read`, `email.thread.read`; `capability-registry.json` declares
  matching `spine_canonical`/`spine_cache` candidate routes;
  `validate-capability-registry.mjs` enforces declared ⇒ bindable for both
  kinds.

**Workbench/handoff unification (2026-10 wiring):** `services/gateway/src/
canonical-resolution.ts` is the gateway-side composition of the SAME
`resolveCapability` resolver — synthesized `CapabilityMetadataLookup`
(deployment surface = tenant-restricted compiled wiring, never the activated
manifest), `tenant_integrations`-projected `Connection`/`ConnectionBinding`/
`CapabilityRouteDescriptor` lookups (raw provider refs as connection ids so
the boundary's `connectionReference` projections match; `managed:` refs as
host bindings emitted with honest status so revoked/expired rows classify
terminal `unavailable` instead of disappearing), and the activated-manifest
boundary overlay (`capabilityIds` per provider key, lane lists — the same
math the One Access facet in `index.ts` now shares via
`gatewayResolutionBoundary`). Consumers: workbench `resolve/invoke/approve`
(canonical gate + resolved-source `resolved_managed` required + plane
agreement check `resolved.connectionId === route.connectionId`), handoff
`resolveHostExecutionRoutes` (requires `resolved_host` + single host), twin
`/api/v1/twin/propose`. The manifest keeps its real role — deployment
pinning, version binding into signed plans, executor targeting — and no
longer answers WHERE a capability can run.

**Authority invariant preserved:** resolution still answers WHERE only —
the envelope carries no plan/decision; host `authorization_denied` remains
terminal (never falls to managed/native); Govern → Hermes composition
unchanged. Boundary veto is eligibility, not authorization.

**Evidence table (live resolution paths):**

| Path | Resolver | Class |
| --- | --- | --- |
| govern `POST /v1/capability/prepare`, `GET /v1/capabilities` | canonical `resolveCapability` + boundary | canonical |
| mcp-connector `governance-client` → govern | transport to canonical | canonical facade |
| hermes `POST /execute` | consumes plan+decision only | canonical |
| connector `/internal/capability/dispatch` | rehydrates plan-stamped tool id | canonical |
| twin proposals → `MCP_CONNECTOR /invoke` | via mcp-connector → govern | canonical |
| twin `/api/v1/twin/propose` | canonical `resolveCapability` via `resolveGatewayCapability` (manifest = boundary evidence) | canonical |
| gateway `/api/v1/workbench/capabilities/*` | canonical `resolveCapability` + activated-manifest route pin + signed plans + role gate + `action_runs`/`outcome_events` | canonical |
| gateway `/api/v1/handoff/*` | canonical `resolveCapability` (host lane) via `resolveGatewayCapability` | canonical |
| gateway `POST /api/v1/capabilities/resolve` | ADK `createResolver` | **legacy introspection** — marked `resolution_class: "legacy_introspection"`; callers: `apps/web` platform/spineworkspace clients; retires when canonical surface covers previews; cannot execute, never authorization evidence |
| gateway `GET /api/v1/capabilities` | IM bindings → ADK static fallback | legacy introspection (list only) |
| mcp-servers `routeCapability`/`classifyCapability` | name-prefix router to spine/connector/hermes bindings | bypass-class (role-gated; `spine_connector_call` posts a schema the dispatch rejects — dead path) |
| `packages/api/src/adk-routes.ts` `/resolve` | inline D1 resolver | unmounted (R15 enforced) |
| twin `capability-registry.ts` | own D1 registry | dormant — zero call sites |

**Tests:** `host-first-routing.test.ts` — 12 cases covering precedence
(host > canonical > managed > cache), declared-unconfirmed host →
`activation_required`, revoked projection → `unavailable`, per-row
capabilityIds gating, expired host authorization terminal, host denial
fail-closed, cache freshness/completeness gating, missing connection →
`activation_required`, unknown capability → `unavailable`, and writes
structurally barred from spine planes. `spine-plane-lookups.test.ts` — 9
cases against the live lookups and the real catalog: registry-declared
canonical resolution with no external binding, cache anchored behind
canonical and only while fresh+complete, stale anchor →
`activation_required`, absent table/row → null, tenant isolation on the
anchor key. Govern `durable-source-precedence` adds a live `fabricFor`
case: a declared canonical read outranks a healthy managed connection.
Gateway `canonical-resolution.test.ts` — 9 cases on the unified seam:
managed/host lane resolution through the real composition, aliased provider
keys (`google-mail` → `gmail`), revoked → `unavailable`, pending →
`activation_required`, undeployed → `unavailable`, manifest capabilityIds
gating host lanes, boundary overlay shape. Workbench/handoff/twin suites
regress-clean on the unified path.

**Remaining rungs (why PARTIAL):**

1. ~~No live spine lookup implementations~~ — wired in composition on
   `devin/backend-closure-p0`. ~~Anchor producer~~ — **implemented:**
   `stampSpineReadAnchors` (`packages/capability/spine-read-anchor.ts`)
   is called from both loader edge-projection sites
   (`loader/src/index.ts` `connector/sync` + `processCreamyLayer`) only
   after the `spine_entities` batch lands; `complete` requires an
   exhausted cursor and zero ingest rejections, and is monotonic — a
   later partial pass refreshes `materialized_at` but cannot revoke a
   full pass's coverage (projection upserts never delete; revocation
   flows through connection lifecycle at the boundary). Anchors stamp
   the tenant-plane scope (`workspace_id: ''`); per-capability coverage
   is declared in `SPINE_READ_ENTITY_COVERAGE`, conservative by
   construction (unmapped entity types stamp nothing). Producer/consumer
   agreement is tested through `D1SpineCacheLookup`. `d1/021` applied to
   `spineworkspace-spine-cache`; govern redeployed (see production evidence
   below). Loader workspace-scoped stamping is committed on this branch —
   deploy pending `wrangler login` (OAuth refresh exhausted).

   **Production evidence (2026-09-29, `devin/backend-closure-p0`
   `4b4670a9e`):** durable Neon registry seeded from the verified Devin
   host-connected estate (`tenant_connections`: github/vercel/neon/
   descope/devin — `host_composed`, healthy, active) — 13 semantics,
   8 host tools, 10 spine canonical/cache read tools, 8 routes,
   5 `spine.connection_binding` rows, all `iw-customer-zero`/`iw-customer-zero`
   scoped via the registry API + idempotent SQL upsert for bindings (no API
   exists for `connection_binding`). Live results: `GET /v1/capabilities` →
   13 capabilities, host plane via `cnb_cz_devin_*` (reads `available`,
   `action.execute`/`db.branch.manage`/`identity.user.manage` →
   `approval_required`), spine reads via `spine:canonical` plane;
   `POST /v1/capability/prepare` → `repo.read` resolves
   `resolved_host` (`tool:host:devin:github:repo.read`, `cnb_cz_devin_github`,
   `mcp_pool`, decision `allowed`/`read_only_capability`) and
   `crm.account.read`/`support.ticket.read` resolve
   `resolved_spine_canonical` (`spine_plane`). Freshness gate verified
   fail-closed: canonical tool disabled + stale `spine_read_cache` anchor
   (past 15-min policy) → `no_connection` rather than `resolved_cache`.
   Subrequest-limit defect found+fixed en route: per-capability fan-out to
   the registry service binding exceeded Workers' 50-subrequest cap —
   request-scoped prefetch in the registry client + D1 lookups collapsed it
   to ~5 upstream calls. Schema drift fixed in `095`: `route` CHECK gained
   `spine_plane`, `source_kind` CHECK gained `spine-canonical`/`spine-cache`.
   **Still open:** `resolved_cache` live path — needs a fresh anchor from a
   real materialization pass; no CRM/support/email provider is connected for
   CZ today, so cache correctly reports unavailable (activation gap, honest).
   Loader deploy pending Cloudflare re-auth.

   **Host Connected Estate — full-estate model (2026-09-30):** the earlier
   five-binding seed was corrected — `tenant_connections` rows cover only the
   host-composed provider plane, not the host's complete connected
   environment. The canonical model: `HostConnectedEnvironment` = every asset
   the host exposes (MCP servers, agents, models, skills, workflows,
   automations, schedules, tasks, plugins, native tools, connected apps,
   runtimes, memory, resources) at **capability-class** granularity — Spine
   records the envelope, never per-tool schemas or credentials. Discovery
   records that an asset *exists*; a `spine.connection_binding` separately
   establishes reachable + authorized + healthy + eligible.

   New schema `096` adds `platform.host_environment_inventory`
   (asset-kind/lifecycle/authorization/health as separate axes, evidence
   JSONB, `inventory_epoch` versioning) and `connection_binding.asset_ref`
   linking eligibility bindings to their inventory asset. Registry API gained
   `POST/GET /api/v1/capability-registry/host-inventory`.

   **Customer Zero inventory (epoch 1, host `devin`):** 97 assets — 65 MCP
   servers, 13 agents, 2 models, 3 skill families, 14 host-native surfaces
   (automations, schedules, sessions, playbooks, knowledge, oncall, reviews,
   code scans, billing, MCP installs, integrations, VM sandbox, browser).
   Probe-derived states honored: `github`/`customer-io`/`mailerlite` =
   `authenticated` (live auth probes passed) → bound as
   `cnb_cz_devin_mcp_{github,customerio,mailerlite}`; `pipedrive-openapi` =
   `attached`/`unauthorized` (live 401) → recorded, **not bound** — its
   `crm.*` envelope is an activation gap, not a route; `gmail`/
   `google-calendar` = `attached`/`degraded` (enumeration OK, calls fail);
   `perplexity`/`spineworkspace`/`iw-spine` = `unavailable`. `repo.read` and
   `repo.pr.read` now carry two host routes (native `host_api` binding +
   `mcp` binding) — the canonical multi-route-per-capability shape. Re-verified
   live: `GET /v1/capabilities` → full surface intact; `prepare repo.read` →
   `resolved_host` unchanged. Seed artifact:
   `scripts/inventory/inventory-devin-host-estate.mjs` (+ `scripts/sql/cz_host_estate_*`).

   **Deployed + endpoint-verified (2026-09-30):** `spineworkspace-integration-
   management-mcp-prod` `3a3597a1` — `GET host-inventory` returns the 97-asset
   estate scoped to tenant/workspace; `POST` round-trips idempotently (201 +
   filtered list). Store/endpoint tests cover upsert idempotency, scope
   filtering, kind validation, and auth rejection (14 tests). Epoch-1 probe
   corrections recorded in-generator: `devin` MCP = `unauthorized` (org
   primitives need DEVIN_API_KEY — not in vault), `omniroute` = `degraded`
   (API surface 404s). Loader `*/5` cron survived deploy (prior schedule
   intact); anchor-scoping fix live. Remaining evidence: pipedrive/gmail
   reconnect → unauthorized→bound transition proof; `resolved_cache` still
   needs a fresh materialization anchor (requires a connected source).

   **Epoch 2 — Devin org-native plane authenticated + enumerated live
   (2026-09-30):** `DEVIN_SERVICE_USER_KEY` + `X-Org-Id` (both vaulted;
   org `ea954b43…`) authorize `GET /v3/organizations/*` reads that a PAT
   cannot reach (PAT is MCP-edge only). Org estate: 6 enabled automations
   (Weekly Changelog, Dependency Vulnerability Scanner, Code Pattern
   Enforcer, Weekly Status Digest, Cloudflare Security Audit, Changelog
   maintenance), 104 sessions, 16 knowledge notes, GitHub integration
   installed, MCP catalog 185 entries with exactly 1 org-installed
   (`cloudflare-ai-gateway`, oauth). `devin` mcp_server asset →
   `authenticated`; primitive surfaces carry real instance counts; the six
   automation instances are first-class assets (`automation:auto-*`,
   orgScope). New binding `cnb_cz_devin_mcp_devin`. Total: **103 assets,
   applied live** via `POST /api/v1/capability-registry/host-inventory`
   (chunked ≤40/request — single-invocation subrequest cap found+fixed).
   Org install path is classified not mass-applied: 26 `native_preferred`
   (session-connected ∧ catalog URL ∧ mostly vaulted creds), 8
   `duplicate_optional`, 4 `unsupported` (no catalog URL). Blocked on
   `org.mcp_servers.manage` (and `org.membership.view`) grants on the
   service user — admin action, not code.

   **Projection law restored + bridge made real (2026-09-30):**
   `sync-mcp-global.py` `write_host_projections` was pattern-blind —
   bridge hosts received the full 85-server shared dump with resolved
   secrets; `spine-guard` caught it (77 new violations vs the
   `9a2201a` baseline) and blocked the vault commit. Fixed at the
   generator, not the law: `bridge` → declared bridge entry only,
   `complement` → shared minus native capped at `max_direct`, `direct` →
   full set; drifted live host configs (cursor/kiro/devin/kirocrew/
   opencode 56–85 direct servers incl. literal secrets) rewritten to
   bridge/complement shape; `hosts.json` bridge name corrected
   (`spineworkspace` → `iw-mcppool-http`). Guard: 8/8 hosts pass clean.
   Commit `38efea2` (vault).

   **Canonical upstream deployed inside spineworkspace.com (2026-09-30,
   `5168a55a3`):** `spine-mcp-gateway-prod` (`apps/mcp-servers`) deployed —
   `mcp-gateway.spineworkspace.com` custom domain + workers.dev. Fixed
   binding targets (`spineworkspace-hermes`, `spineworkspace-intelligence` —
   the `-prod` names never existed), added prod bindings that have real
   upstreams (KNOWLEDGE, CONTINUITY, SIGNALS, WORKFLOW); TWIN +
   AGENT_REGISTRY intentionally unbound (no prod deployments — tools report
   unavailable honestly). `TENANT_OVERRIDES` maps the Descope inbound-app
   M2M `sub` → `iw-customer-zero`.

   **Bridge auth + pool upstream (2026-09-30, pool `807a7c7`):** the
   working machine credential is the Descope **inbound-app**
   `client_credentials` grant (`DESCOPE_INBOUND_APP_CLIENT_ID`/`SECRET`,
   vaulted) → JWT verified by the gateway via Descope JWKS —
   `DESCOPE_HOST_KEY_*` values are NOT valid Descope access keys
   (`E062801`) and remain bridge-side identity claims only. Pool
   `upstreamToken()`: passthrough > JWT-shaped host key > M2M mint
   (cached to exp−60s) > `IW_MCP_TOKEN` fallback; `IW_MCP_URL` repointed
   `mcp.spineworkspace.ai` → `mcp-gateway.spineworkspace.com`. Live chain
   proven end-to-end under launchd supervision
   (`com.spineworkspace.iw-mcppool`, RunAtLoad+KeepAlive, creds resolved
   from keychain→Infisical at start — `bin/iw-mcppool-wrap.sh`):
   `X-IW-Host: devin` → `iw-mcppool-http` 127.0.0.1:3456/mcp → M2M JWT →
   `mcp-gateway.spineworkspace.com/api/*` → tenant-resolved dispatch →
   real answers (spine entity list, kb list; continuity 500/signals 404
   are downstream-worker gaps, not bridge failures). Gateway also serves
   a native MCP surface at `/mcp` — 47 tools, the canonical remote IW
   capability plane (manifest entry `iw-mcp-gateway`).
2. ~~Workbench/handoff parallel fabrics~~ — unified on
   `devin/backend-closure-p0` (see "Workbench/handoff unification" above).
   Outstanding evidence: gateway redeploy from this source plus a live-path
   walk (resolve → invoke → approve → handoff prepare) showing canonical
   stamps in provenance.
3. mcp-servers `routeCapability` name routing and the ADK introspection
   route remain — documented above as bypass-class/legacy; neither can
   execute governed actions.
4. ~~Outcome verification gap~~ — **implemented.** The handoff outcome
   path previously stamped `verified_at` nowhere and trusted the
   reporter's claim end to end. `verifyOutcome`
   (`packages/capability/src/outcome-verification.ts`) now runs the
   governed loop on every outcome: expected effects stamped from the
   resolved routes' catalog effect signatures (provider-disambiguated,
   `create` targetIds never asserted) → observed via edge-projection
   read-back (`provider_read_back` — post-dispatch materialization only)
   and reporter-structured `observed_effects`/evidence
   (`provider_response`) → `compareEffects` (the comparison core
   extracted from `reconcile()` — same canonical law). Verdicts:
   `reconciled` | `partially_reconciled` | `reconciliation_failed` |
   `unverifiable` — the last distinguishing "channels observed and
   contradicted" from "nothing observable". Only `reconciled` stamps
   `outcome_events.verified_at`. The verdict flows into
   `reconcileIntoSpine`: evidence entities record `verified` /
   `contradicted` / `host_reported_success` honestly, and Work status is
   verification-modulated — contradicted or partially-matched claims
   land `attention_required` even when the reporter's finding says
   otherwise. Replay re-verifies (a healed retry can earn `verified_at`
   once the projection catches up). The intelligence outcome surface
   (`services/intelligence` `ingestOutcome`) shares the same verifier on
   the same edge DB. Outstanding: direct provider read-back (the
   projection channel is sync-lag bound) and `d1/021` + redeploy
   evidence. The dormant `handoff/outcome.ts` variant still writes
   `verified_at` on reported success — dead code, flagged for removal.

---

## Still open (unchanged)

- **G-13** — GH Actions `startup_failure` on every run since ~2026-07-22.
  **Diagnosed 2026-09-28:** platform-level suspension, not workflow
  content — a minimal push-triggered workflow on a fresh branch dies
  identically (0s, `path: "BuildFailed"`), repo Actions config is
  `enabled:true / allowed_actions:all`, all 38 workflow files parse
  cleanly, and the `spineworkspace` org is on the **GitHub Free** plan
  with a private repo. Probable cause: Actions minutes exhausted,
  unpaid invoice, or plan downgrade — billing/admin scope required.
  Owner remediation: Organization → Settings → Billing ��� check Actions
  usage/spending limit and invoices; alternatively adopt self-hosted
  runners (not billed against minutes). Unblocks: workflow-native
  releases (`Release Core Workers`), required checks, CI gating.
- **G-14** — pending secret rotation; now also covers the coordinated
  history-purge decision for the burned `DEFAULT_HS256_KEY` literal.
- ~~Host estate self-reporting~~ — **closed as G-19** above. Remaining ops
  follow-up: re-mint each `DESCOPE_HOST_KEY_*` with its `host_adapter` claim
  so live hosts can self-report (folds into G-14 rotation).
- ~~Fixture-driven product surfaces~~ — **closed.** `HomeView`
  (`apps/web/components/iw/views/home.tsx`) now consumes the authorized
  Business Context projection (`/api/spine/business-context` → Spine
  goals/KPIs/signals/work/evidence) and lazy Twin proposals
  (`/api/twin/propose` → governed `prepare_body` → `/api/handoff/prepare`);
  absent evidence renders honest empty states, never fabricated content.
  The activation readiness page (`apps/activation`) reads a new
  session-scoped `GET /api/activation/readiness` projection that derives
  each stage from persisted evidence (`/api/v1/auth/me`,
  connected-ecosystem, G-19 host-estate reports, Spine entity counts)
  and returns host-reported discovered sources; unauthenticated or
  unreachable sessions render all-pending "not reported" states.
  Remaining fixture residue in `apps/activation/components/journey.tsx`
  is editable form scaffolding (identity/org-DNA fields), not asserted
  truth.
- ~~Capability-registry validator schema drift~~ — **closed.**
  `scripts/validate/validate-capability-registry.mjs` still read the v1 registry
  shape (`capabilities[]`, `candidates[]`, top-level `risk_class`) while
  the registry file has carried the v2 shape (`semantic_capabilities[]`,
  `default_policy`, `candidate_routes`, `discovery_keywords`) since the
  registry-authority and host-binding PRs — `validate:config` was red on
  `main`. Validator rewritten to the v2 schema; the "customer renewal"
  acceptance query passes. Renewal-risk vertical capabilities added per
  `31-RENEWAL-RISK-CAPABILITY-SET.md`: `support.ticket.read`,
  `crm.task.create`, `crm.task.read`; `discovery_keywords` filled on
  `crm.account.read`, `crm.account.update`, `email.thread.read` so the
  vertical is intent-discoverable end to end. All enabled connector
  routes now resolve to registered ToolCapabilities (`catalog.ts` seed);
  validator check 9 enforces route→tool conformance.
- **Validator catalog extraction is source-parsed** — check 9 extracts
  ToolCapability tuples by splitting `packages/capability/src/catalog.ts`
  source text. Correct today and closes the conformance gap, but it is
  formatting-sensitive. Hardening: emit a machine-readable catalog
  artifact (e.g. generated `tool-catalog.json`) at build time and have
  the validator consume that instead of parsing TypeScript source.
- **Fixture-driven role dashboards — remediation landed, pending
  re-review (PR #264).** `apps/web/components/workbench/dashboards.tsx`
  renders the authorized Business Context projection end-to-end:
  canonical Neon readers (`GET /api/v1/spine/{kpis,signals,work}` →
  `spine.kpi_records / spine.signal_records / spine.work_records`) →
  `/api/spine/business-context` (canonical `?domain=` scope validated
  against the KPIDomain registry — unknown slugs fail closed 400) → one
  shared snapshot (`DashboardSnapshotProvider`, domain-keyed and cleared
  on projection change/failure) → canonical field mapping. Authorization
  is enforced server-side on the canonical routes: the gateway-verified
  actor resolves through `platform.tenant_users` → `org_roles` →
  `user_domain_access`/`domain_role_access` to granted
  `platform.business_domains`, translated to canonical domains; only
  executive/platform role categories read tenant-wide, all others are
  confined to granted domains (403 on unauthorized scope). Work scope
  normalizes canonical domains to `context_contract.department` slugs
  and includes signal-linked Work via `spine.kpi_signal_links` even when
  the producer did not stamp a department. KPI `improving`/`degrading`
  semantic trends are handled distinctly from `up`/`down` movement,
  `direction` governs health coloring, and connection state derives
  strictly from canonical-read health (`degraded`). Canonical Work
  `active` maps to `in_progress`. Production reachability requires the
  reconciled Spine worker name (`spineworkspace-spine-prod`, matching the
  Gateway `SPINE` binding) to actually deploy — register closure is held
  until fresh review passes and deployment is verified.

  **Public-path proof (2026-09-30, reviewed SHA `7c23154db` frozen):**
  `spineworkspace-spine-prod` serving version `03fcd4f4` is the reviewed
  build (uploaded `e99290d0` from worktree pinned at
  `7c23154dbb40cada215e9cf5d982c1327fa215f2`; same code + `DATABASE_URL`
  secret-plane). Deployed bundle verified to contain the canonical
  routes + `resolveProjectionScope`/`ensureCanonicalMembership`/
  `kpi_records`/`work_records`/`signal_records` markers. Worker-level
  read-path was proven 2026-09-29 via `wrangler dev --remote` (live Work
  records, honest-empty KPI/Signal, viewer 403, bad-domain 400, mine=200,
  JIT rows persisted). Public-path through `gateway.spineworkspace.com`
  (env.prod deployed onto script `gateway` — previously the live worker
  carried NO service bindings; `/api/v1/spine/*` returned 502/503):
  unauth → 401 Missing JWT; authed ungranted principal (M2M + JIT member)
  → 403 `no_read_authority` on kpis/signals/work; `?domain=bogus` → 400
  `unknown_projection_domain`; forged `x-user-email`/`x-user-id`/`x-org-id`
  headers do NOT elevate (403 stands — gateway strips caller identity);
  cross-tenant `x-tenant-id` → 403 `Tenant mismatch`; `work?mine=true` →
  200 owner-scope (empty — JIT'd viewer owns no Work). Open: no prod
  principal currently carries domain `full_read` coverage — only JIT'd
  viewer members exist — so a public-path 200 on domain-scoped reads is
  pending a real founder grant (the 200-with-data path remains proven at
  worker level). Vercel preview for `apps/web` is blocked by Hobby-plan
  private-org policy (independent of this change).

---

## G-21 · Repository namespace cutover — integratewise-live → spineworkspace-live — **OPEN (partial)**

2026-09-30 namespace cutover executed alongside tranche-2 worker migration:

**Done**
- GitHub repo renamed `integratewise/integratewise-live` → `integratewise/spineworkspace-live`
  (repo ID `R_kgDORO2IOQ` unchanged; GitHub redirect active as fallback)
- Local checkout `/Users/nirmal/Github/integratewise-live` → `spineworkspace-live`;
  `origin` repointed; both worktrees repaired (`pr264-deploy` @ `7c23154db`,
  `integratewise-live.worktrees/pasted-text-processing`)
- Machine-level consumers repointed: `~/.mcp.json` + `~/.config/devin/mcp_config.json`
  bridge paths; `dev-spine-vault/spine-desk/config/mcp-global.json` +
  `user-profile.json` workspace paths
- Repo `.mcp.json` uses `${workspaceFolder}` — unaffected
- GitHub Actions workflows contain no hardcoded repo URLs — unaffected
- GitHub App installations + webhooks keyed by repo ID — unaffected

**Not moved (Phase-2 resource scope, not repo scope)**
- `infra/aws/terraform`: `backend.tf` state key + `var.project_name` feed live
  AWS resource names + Secrets Manager ARN patterns — rename = resource drift
- Vercel: 7 projects (`marketing`, `platform`, `integratewise-live`,
  `integratewise-live-platform`, `spineworkspace`, `integratewise-live-desktop`,
  `integratewise-ecosystem`) still show `integratewise/integratewise-live` —
  link survives via repo ID + GitHub App rename event; explicit PATCH denied
  by token scope (`forbidden`); needs owner-scope repoint
- Devin project/repo registration — account-side, cannot change from repo
- ~~`integratewise` GitHub org~~ — org login renamed to `SpineInnovLabs`
  (final target `SpineInnovLabs/spineworkspace-live` achieved; origin repointed,
  `integratewise/*` redirects remain as fallback)

**Deferred with tranche-2 worker migration:** queue consumers + crons stay on
legacy workers until explicit cutover; `/api/v1/hermes/*` prefix rewrite absent
in gateway (pre-existing); `mcp.spineworkspace.com` well-known intercepted by
account Access edge (`integratewise.cloudflareaccess.com` — unrenamable team
domain); DO state fresh on new workers (namespaced, cannot share).

---

## G-22 · EffectiveConfig not loaded at Worker boot — **Verified (2026-10-08)**

**Canon (target):** Platform boot compiles YAML manifests → **EffectiveConfiguration**
(`env_config_sha`, `host_discovery_sha`); Gateway / Workbench edge and ingress routers read
EffectiveConfig **before** tenant routing and projection binding (`07-FULL-ARCHITECTURE` §2;
`CONFIGURATION-PLACEMENT-AND-BOOT-ORDER`; `ADR-2026-10-06-01`, `ADR-2026-10-06-03`).

**Runtime (2026-10-08 — Verified):** 
- **Gateway boot sequence**: `ensureEffectiveConfigBoot` → verify bundle SHA → fail-closed gate
  - When `EFFECTIVE_CONFIG_AUTHORITY=compiled`: missing/mismatched `ENV_CONFIG_SHA` blocks traffic with HTTP 503 **before** Descope auth and route dispatch
  - When `EFFECTIVE_CONFIG_AUTHORITY=legacy`: shadow mode logs mismatches without blocking
  - Implementation: `services/gateway/src/effective-config-boot.ts` (line 97: `effectiveConfigBootBlocksTraffic`)
- **Workbench read-only contract consumption**: Workbench operates as edge BFF route assembler only
  - Zero occurrences of `compileEffectiveConfig` in workbench service (verified via grep)
  - Reads pre-assembled contracts from `@spineworkspace/context-contracts`
  - Resolves identity via Gateway service binding
  - Implementation: `services/workbench/src/assembled-route.ts`
- **Integration tests**: Gateway vitest suite passes (`services/gateway/src/effective-config-boot.test.ts`)

**Evidence:** 
- `docs/evidence/2026-10-06/runtime-alignment-shadow-boot.md`, `runtime-alignment-session-order.md`
- Lane 3 verification logs: fail-closed gate enforcement, workbench non-compilation audit (2026-10-08)
- Gateway test suite execution: `pnpm --filter @spineworkspace/gateway test` (clean)

**Status**: Canonical G-22 verified. Boot sequence: compile → pin → load → fail-closed gate operational.
Workbench consumes read-only contracts via Gateway service binding.

**Risk (mitigated):** Drift between documented boot order and Wrangler/env-only workers eliminated when 
`EFFECTIVE_CONFIG_AUTHORITY=compiled` enabled per env.

**Action (Completed):** Fail-closed path verified on Gateway. Cross-reference with ADR-2026-10-06-01 
(configuration fabric) and §2-§3 of `07-FULL-ARCHITECTURE-ASCII-MAP-AND-FLOWS.md`.

---

## G-23 · Contributor entry-point surface vs architecture vocabulary — **OPEN**

**Problem:** The repo’s **constitutional** architecture (Spine, fabric, govern → Hermes closure, memory
planes, capability registry) is strong but **conceptually wide**. Without a thin, enforced developer
surface, sophistication becomes onboarding tax.

**Target:** Many concepts internally; **few documented entry points** for routine feature work
(configuration, projections, capabilities, governance, context reads). See
[`docs/canon/DEVELOPER-ENTRY-POINTS.md`](../canon/DEVELOPER-ENTRY-POINTS.md).

**Evidence of direction (2026-10-07):** External assessment captured in
`docs/evidence/2026-10-07/architecture-discipline-external-assessment.md`; P2-A layout canon +
reference graph improve **ownership clarity**, not yet **API simplicity**.

**Progression (do not close G-23 after Phase 1 alone):**

| Phase | Deliverable | Status |
| --- | --- | --- |
| 1 | Blessed entry-point map (`DEVELOPER-ENTRY-POINTS.md`) | **Done** (2026-10-07) |
| 2 | Usage / drift metrics (QUAL-* in TRACEABILITY); runtime infra-config bypass gate | **In progress** (`check:developer-entry-points-alignment`) |
| 3 | Repeated deep-import / bypass analysis from code | **Open** |
| 4 | Facades only where evidence demands (`getBusinessContext`, `getWork`, …) | **Open** |
| 5 | Prove lower PR blast radius + onboarding path | **Open** |

Facades are **not** created for elegance; add them when use-site evidence shows contributors repeatedly traversing internal architecture.

**Status:** **OPEN** — Phase 1 shipped; discoverability ≠ API simplicity.

---

## G-24 · Relational store portability (plane 1) — **OPEN**

**Problem:** Physical Spine placement is ADR-governed and logically provider-neutral, but
`@spineworkspace/adapters` was shaped around Neon-branded types. Supabase Postgres, Azure PG,
RDS, and Cockroach are not proven interchangeable implementations.

**Target:** Plane 3 and services depend on `RelationalStoreAdapter` / `CacheStoreAdapter` /
`BlobStoreAdapter` (`packages/adapters/src/store-contracts.ts`); deployments bind provider
implementations. See [ADR-2026-10-07-01](adr/ADR-2026-10-07-01-three-adapter-planes-and-store-contracts.md).

**Evidence (2026-10-07):** Store contract types + structural tests; `NeonAdapter` extends
`RelationalStoreAdapter`; `asInfrastructureStoreBindings()` maps legacy `ServiceAdapters` keys.

**Remaining:** Expand service wiring beyond the first canonical read gate; live proof on a
non-Neon Postgres host (Supabase/Cockroach/RDS); Hyperdrive binding documented per
deployment shape — not “customer DB replaces Spine logical authority.”

**Evidence (2026-10-07, G-24 slice):** `createNeonRelationalStore`, `createPgRelationalStore` /
`createPgPoolRelationalStore`; `runRelationalStoreContractSuite` behavioral tests (Neon + pg).

**Evidence (2026-10-07, service wiring):** `services/spine/src/relational-store-binding.ts` binds
`workbenchRelationalStore()` → `bindNeonRelationalStore` / `bindPgRelationalStore` (Hyperdrive);
canonical KPI/Signal/Work tenant registration uses `RelationalStoreAdapter.query`. Architecture
**R24** forbids vendor DB SDK imports on plane-3 canonical packages and `neon-workbench.ts`.
`RelationalStoreBinding.transactionSemantics` documents atomic vs passthrough transactions.

**Evidence (2026-10-07, wire transport parity):** Live integration test
`relational-store-wire-parity.integration.test.ts` — `canonicalTenantRegisteredQuery`
over Neon HTTP vs `pg` wire when `DATABASE_URL` + `G24_WIRE_DATABASE_URL` are set;
`pnpm run check:g24-wire-parity`.

**Status:** **PARTIAL**

---

## G-25 · Goals-based organization operating profiles and measurement loop — **OPEN**

**Problem:** Founder requirement (Goals-Based Architecture v2): product vs services operating model must drive workflows, goal templates, KPI definitions, source bindings, and Work — not label-only dashboards. Repository has KPI catalog and `spine.kpi_records` but lacks versioned `OrganizationOperatingProfile`, `GoalMetricTarget`, `MetricSourceBinding`, `GoalEvaluation`, and certified AS/TAS goal closure loop.

**Target:** [`39-GOALS-BASED-ORGANIZATION-ARCHITECTURE.md`](39-GOALS-BASED-ORGANIZATION-ARCHITECTURE.md), [ADR-2026-10-24-01](adr/ADR-2026-10-24-01-goals-based-operating-profiles.md), [`GOALS-CONTRACT-OWNER-MAP.md`](GOALS-CONTRACT-OWNER-MAP.md).

| Logical object | Owner (target) | Status |
|---|---|---|
| OrganizationOperatingProfile | `services/spine` neon routes + `spine.organization_operating_profiles` | **Integrated** (schema + routes; Live-proven pending) |
| Objective / Goal / GoalMetricTarget | `services/spine` | **Integrated** (schema + routes; Live-proven pending) |
| MetricDefinition (versioned) | `packages/spine-schema` + `spine.metric_definitions` | **Integrated** (schema + migration) |
| MetricSourceBinding | `services/pipeline` + `spine.metric_source_bindings` | **Integrated** (schema; derivation wired) |
| MetricObservation | Pipeline → `spine.metric_observations` (+ `kpi_records` lineage) | **Integrated** (derivation module) |
| GoalEvaluation | Pipeline → `spine.goal_evaluations` | **Integrated** (derivation module) |
| Goals-aware Canvas | `packages/context-contracts` + projection-engine | **Integrated** (contract extension) |
| AS/TAS goal UI block | `apps/web` | **Integrated** (component; browser cert pending) |
| Product §14.1 + services §14.2 E2E | `docs/evidence/` + integration tests | **In progress** (fixture + isolation tests) |

**Evidence:** `sql-migrations/107_goals_based_organization.sql`; `packages/spine-schema/src/goals-based-architecture.ts`, `goal-progress.ts`; `services/spine/src/goals-neon-routes.ts`; `services/pipeline/src/goals/goal-evaluation-derivation.ts`; `docs/evidence/2026-10-24/goals-architecture-v2-acceptance.md`.

**Status:** **OPEN** — contracts and wiring landed; Live-proven AS/TAS certification and second-tenant denial receipts remain.

---

# 2026-11-03 re-survey addendum — describes `696a650a`

Evidence: [`docs/evidence/2026-11-03/gap-analysis.md`](../evidence/2026-11-03/gap-analysis.md)
(commands, outputs and boundary). Status deltas only; entries not listed were not re-audited.
Verified green on this commit: `check-architecture-boundaries --strict`,
`check-deployment-policy`, `check-developer-entry-points-alignment`, CircleCI `gate`, and the
GitHub Actions hard gates on `main` and PR #779.

| Entry                | Was              | 2026-11-03                              | Basis                                                                                                                                                                       |
| -------------------- | ---------------- | --------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| G-02                 | CRITICAL         | **CRITICAL — unchanged**                | Zero code matches for Personal Contextual Spine across `apps`, `packages`, `services`, `contracts`.                                                                          |
| G-05                 | HIGH             | **HIGH — unchanged**                    | `services/agent-registry/src` is still one file.                                                                                                                            |
| G-07                 | HIGH             | **HIGH — partial progress**             | PR #778 adds versioned `workspace_activations` and a server-side `agent-activation-policy` (ADR-2026-11-02-01). Still nothing named or mapped as Activation Bridge / Discovery Engine. |
| G-10                 | HIGH             | **HIGH — docs sub-item closed**         | `hermes-spine-memory` still has no consumers; `apps/web/lib/core/twin-memory/store.ts` still in-memory. `services/continuity/README.md` corrected by PR #770.               |
| G-13                 | HIGH             | **SUPERSEDED → G-27**                   | GitHub Actions runs and passes its hard gates; the residual defect is the dead unit-test step.                                                                              |
| G-14                 | In progress      | **OPEN (recorded, not re-verified)**    | `.devin/memory/BRAIN.md` (2026-10-27) still OPEN; a pasted Neon password was reported 2026-11-02 with rotation unconfirmed.                                                   |
| G-21                 | OPEN (partial)   | **OPEN (partial) — text corrected**     | Final org is `SpineInnovTech` (ADR-2026-10-16-01), not `SpineInnovLabs` as the entry body says. 33 non-doc source files still reference `integratewise`.                     |
| Amendment 2026-10-08 | defects          | **1 defect remaining**                  | `apps/mcp-servers/src/gateway/request-context.ts:27` still branches on `tenantId === "iw-customer-zero"`.                                                                     |
| Q-1                  | open question    | **WIDENED → G-28**                      | Gateway now carries Clerk, Descope and Neon principal paths.                                                                                                                |

---

## G-26 · Release lanes inverted; PR base policy drift — **RESOLVED (2026-11-03)**

**Observed:** `main@696a650a` is 6 commits ahead of `dev@994c073d` and 11 ahead of
`staging@9517f76c`; both are strict ancestors of `main`. Merged PRs #761–#775 targeted `dev`;
#777 and #778 (2026-11-02) and the open #779 target `main`.

**Canon:** `AGENTS.md` — three permanent lanes `dev` → `staging` → `main`; feature work enters at
`dev`.

**Consequence:** the next `dev`-based PR either re-merges `main`'s work or conflicts with it;
the go-live checklist's release-identity gate cannot name a single candidate while the lanes
disagree.

**Resolved:** founder chose `main`-first for the V1 window (Track A of the YC-proof
implementation plan, 2026-11-03). Formalized in
[ADR-2026-11-03-02](adr/ADR-2026-11-03-02-main-first-release-lane-for-v1.md); `AGENTS.md`
amended with a dated correction so this does not get "repaired" by a future agent. No
fast-forward required — `dev`/`staging` stay strict ancestors and may be caught up
opportunistically. Revisit at V1 GA or when a second active integrator needs `dev` as a real
staging area.

---

## G-27 · GitHub Actions unit-test signal is dead — **OPEN (one-line fix)**

**Code:** `.github/workflows/ci.yml`, step "Active-package tests", runs
`turbo test --continue --filter='!@spineworkspace/act' --filter='!spineworkspace-normalizer-service'
--filter='!@spineworkspace/think' …`. None of those three packages exists; Turbo exits 1 before
any test runs (`No package found with name '@spineworkspace/act'` — run `41465440483`, job
`125344947080`). The job is labelled "non-blocking signal", so the failure is reported and
ignored. The workflow last changed 2026-10-18.

**Also:** the `Validate` job is "build — hard gate · typecheck/lint — signals". No current
document quantifies the typecheck/lint/test debt those signals cover, so `0 new errors (N
pre-existing)` proof footers cannot be checked.

**Action:** remove the three stale exclusions; record the first real run's pass/fail counts as
the debt baseline; then decide which of typecheck/lint/test graduate to hard gates.

---

## G-28 · Identity plane carries three IdP code paths without a recorded decision — **DECIDED, RETIREMENT IN PROGRESS (2026-11-04)**

Supersedes Q-1.

**Decided:** `ADR-2026-11-03-01-neon-auth-is-product-login.md` is Accepted. Neon Auth
("One Access" / "One Auth") is the product login authority; Descope is scoped to
host-credential exchange only; the Clerk path is deprecated and retires after the YC
proof. See that ADR for the full decision and consequences.

**Implementation status (this pass):** an earlier pass in this same track recorded "only 3
`@clerk/nextjs` call sites" — that undercounted. The full blast-radius audit found **6 live
call sites** in `apps/web` (`lib/auth/index.ts`, `lib/gateway/proxy.ts`, `app/layout.tsx`,
`lib/platform/provider.tsx`, `components/user-menu.tsx`, `app/api/connectors/[provider]/[id]/route.ts`)
plus one unreferenced dead file (`lib/auth/supabase-clerk.ts`). All 6 are migrated to Neon Auth /
the gateway-validated session (`bearerFromRequestHeaders`, `resolveCapabilityActor`); the dead
file is deleted; `@clerk/nextjs` is dropped from `apps/web/package.json`. `grep` for
`@clerk/nextjs` / `ClerkProvider` under `apps/web` now returns nothing.

The previous note that `descope-auth.ts` / `descope-callback.ts` "got the Deprecated header" was
**also wrong and is retracted here** — neither carried one; that work had not actually happened.
It's done now: both carry the scoping/deletion-condition notice the ADR specifies (host-credential
exchange only, delete once every host principal is on `st_` tokens). `clerk-auth.ts` already
carried a Deprecated header from PR #626 (2026-10-20), predating this ADR and this pass; its
pointer is corrected to name Neon Auth (not just Descope) as the replacement.

**Two open items surfaced while adding those notices, neither resolved here:**
1. `descope-callback.ts` is actually outbound-connector OAuth brokering (Salesforce, GitHub
   Outbound Apps), not host-credential exchange — the ADR's scope language doesn't literally
   cover what this file does. Flagged on the file itself; needs the ADR's author to reconcile,
   not a unilateral reinterpretation here.
2. Whether every current caller of `mapDescopePrincipal` / `resolveDescopePrincipal` in
   `auth.ts` already satisfies "host-credential exchange only" (vs. still touching a human-session
   path) was not traced end-to-end — `auth.ts` turns out to run its own D1-backed signup/login/JWT
   flow (`handleSignup`/`handleLogin`/`handleMe`, per D-011) that is a *third* identity surface
   alongside Neon Auth and Descope, not obviously the same "Neon Auth principal handling" the ADR's
   Context section names. Whether Neon Auth's issued session/JWT claim shape even satisfies what
   `descope-auth.ts`'s `DescopePrincipal` mapping expects (`tenants`, `selectedTenantId`,
   `hostAdapter`) is unverified. Both need a dedicated pass, not assumed resolved by this one.

The Supabase-non-auth-use question the ADR leaves open is still open.

**Code:** `services/gateway/src/` holds `clerk-auth.ts` (Deprecated, PR #626), `descope-auth.ts`
and `descope-callback.ts` (Deprecated notices added 2026-11-04, not deleted) and Neon principal
handling (`auth.ts`, `neon-auth-principal.test.ts`) — though see open item 2 above on whether
`auth.ts` is cleanly "Neon principal handling" throughout. `apps/web` no longer depends on
`@clerk/nextjs`; `@supabase/*` alongside Neon Auth is unchanged.

**Decision in flight, unrecorded:** the 2026-11-01/02 release sessions settled on "retain Neon
Auth for this release; `Descope` in login code is a compatibility alias", and a
`fix/clerk-replace-descope` branch produced three ERROR previews. No ADR states which path is
product login, which are host/MCP-only, and which are to be retired.

**Canon:** "One Auth" (plane 1) and the no-stub rule — every module is Implemented, Planned
(stub manifest) or Deprecated (notice + replacement).

**Action:** trace every `mapDescopePrincipal` / `resolveDescopePrincipal` call site against the
ADR's host-credential-only scope (open item 2 above); reconcile `descope-callback.ts`'s actual
outbound-OAuth purpose against the ADR's stated scope (open item 1); then sequence
`clerk-auth.ts` / `descope-auth.ts` / `descope-callback.ts` deletion after the YC proof per the
ADR.

---

## G-29 · Contract file named for the superseded "Twin Workbench" model — **PARTIALLY CLOSED (LOW)**

**Code (corrected 2026-11-03, same day):** `packages/contracts/src/platform/twin-workbench.ts`
was re-exported by `packages/contracts/src/platform/index.ts:8`. The first write-up called it
dead code; that was wrong — its exports (`TwinGoal`, `TwinPlanStep`, `WorkbenchSurface`,
`AuthorizedWorkbenchContext`, …) are imported by 15 files in `apps/web` through the barrel. The
gap was the *file name* encoding the superseded model, not unused code. 36 source files under
`apps`, `packages`, `services` still match `Cognitive Twin|IQ Hub|DigitalTwin|Twin Workbench`;
most are legacy view identifiers (`iq-hub-view.tsx`, `services/knowledge/src/iq-hub.ts`).

**Canon:** ADR-2026-08-31-01 (AI Workbench supersedes Twin Workbench); glossary §18 bans the
retired terms in new text.

**Done (PR #780):** file renamed to `ai-workbench.ts`, barrel updated, header comment updated.
No identifier changed; no importer touched.

**Remaining:** the 35 other files are a vocabulary audit, not a refactor. Exported identifiers
prefixed `Twin*` are acceptable — "Spine Twin" is current vocabulary; only "Twin Workbench" is
retired.

---

## G-30 · Configuration Fabric had no org/user view lane — **PARTIALLY CLOSED (2026-11-05)**

**Problem:** The Configuration Fabric carried two lanes — Bootstrap (platform contract) and
Discovery (host-derived candidates) — and both are platform- or installation-scoped. Per-tenant
and per-user behaviour existed only as a **runtime D1 bind** (`tenant_spine_config`), merged per
request after One Access. It was therefore not declarative, not reviewable in Git, not diffable
and not hash-pinned, and it could not express the infrastructure / development / deployment
envelope a scope needs at pre-compilation.

**Founder directive (2026-11-05):** the Configuration Fabric must contain the dynamism for each
organization and each user — infra, development and deployment detail — in YAML, resolved at the
pre-compilation / deployment stage, as *views of YAML configurations*. Spine Fabric remains what
the user sees and does at runtime; the Configuration Fabric tells the deployment stage what will
be seen.

**Conflict recorded and resolved:** the doctrine's "installation-scoped, never principal-scoped"
rule and its "tenant activation and grants remain outside both fabrics" rule both survive — the
first governs *discovered capability profiles*, the second governs *authority*. The new lane holds
*declarative composition*, which is neither. See
[`adr/ADR-2026-11-05-01-configuration-fabric-tenant-views.md`](adr/ADR-2026-11-05-01-configuration-fabric-tenant-views.md).

**Done (2026-11-05):**

| Piece | Path |
| --- | --- |
| Decision record | `docs/canonical/adr/ADR-2026-11-05-01-configuration-fabric-tenant-views.md` |
| Doctrine (three lanes) | `docs/canon/CONFIGURATION-FABRIC-DOCTRINE.md` |
| Contract (§ Tenant view lane) | `docs/canon/CONFIGURATION-FABRIC-CONTRACT.md` |
| Boot order / precedence | `docs/canon/CONFIGURATION-PLACEMENT-AND-BOOT-ORDER.md` |
| Kind + loader + authority ban | `packages/config-fabric/src/load-configuration-views.ts` |
| Resolver (`base → organization → user`) | `packages/config-fabric/src/resolve-configuration-view.ts` |
| Compiler wiring (`tenant_view_sha`) | `packages/config-fabric/src/compile-effective-config.ts` |
| Example views | `config/fabric/views/` |

**Invariant now compile-enforced:** a `ConfigurationView` may not declare `grants`, `roles`,
`authority`, `activation`, `entitlements`, `permissions` or `scopes`. Configuration never grants.

**Remaining (open):**

1. No runtime consumer resolves a view yet — `resolveConfigurationView` is exported but no
   service calls it. Gateway/workbench must resolve the compiled view after One Access instead of
   merging `tenant_spine_config` ad hoc.
2. `tenant_view_sha` is not yet part of the deployed release identity or any CI pin.
3. `config/fabric/views/` holds working examples (`view.base`, `org.acme`, `user.analyst`), not a
   tenant roster; real org/user views are not authored.
4. `tenant_spine_config` still carries fields that belong in the view lane; the split between
   *what a scope sees* (YAML) and *what a scope may do* (D1/Spine) is documented but not migrated.

---

## G-44 · Account identity is not yet resolved through the Account/Entity Fabric — **OPEN (contract landed 2026-11-13)**

**Describes commit:** `285ead79` (dev). Numbers 31–43 were used by earlier revisions of this
register and are still cited in code and ADRs, so new entries start at 44.

**Canon:** [`41-CONNECTION-FABRIC-AND-ACCOUNT-ENTITY-FABRIC.md`](41-CONNECTION-FABRIC-AND-ACCOUNT-ENTITY-FABRIC.md),
[ADR-2026-11-13-03](adr/ADR-2026-11-13-03-connection-fabric-and-account-entity-fabric.md).

**Problem:** tool access and customer identity are now two named primitives with a boundary
between them. The running code predates the boundary. Each row was checked by reading the file
it names.

| # | Observed | Where | Target |
| --- | --- | --- | --- |
| 1 | A source link stores provider, external id, external type, confidence and a free-text method. It has no state, no evidence, no provider account and no connection reference. | `sql-migrations/080_canonical_spine_entities.sql` (`spine_entity_resolution`), `services/spine/src/canonical-store.ts` (`registerExternalId`) | `AccountSourceLink` |
| 2 | Nothing prevents one source record from being linked to two canonical ids: the table has indexes but no unique key on `(tenant_id, provider, external_id)`, and `resolveExternalId` reads with `LIMIT 1`. | Same files | One source record is confirmed to at most one account |
| 3 | Review states are `pending`, `merged`, `rejected`, `deferred`. There is no `ambiguous` or `split_required`. | `services/pipeline/migrations/0002_identity_resolution.sql`, `services/pipeline/src/normalizer/identity-resolution-api.ts` | The five link states |
| 4 | Approving a merge candidate only updates the candidate row. It records no link between the source record and a canonical account. | `identity-resolution-api.ts` (`POST /v1/identity/candidates/:id/merge`) | `confirmSourceLink` |
| 5 | Matching scores email 0.4, domain 0.3, phone 0.2, name 0.1 and raises candidates at 0.7. It has no rung for an explicit mapping or a verified external id, and the score does not record which evidence it rests on. It never merges on its own, which already meets the "no silent weak merge" law. | `services/pipeline/src/normalizer/index.ts` (S7.5) | Evidence ladder and `decideResolution` |
| 6 | `mergeEntities` folds two records' attributes into one and `autoMergeThreshold` is 0.95. Only a test imports them. | `services/pipeline/src/normalizer/identity-mapper.ts` | Facts keep their source; nothing is merged into one row |
| 7 | `BaseAccount.external_ids` holds one id per connector key, so two records from one provider cannot both be held. `BaseAccount.kpis` holds values with no source per value. No fact store exists. | `packages/spine-schema/src/account-base-schema.ts` | `source_links` and `AccountFact` |
| 8 | `ConnectorConnection.account_id` ties a connection to an account. | `packages/spine-schema/src/account-anchor.ts` | Deprecated in place on 2026-11-13; no reader found outside the file |
| 9 | A governed Account write takes its provider record from the single `source_connector` / `source_record_id` on the canonical entity row. It does not choose among several linked sources or check which connection the workspace holds. | `services/spine/src/work-domain-authority.ts` | `resolveAccountSourceTarget` |

**Done (2026-11-13):**

| Piece | Path |
| --- | --- |
| Decision record | `docs/canonical/adr/ADR-2026-11-13-03-connection-fabric-and-account-entity-fabric.md` |
| Specification | `docs/canonical/41-CONNECTION-FABRIC-AND-ACCOUNT-ENTITY-FABRIC.md` |
| Identities, ladder, states, decision, links, facts, workspace view | `packages/spine-schema/src/account-entity-fabric.ts` |
| Canonical account to source record to connection | `packages/capability/src/account-source-target.ts` |

**Remaining (open):**

1. No service calls either contract. The pipeline, the resolution table and the review API are
   unchanged.
2. Rows 1–4 need a schema change to the resolution and candidate tables. None was made.
3. Whether Twin context is always addressed by the canonical account id was **not verified**.
4. The connection-side counterpart, ADR-2026-11-12-02, is not on `dev`.

---

## G-45 · Projection is resolved per domain, not composed across domains by role — **OPEN (contract landed 2026-11-13)**

**Describes commit:** `285ead79` (dev).

**Canon:** [`42-ROLE-AND-CROSS-DOMAIN-PROJECTION.md`](42-ROLE-AND-CROSS-DOMAIN-PROJECTION.md),
[ADR-2026-11-13-05](adr/ADR-2026-11-13-05-role-and-cross-domain-projection.md).

**Problem:** the Workbench projection is now defined as domain + role + cross-domain. The running
resolver is one host, one domain manifest.

| # | Observed | Where |
| --- | --- | --- |
| 1 | `resolve` maps the hostname to one projection id, loads that one manifest and filters its views by role and department rules. It includes nothing from another domain. | `packages/projection-engine/src/resolvers/projection-profile-resolver.ts` |
| 2 | `ProjectionDimensions` carries hostname, roles, departments, active entity and active Work. It has no primary domain and no participating domains. | `packages/workbench-config/src/types.ts` |
| 3 | A role maps to one projection id, a list of modules and a list of MCP capability patterns. No role declares cross-domain visibility, approval rules or denials. | `packages/workbench-config/src/work-profile.ts`, `roles.ts` |
| 4 | A Work record carries one `department`. It has no participating domains. | `packages/spine-schema/src/work.ts` |
| 5 | `apps/web` compares a domain, department or projection id against a literal domain name 22 times in 7 non-test files. | `domain-view-presets.ts`, `role-domain-provisioner.ts`, `domain-view-shell.tsx`, `teleport-navigation.ts`, `authorized-navigation.ts`, `lib/ai/catalog.ts`, `personal-owner-scope-boundary.tsx` |

**Done (2026-11-13):**

| Piece | Path |
| --- | --- |
| Decision record | `docs/canonical/adr/ADR-2026-11-13-05-role-and-cross-domain-projection.md` |
| Specification | `docs/canonical/42-ROLE-AND-CROSS-DOMAIN-PROJECTION.md` |
| Layers, dimensions, role contract, manifest, composition, validation | `packages/workbench-config/src/projection-composition.ts` |

**Remaining (open):**

1. The resolver does not call `composeProjection`. No route, navigation or UI changed.
2. Role contracts and composed manifests are authored only as test fixtures (CSM, Sales manager
   and Finance for an account renewal). None exists for the other roles and domains.
3. Work has no participating-domains field, so Work-driven cross-domain context has no data
   source yet.
4. The domain-id comparisons in `apps/web` are still there.
5. Not decided: where contracts and manifests are authored, and whether the domain count is 13
   or the 15 named in the direction.

---

## G-46 · Role keys do not resolve to canonical domain shells — **OPEN (2026-11-15)**

**Describes commit:** `106d59ad` (dev). **Source:** [`45-` §3.2](45-DOMAIN-ROLE-AND-SUPER-ROLE-REGISTRY.md).

Seven of twelve roles in `packages/workbench-config/src/roles.ts` carry a `spineProjection` that is not a
canonical shell id (`founder`, `cs`, `bizops`, `pm`, `tech`, `hr`; `personal` is a non-domain projection).
They resolve only through `DOMAIN_ID_ALIASES` / `PROJECTION_TO_DOMAIN` in `apps/web/components/l1/domain-view-runtime-index.ts`.
No role maps to `revops`, `content` or `technical-account-success` as primary. **Close by:** canonical ids in
role definitions; aliases kept only for inbound hostnames.

## G-47 · Business-domain taxonomy is not modelled — **OPEN (2026-11-15; decision D-01)**

The approved 13 business domains are not the 13 shell ids. Operations & Process has no shell; Product &
Adoption and Engineering & Delivery share `productengineering`; Platform & Administration is the Console.
ADR-2026-11-13-05 also records an unresolved 13-vs-15 count. **Close by:** D-01, then a taxonomy constant
read by the catalog and the registry generator (currently a constant in `scripts/docs/generate-workbench-master-registry.ts`).

## G-48 · Domain coordinators are named as Twins — **OPEN (2026-11-15)**

`DOMAIN_SHELL_WORK_MENUS[*].twin.coordinator` ("Account Twin", "Technical Twin", "Strategy Twin & Ops Twin",
…) and `ProjectionManifest.agents` (20 distinct "… Twin" labels across all 27 manifests) contradict the
one-Twin rule. They are Spine Agent coordinators. **Close by:** rename to "`<Domain>` Coordinator"; keep
agent ids stable; UI copy refers to "Twin" only for the user's single Twin.

## G-49 · AI Workbench operating areas are incomplete — **OPEN (2026-11-15)**

The 17 Twin facets cover configuration and capability. Reasoning/OODA and Exceptions & Recovery have no
inspectable surface; Current Work has no Escalations state. See [`44-` §B.3](44-HUMAN-AND-AI-WORKBENCH-SPECIFICATION.md).

## G-50 · Shared Human Workbench areas missing — **OPEN (2026-11-15)**

Not in `SHARED_SHELL_NAV`: **Today** (exists only as the Home Daily Brief), an **Organizational Memory** group
(Knowledge, Decisions, Policies, Processes, Meeting Memory, Work History, Continuity — the `orgmemory`
manifest exists but is reachable only as an internal host), and a **Work state lens**. `WorkStatus` has no
`needs_decision` or `escalated` state (schema change → ADR). `ViewKind` has no `timeline` or `workflow`.
See [`44-` §A.3](44-HUMAN-AND-AI-WORKBENCH-SPECIFICATION.md).

## G-51 · Developer Studio not composed — **OPEN (2026-11-15; decision D-05)**

Routes exist in `apps/platform` (`intelligence/twin`, `roles`, `configure/*`, `developers/*`,
`intelligence/*`) but there is no registry inspection, composition authoring, or preview-as-role. See
[`46-`](46-DEVELOPER-STUDIO-AND-AGENTIC-HOME.md).

## G-52 · Role levels and super-roles absent — **OPEN (2026-11-15; decision D-04)**

No role level dimension and no super-role concept in code or canon before `45-`. The `founder` role
describes "Full platform access"; under the Base/Platform Owner rule this must not imply unrestricted
business-record access. See [`45-` §3, §5](45-DOMAIN-ROLE-AND-SUPER-ROLE-REGISTRY.md).

## G-53 · Entitlement coverage incomplete — **OPEN (2026-11-15; decision D-07)**

`UsageMetric` lacks Twin usage and active streams. Views lacking an entitlement are removed by the resolver
rather than rendered locked. Enforcement for MCP, API and external AI hosts was not assessed. See
[`47-`](47-BILLING-AND-ENTITLEMENTS.md).

## G-54 · Auto-Tuning runtime missing — **OPEN (2026-11-15; decision D-06)**

Learning Fabric contracts exist (`packages/types/src/learning-fabric.ts`). There is no `TuningChange` store,
evaluator, policy gate, rollout manager or "What changed"/rollback UI. See
[`35-` §9](35-THREE-ADAPTIVE-INTELLIGENCE-LAYERS.md).
