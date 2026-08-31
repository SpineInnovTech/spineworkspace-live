# Gap Register — Canon vs Repository

**Class:** ALIGNMENT — this document **describes** the repository. It never defines architecture.
**Describes commit:** `0ebc224c` · surveyed 2026-08-31
**Companion:** [`23-IMPLEMENTATION-ALIGNMENT.md`](23-IMPLEMENTATION-ALIGNMENT.md)

Ranked by structural consequence, not by effort.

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

**Unresolved sub-item:** **Coworker** is a numbered architectural layer in the Product Manual and
a defined term in the Framing Lock, but has no place in the Founder Canon. It is either an aspect
of Twin or it is retired. **This needs a founder decision** — it is recorded in canon §3 as
unresolved rather than silently dropped.

---

## G-04 · "Workbench" means two different things — **HIGH**

Participant class vs. department.

**Code:** `packages/types/src/projection-layers.ts` defines `WorkbenchType` as a departmental enum
— `sales`, `cs`, `finance`, `support`, `marketing`, `engineering`, `legal`, `hr`, … The UI follows
it (`apps/web/components/workbenches/email-workbench.tsx`).

**Canon:** Workbench denotes a **participant class** — Human Workbench, AI Workbench. These are
orthogonal axes sharing one word, against the canon rule of one meaning per term. The departmental
lens needs a different noun.

**Sequencing:** mechanical but wide. Best done immediately after the ADRs land, before more code
adopts the ambiguous term.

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

## G-10 · The continuity substrate is designed but unwired — **HIGH** *(new, found 2026-08-31)*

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

**Decision needed:** which store backs AI Continuity Memory — the existing CouchDB substrate, D1
alongside `services/continuity`, or something else. This is an architecture choice, not a cleanup.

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
| Q-2 | Is **Coworker** an aspect of Twin, or retired? (canon §3) |
| Q-3 | Is MCP Pool in the L1 read path? Requires tracing, not opinion. |
