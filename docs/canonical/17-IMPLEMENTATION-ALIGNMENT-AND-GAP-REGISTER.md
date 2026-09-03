# Implementation Alignment and Gap Register

**Class:** ALIGNMENT — this document **describes** the repository. It never defines architecture.
Where it disagrees with
[`00-SPINEWORKSPACE-INTEGRATEWISE-CANON.md`](00-SPINEWORKSPACE-INTEGRATEWISE-CANON.md), the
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
Gateway's `index.ts` and `runtime-wiring.ts`. It was a *latent* bypass waiting to be wired by
someone who assumed it worked, not an active hole.

The correct action was therefore deletion, not redesign. The file and its test were removed; no
dangling references remain.

### Hermes n8n-first orchestration and `spine.write` — already fixed

`services/hermes/src/orchestrator.ts:130–139` rejects both `spine.write` and `http.request` with
`ungovernedNodeError`, and states the canon's own reasoning in the comment: a Spine write from an
orchestration node bypasses Pipeline promotion; an arbitrary HTTP node bypasses capability
resolution and Governance. The n8n-first path is gone from the orchestrator.

*Loose end:* the string `n8n` still appears in `services/hermes/src/types.ts` and `index.ts`.
Probably inert handoff-adapter typing, but unread — it should be removed or explicitly scoped so
the next audit does not re-flag it.

### Capability Fabric → Governance → Hermes — correctly built

Not a drift. This is the strongest part of the codebase and matches the canon's authority boundary
precisely.

- `services/capability/src/index.ts:51` — *"Descriptive catalogue only. Resolution, governance and
  approval happen in the Governance service."*
- `services/govern/src/index.ts` — owns `/v1/capability/prepare`, `/v1/approvals`,
  `/v1/authority/{decisions, approvals/consume, idempotency/claim, reconciliations}`
- `services/hermes/src/authority.ts:2` — *"Hermes reads its authority from Governance, never from
  itself."* Line 115 **fails closed**: a Governance outage is refused rather than read as
  "not replayed."
- `services/gateway/src/workbench-capabilities.ts:928,462` — plans are prepared and signed before
  reaching an approval surface; status `pending_approval`.

**Per canon §5, this separation should not be redesigned.**

### MCP Pool staying out of the core data path — NOT VERIFIED

The *shape* is right: `services/mcp-pool/src/` is built as a registry and router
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

| # | Plane | Status | Implementation |
|---|---|---|---|
| 1 | **Identity & Authority** | Question | `packages/auth`, `packages/rbac`, `packages/tenancy`, `services/tenants`, `apps/one-access`, `apps/one-access-console`, `apps/auth` |
| 2 | **Ecosystem & Integration** | Aligned | `services/connector`, `connector-sync`, `mcp-connector`, `webhook-ingress`, `marketplace-installation`, `packages/connectors`, `packages/connector-contracts` |
| 3 | **Discovery & Activation** | **Gap** | `apps/activation` (UI), `gateway/platform-discovery.ts`, `gateway/platform-catalog.ts` |
| 4 | **Ingestion & Normalization** | Aligned | `services/gateway`, `loader`, `normalizer`, `pipeline`, `store`, `folder-watcher`, `packages/loader`, `packages/normalizer` |
| 5 | **Spine & Continuity** | **Gap** | `services/spine`, `knowledge`, `continuity`, `context`, `signals`, `packages/spine-schema`, `spine-entities`, `hermes-spine-memory` |
| 6 | **Projection & Experience** | Naming | `packages/projection-engine`, `projection-contracts`, `services/projection`, `context-fetch`, `packages/workbenches`, `apps/web`, `apps/workspace` |
| 7 | **Cognitive & Agent Runtime** | Partial | `services/twin-orchestrator`, `iw-agent-runtime`, `agent-registry`, `intelligence`, `packages/adk`, `packages/model-gateway` |
| 8 | **Capability & Governance** | Strongest | `services/capability`, `govern`, `mcp-pool`, `packages/lib/capability-fabric`, `packages/spine-network` |
| 9 | **Execution & Closure** | Aligned | `services/hermes`, `services/pipeline/promotion`, `packages/core/execution-orchestrator`, `services/workflow` |

### Plane notes

**1 — Identity & Authority.** Well covered, with one open question: the Gateway carries **both**
`clerk-auth.ts` and `descope-auth.ts`. "One Auth" with two identity providers wired needs a stated
reason — mid-migration, or deliberate IdP layering — or it becomes a drift by accident. *Needs a
founder or engineering answer, not a code change.*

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
"Workbench Contract" does not exist under that name. The word *Workbench* is overloaded — see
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

> ## ⚠️ Ordering superseded — 2026-09-01
>
> The entries below remain accurate **as measurements**, but their ranking is superseded by the
> priority stack in
> [ADR-2026-09-01-02](adr/ADR-2026-09-01-02-reference-execution-is-the-next-design-target.md).
> The next design target is the **Reference Execution — Business Context to Verified Outcome**, and
> `G-04` is explicitly deprioritized to P2.
>
> ## ⚠️ This survey is stale
>
> Stamped against `0ebc224c`. `origin/main` has since moved to `e167ede1` — PR #162 merged,
> landing `G-01` and `G-06`. **Per this tree's own rule, an alignment document without a current
> stamp is void.** Re-survey before using this as a baseline.
>
> Note also that PR #162 merged an *incomplete* snapshot: it took only the first commit, so
> `origin/main` still carries the superseded `00-INTEGRATEWISE-CANON.md` / `23-` / `24-` structure.
> The realignment to the Founder Canon's Appendix B naming has not reached `main`.

Ranked by structural consequence, not by effort.

---

## G-12 · Business context never reaches the action surface — **CRITICAL · STARTED 2026-09-03**

The largest gap between the product thesis and the code.

**Canon §1A:** *"Business Context is the only thing that connects the entire workspace to every
other feature. Without business context, there is no meaning in working in SpineWorkspace."*
Business context must lead every surface, every action and every ranking, and **priority is
business priority** — objectives, goals and KPIs decide order.

**Code:** the four context actions resolve against `ActiveContextBundle`. That contract carries
`principal`, `projection`, `selection`, `entityContext`, `entity360`, `formation`, `knowledge`,
`memory`, `evidence`, `capabilities`, `policy`, `freshness`, `uncertainty`, `returnState` — and
**no objectives, goals or KPIs**. Zero matches for those terms anywhere in
`packages/context-contracts`.

KPI *measures* exist, but only as entity-level fields in the Projection Engine — `target_value`,
`current_value`, `health_score`, `probability`, `stage`, `target_date`, under the comment
"Canonical KPI & Business Context dimensions (§11.1a)"
(`packages/projection-engine/src/types.ts:137`). They are assembled at entity level and stop there.

**Consequence:** an action can see *what this record is*, but not *which goal it serves or how it
ranks*. Nothing in the running system can order work by business priority, because the dimension
required to do so never reaches the surface that would use it. The Mission → Objectives → Goals →
KPIs → Work chain from canon §13 exists in doctrine and not in the contract.

**Decision:** [ADR-2026-09-01-01](adr/ADR-2026-09-01-01-context-actions-are-ambient.md)

**Shape of the fix:** extend `ActiveContextBundle` with a business-context / intent section
carrying the entity's place in the objective chain and its governing KPIs, have the Projection
Engine populate it from dimensions it already assembles, and have `ContextActionSlot` resolve
availability and ranking from it. This touches the Projection Engine and every consumer of the
bundle — scoped, not started.

**STARTED 2026-09-03 (first slice):**
- `ActiveContextBundle.businessContext?: BusinessContextAlignment` added
  (`packages/context-contracts/src/active-context.ts`) — optional for backward compatibility.
- `context-fetch` assembler populates it from the entity's canonical KPI dimensions
  (`target_value`, `current_value`, `health_score`, `probability` via selection attributes),
  with `chainComplete: false` — honest partial: KPI measures surface, the objective/goal chain
  above them is still not populated anywhere in the data.
- Consumer: `ContextualTwinInvocation.businessAlignment` (Twin context now receives the KPIs this
  work serves) and `ContextActionSlot` renders the business-priority line with a visible
  `(partial chain)` marker when `chainComplete` is false.

**Remaining:** objective/goal chain data source (lifecycle chain from canon §13), priority
ranking of actions from business priority, projection-engine-side objective resolution.

---

## G-13 · The Platform view has three homes — **HIGH** *(new, 2026-09-01)*

Canon §2A requires User, Platform, Package, Pipeline-execution and Agentic-execution views to be
**distinct**. The Platform view is not one surface.

**Code — three candidate homes:**

| Location | State |
|---|---|
| `apps/web/app/platform/` | A platform surface **inside the user-view app**. Sections include integration-manager, connector-marketplace, telemetry, tool permissions, autonomous policy gates. |
| `apps/platform/` | Has `app/architecture`, `tailadmin-architecture`, `api`, a shell. |
| `apps/platform-console/` | Has `src/app` with `organizations` and `users`. The name matching canon §25 ("Platform Console") — but the thinnest of the three. |

**Consequence:** an operator cannot be pointed at *the* Platform view, and a change to operator
experience has three places it might belong. It also puts operator-shaped sections inside the
application whose entire job is to hide infrastructure from the user (canon §10, Appendix C item
22).

**Unverified — needs checking before it is treated as a security finding.**
`apps/web/app/platform/` contains no in-page authorization: no `useSession`, `auth()`,
`currentUser`, role or redirect. Next.js middleware does cover the path
(`matcher: ["/((?!_next/static|_next/image|api/|favicon.ico).*)"]`), so it is not unprotected by
default — **but I did not verify whether that middleware enforces an operator role for
`/platform`.** Confirm before concluding either way. Much of the content also reads as descriptive
rather than operational, so this may be an informational page rather than a live console.

**Decision needed:** which surface is the canonical Platform view, and what happens to the other
two. Canon §25's naming points at `apps/platform-console`, but that is the least built.

---

## G-11 · A surface implements the four actions outside the governed path — **CLOSED 2026-09-03**

**Code:** `apps/web/app/app/workbench/sales/page.tsx` renders "Store in Spine" three times
(lines 117, 155, 194), each driven by local `setShowStoreModal` component state rather than
`ContextActionSlot`.

The *placement* is correct — per-card, not a toolbar, consistent with
[ADR-2026-09-01-01](adr/ADR-2026-09-01-01-context-actions-are-ambient.md). The *path* is not: no
governance decision, no evidence requirement, no proposal, no approval, no reconciliation.

Same class as `G-06` — a parallel ungoverned path — though a UI one. The page has no inbound links
and appears to be an orphaned demo, which is why it is HIGH rather than CRITICAL. Confirm it is
dead, then delete it or route it through the slot.

**CLOSED 2026-09-03:** confirmed dead (zero inbound links; `/workbench/*` permanently redirects to
`/work`) and deleted. The four actions exist only through `ContextActionSlot` (governed path).

---

## G-01 · Three continuity domains collapsed into two — **CLOSED 2026-08-31**

**Was:** `packages/hermes-spine-memory/src/types.ts:29` defined
`MemoryScope = "personal" | "org"`, and the namespace header described `personal:user:{id}` as
holding *"twin chat history, personal notes"* — one namespace, two participants. `routeTwinMemory()`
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
- `apps/web/public/docs/architecture/PRODUCT_FRAMING_LOCK.md` §8, §15 — defines *Twin Workbench*
  as "the agentic work environment used by the user's Twin." Per-user, Twin-owned. Was still
  marked **CURRENT PRODUCT FRAMING**.
- `docs/architecture/SPINEWORKSPACE_CANONICAL_PRODUCT_MANUAL.md` — headed *"THE DEFINITIVE
  END-STATE MODEL… frozen source of truth."* Lists **Twin Workbench** as architectural layer 10
  and **Coworker** as layer 9.

**Canon:** *Twin is not the AI Workbench.* Twin is the human-facing AI coworker operating inside
the AI Workbench, which hosts Twin **and** Spine Agents.

**Decision:** [ADR-2026-08-31-01](adr/ADR-2026-08-31-01-ai-workbench-supersedes-twin-workbench.md).
Both documents have been stamped superseded.

**Coworker — RESOLVED against the Founder Canon.** This was previously recorded as needing a
founder decision. The Founder Canon settles it: "coworker" appears only as a **common noun
describing Twin** — *"Twin is the human-facing contextual AI coworker operating within the AI
Workbench"* (§0.3 item 6, §32) — never as a distinct layer or component. Appendix C item 5 names
the human-AI interface as **Twin**, with no Coworker beside it.

So the Product Manual's layer-9 *Coworker* is **retired, absorbed into Twin**. Not a separate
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

| Sense | Where | Example values |
|---|---|---|
| Participant class *(canon)* | `00-INTEGRATEWISE-CANON.md` | Human Workbench, AI Workbench |
| Department / domain *(live)* | `packages/workbench-config`, `packages/workbenches` | cs, finance, engineering, founder |
| Surface / modality *(live)* | `apps/web/components/workbenches/` | email, calendar, tasks, inbox, approvals |

### Action taken

`packages/types/src/projection-layers.ts` **deleted**, and its barrel export removed from
`@integratewise/types`. Beyond squatting on `WorkbenchType`, it defined **`TwinWorkbench`** — the
exact term superseded by [ADR-2026-08-31-01](adr/ADR-2026-08-31-01-ai-workbench-supersedes-twin-workbench.md)
— and being barrel-exported made it reachable by autocomplete and adoptable at any time. Same
shape as `G-06`: dead code encoding a superseded model.

Deleted rather than renamed, because renaming would have preserved a duplicate of a model the live
packages already implement better. Full suite before and after: identical (61 failed / 50 passed —
all pre-existing unresolved imports in an unbuilt workspace).

### Deliberately not done

**The live departmental surface keeps its name.** Renaming it would touch ~315 files plus Gateway
CORS and hostname routing, to resolve a vocabulary concern. That is a bad trade, and the canon does
not require it — canon requires that *Workbench* mean participant class in canonical documents and
new work, not that every existing identifier be rewritten.

Note the live app layer already disambiguates better than the dead type did:
`apps/web/lib/core/workbenches/types.ts` uses **`DepartmentWorkbench`**.

**Open:** whether to adopt `DepartmentWorkbench` / domain-lens naming consistently in new code. A
naming convention question, not a refactor.

---

## G-05 · Spine Agents are not first-class — **HIGH**

Named, not modelled.

**Code:** the term appears in two files. `services/agent-registry/src` is a single `index.ts`. No
agent-owned memory namespace, no per-agent authority record.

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

## G-10 · AI Continuity is neither persisted nor grounded — **HIGH** *(new 2026-08-31, reframed 2026-09-01)*

### The question was wrong

This entry originally asked: *"which store backs AI Continuity Memory?"* Canon §1A reframes it, and
the reframing is the more important half:

> **How does AI maintain independent continuity while remaining grounded in, and accountable to,
> the authoritative Business Context Spine?**

*Accountable to*, not merely *grounded in* — the AI's continuity must be answerable to business
context, not just correlated with it.

Storage is an implementation of grounding, not a substitute for it. Both personal and AI memory
*operate on* Business Context — they do not replace it. A persisted AI memory that drifts from the
Spine would satisfy the original question and still fail the product: it would be an AI with a good
memory of things the organization no longer believes.

So this gap has two halves, and only the first was previously recorded.

### Half one — nothing persists it

AI continuity has no persistent home. Neither candidate substrate is live.

**Code:**
- `packages/hermes-spine-memory` — a complete CouchDB substrate (client, namespaces, continuity
  object CRUD) with **zero consumers**. Nothing imports it.
- `services/continuity` — binds `env.DB` (D1) exclusively. Its `wrangler.toml` carries the note
  *"SUPABASE_* secrets removed — service uses env.DB (D1) exclusively (DECISION 22)"*, and
  `src/couchdb.ts` no longer exists.
- `apps/web/lib/core/twin-memory/store.ts` — in-memory `Map` implementation, headed *"Production:
  Replace with Supabase or database backend."*

**Consequence:** the three-domain model now exists correctly in types (`G-01`), but nothing writes
through it. Twin's working memory does not survive a process restart.

**Stale documentation to correct:** `services/continuity/README.md` still instructs
`wrangler secret put COUCHDB_URL / COUCHDB_USER / COUCHDB_PASSWORD`, and
`apps/web/public/docs/internal/status/SERVICE_ARCHITECTURE_REPORT.md` lists a `src/couchdb.ts` that
no longer exists. Both imply a CouchDB deployment that is not there.

### Half two — nothing grounds it

Even once persisted, there is no mechanism keeping AI continuity anchored to the Spine:

- **No grounding reference.** `ContinuityObject` carries `references: ObjectReference[]` typed as
  `entity | document | session | task | decision | signal` — but nothing requires a continuity item
  to reference the business context it was formed against, and nothing invalidates it when that
  context changes.
- **No staleness signal.** `ActiveContextBundle` has `freshness` and `uncertainty` for the context
  it assembles, but AI continuity is not assembled through that path, so it inherits neither.
- **No business anchor to ground *to*.** Per `G-12`, objectives, goals and KPIs never reach the
  context surface — so even a grounding mechanism would have nothing to bind against beyond entity
  identity.

**G-10 half two is therefore blocked on `G-12`.** Business context has to arrive at the surface
before AI continuity can be held against it.

### Decisions needed

1. **Grounding contract** (architecture, blocked on `G-12`) — what a continuity item must reference
   in business context, and what happens to it when that context moves. This is the decision that
   matters.
2. **Store** (implementation) — the existing CouchDB substrate, D1 alongside `services/continuity`,
   or something else. Answer this *after* (1), so the store is chosen to serve grounding rather
   than grounding retrofitted onto a store.

---

## A note on "memory scope" meaning three different things

Not a gap, but a trap for the next reader. Three unrelated axes share the word *scope*:

| Location | Axis | Values |
|---|---|---|
| `packages/hermes-spine-memory` | **Ownership / continuity domain** | `org`, `personal`, `ai` |
| `apps/web/lib/core/twin-memory/types.ts` | **Durability / lifetime** | `SESSION`, `WORKING`, `LONG_TERM`, `ORGANIZATIONAL` |
| `packages/context-contracts/src/active-context.ts` | **Retrieval facet** (Active Context Bundle) | `session`, `user`, `work`, `entity`, `organization` |

Only the first is the canonical three-domain model. The other two are legitimate but differently
named concepts, and both use `organization`/`ORGANIZATIONAL` in a sense that overlaps but is not
identical to `org`. Renaming is deferred — recorded so nobody "fixes" the wrong one.

---

## Open questions (not gaps)

Recorded because they need an answer from someone, not a code change from anyone.

| # | Question |
|---|---|
| Q-1 | The Gateway carries both `clerk-auth.ts` and `descope-auth.ts`. Is "One Auth" with two IdPs a migration in flight, deliberate layering, or accidental drift? |
| Q-2 | Is MCP Pool in the L1 read path? Requires tracing, not opinion. |

**Closed:** *"Is Coworker an aspect of Twin, or retired?"* — answered by the Founder Canon. Retired, absorbed into Twin. See `G-03`.


## G-14 · Agent Home is not a unified runtime — **HIGH** *(new, 2026-09-03, from Canonical Product Spec)*

The spec names **one governed Agent Home per workspace**: `shared/` (workspace context, policies,
knowledge, capabilities, model registry), `twin/` (orchestration + continuity state), and `runs/`
(specialist agents as isolated scoped runs). Code has fragmented pieces (agent registry, Twin
runtime, twin-memory store) but no unified Agent Home runtime, and the "runs as scoped tasks, never
competing user-facing identities" model is unbuilt. Twin intervention levels 0–5 (Observe → Inform
→ Explain → Propose → Prepare → Execute) are likewise not modeled explicitly. Users must see
outcomes, evidence, decisions, and approvals — never an "Agents" menu.

---

## G-15 · Fortress audit plane does not exist as a named plane — **HIGH** *(new, 2026-09-03, from Canonical Product Spec)*

The spec defines **Fortress**: an append-oriented, tamper-evident, retention-governed audit plane
(decisions, approvals, policy checks, actions, outcomes, verification) with a defined decision-trace
shape: context snapshot refs, evidence refs, rationale summaries, model/version, proposal/approval,
tool calls, results, verification state. Raw chain-of-thought must NOT be retained as an enterprise
persistence contract. Audit logs exist (canon §17) but no unified Fortress plane or decision-trace
shape.

---

## G-16 · Role grammar (16 sections) and role-specific entity models — **MEDIUM** *(new, 2026-09-03, from Canonical Product Spec)*

The spec freezes a 16-section workbench grammar (Home/Role Brief, My Work, Primary Portfolio,
Entity 360, Pipeline/Queue, Timeline, Calendar, Communications, Documents & Knowledge, Signals &
Risks, Approvals, Planning Canvas, Reports & Metrics, Automation & Playbooks, Recent Work, Twin
Detail — Twin Detail is click-triggered, never a permanent sidebar) and 12 canonical roles with
distinct entity models (Founder→Strategic Objective, Sales→Opportunity, Legal→Contract/matters/
clauses, Technology→Service/repos/PRs, Support→Ticket/SLAs/escalations, …). Current code has 10
department configs; the grammar and role-specific entity models are not yet projection contracts.

---

## G-10 (updated) · AI Continuity — L1–L8 promotion stages not modeled — *(reframed 2026-09-03)*

The spec fixes the memory lifecycle as an eight-stage pipeline: L1 Twin insight → L2 Intake → L3
Triage → L4 Evolution → L5 Promotion candidate → L6 Approval → L7 Organizational continuity → L8
Verified knowledge. Dynamic records must retain tenant/entity linkage, confidence, generating actor,
and OODA episode association; canonical promotion requires governed review; memory supports
provenance, correction, supersession, expiration, retention, and conflict resolution. The existing
promotion law satisfies the boundary; the explicit stage model does not exist yet.
