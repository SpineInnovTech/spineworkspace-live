# SpineWorkspace — Context-First Master Implementation Plan

**Class:** EXECUTION PLAN — subordinate to `00` and `07`. Does not redefine architecture.
**Status:** CURRENT (2026-10-08)
**ADR:** [`adr/ADR-2026-10-08-01-context-first-execution-plan.md`](adr/ADR-2026-10-08-01-context-first-execution-plan.md)
**Principle:** Context is the platform's responsibility, not the user's.
**Execution board:** [`../plans/2026-11-03-v1-task-board.md`](../plans/2026-11-03-v1-task-board.md) — approved 2026-11-03; records card order, ownership and acceptance evidence for V1.

Supersedes the nine-workstream “lanes 1–4” ordering (canon commit → gateway boot → SHA housekeeping → operator cert) as a **product completion** story. Those lanes remain useful hygiene; they are not the product.

The Grok-titled “Context Assembly Principles” document was named in a prior transcript but was not supplied as a file. This plan uses the Context Assembly rules already in `07`, founder canon, and `ActiveContextBundle` / `services/context-fetch`. It does not claim to quote that Grok file.

**Goals-based measurement (2026-10-24):** Organization profile → goals → deterministic observations/evaluations → signals → Work is specified in [`39-GOALS-BASED-ORGANIZATION-ARCHITECTURE.md`](39-GOALS-BASED-ORGANIZATION-ARCHITECTURE.md) §2 and §8.4. Contract owners: [`GOALS-CONTRACT-OWNER-MAP.md`](GOALS-CONTRACT-OWNER-MAP.md). Gap tracking: **G-25** in the alignment register.

---

## Status vocabulary (mandatory)

| Mark | Meaning |
| --- | --- |
| **Target** | Required by `07` + this plan |
| **Code** | Implementation exists in this branch |
| **Wired** | Used on a live request path (not only unit tests) |
| **Live-proven** | Evidence under `docs/evidence/` with TRACEABILITY vocabulary |

A merged PR is never Live-proven. Presence of a Worker or Wrangler file is never Live-proven.

---

## 1. Correct operating architecture

This is the `07` loop, with Context Assembly named as the shared runtime — not a UI fetch.

```text
Configuration Fabric (boot)
  YAML → validate → compile → pin EffectiveConfig → gateway / service readiness
        │
        ▼
Descope → One Access → My Work
  actor, tenant, workspace, authority
  no mandatory activation wizard
        │
        ▼
Connectivity / Discovery / Four flows
  Flow D Binding  (authorizes A/B/C; discovery proposes, does not grant)
  Flow A Structured
  Flow B Evidence
  Flow C Cognitive
        │
        ▼
Spine Fabric — Shared Business Context
  Entities · Work · Goals · KPIs · Relationships
  Events · Evidence · Decisions · Governed Memory
        │
        ▼
Context Assembly (governed runtime)
  identity + authority
    → permission filter
    → relevant context
    → freshness + provenance
    → bounded context bundle + receipt
        │
        ├──────────────┐
        ▼              ▼
 Human Workbench   AI Workbench / Twin
 Views · Canvas    OODA · Reasoning
 Decisions         Agents · Proposals
        │              │
        └──────┬───────┘
               ▼
 Capability → Governance → Hermes → Providers
               ▼
 Source read-back → Verify → Reconcile → Promote
               ▼
 Invalidate projection → reassemble context → continue Work
```

**Essential correction:** Context Assembly is used by Workbench, Twin, agents, the projection engine, and continuity. It is not a private helper of the UI.

---

## 2. Where this branch actually is (2026-10-08)

Honest map against the repo. Not a claim of product completion.

| Stage | Workstreams | Repo now | Product now |
| --- | --- | --- | --- |
| **M0 Trusted foundation** | MP-01, MP-02 | Compiler + host templates + fail-closed One Access **code** on this branch. Gateway EffectiveConfig boot **code** exists; live TEST still often `authority=legacy`. Remaining CZ/demo pins in operator scripts and some UI fixtures. Public hosts locked to `spineworkspace.com`. | Any user must still get tenant from membership, not Customer Zero. Not Live-proven as the only serving authority. |
| **M1 Connected context** | MP-03–07 | Flow A writer/normalizer/pipeline **code**. Flow B knowledge path **code**. Flow C triage/govern/pipeline **code**. Host discovery contracts **code** (`host_discovery_sha`, D0). Linking/graph incomplete as a single Work graph. | Discovery must not grant. Not a live connected-estate journey. |
| **M2 Context Assembly** | MP-08, MP-12 foundations | `services/context-fetch` assembles `ActiveContextBundle`. Gateway injects One Access `{tenantId, principalId}` and rejects browser tenant mismatch. Receipt/freshness/uncertainty fields exist on the contract. Twin still has historical direct-store habits to finish eliminating. KPI `default_current` templates exist and are unused at emit (latent fabrication). | Assembly is **Code + partially Wired** for Workbench `context:fetch`. Not Live-proven as the sole Twin/agent context authority. |
| **M3 Human–AI Work** | MP-09, MP-10 | Workbench shell + projection routes **code**. Account 360 menu gap observed on live TEST. Twin OODA **code**. | Views must wait on Work/Context contract. Not certified. |
| **M4 Closed execution** | MP-11 | Capability → Govern → Hermes **code** is the strongest plane. Independent source read-back / reconcile / rehydrate not Live-proven. | Execution ≠ outcome. |
| **M5 Certification** | MP-13 | T1 demo dry-run 11/14 last live attempt; T2 Neon `tenant-a` / CZ substitution forbidden; T3 C14 local harness PASS, live RUNTIME OBSERVED pending. | **NO-GO** until the generic tenant lifecycle and dynamic binding mechanism are live-proven for independently provisioned tenants. A payment-failure Work item is an example journey, not the definition of tenancy. |

**Current execution priority (do not skip):** finish M0 (no silent tenant bind; compiled config as serving authority on TEST) → make MP-08 the integration center on real linked Work → then M3/M4 → MP-13.

Do not start new sidebar/estate compile (Class D) or more role views until M2 is wired for Workbench **and** Twin from the same assembly service.

---

## MP-01 — Canonical architecture and configuration authority

**Priority:** P0 — Foundation · **Stage:** M0

| ID | Task | Status |
| --- | --- | --- |
| 01.1 | Preserve `07`, its ADR, canonical references | **Live-proven as docs.** Architecture is current. |
| 01.2 | Center is Shared Business Context, not a global copy of external records | **Target + Code** in schema/canon. Runtime still mixes cache vs canonical in places. |
| 01.3 | Four independent ingestion paths; human/AI workbench distinction | **Target + Code** (services exist). Not Live-proven as one Work journey. |
| 01.4 | Compile `config/` through `packages/config-fabric` / `packages/config` into pinned EffectiveConfig | **Code.** Fabric phases F2–F8 incomplete. |
| 01.5 | Gateway boot loads pinned config; validate `env_config_sha`; fail closed | **Code** (`effective-config-boot.ts`). Default authority is `legacy` unless `EFFECTIVE_CONFIG_AUTHORITY=compiled`. G-22 verified in tests, **not** Live-proven as TEST serving gate. |
| 01.6 | Workbench consumes validated config; no second compiler | **Code** (workbench does not call `compileEffectiveConfig`). |
| 01.7 | `configs/` for tooling; secrets only as `secretRef` | **Code** in fabric YAML. Operator env still mixes Infisical prod vs YAML `project_env: test`. |
| 01.8 | `host_discovery_sha` separately versioned; never automatic authorization | **Code** as D0 contract. Must stay proposal-only. |

**Acceptance:** Gateway and Workbench use one validated configuration contract. No tenant default, hardcoded host estate, or secondary compiler silently overrides it.

**Hosts:** Product DNS is `*.spineworkspace.com` (`gateway.{env}.spineworkspace.com`; empty `env.deploy` → `gateway.spineworkspace.com`). Parent is Spine InnovLabs. `integratewise.ai` is retired.

---

## MP-02 — One Access, tenant isolation and authority

**Priority:** P0 — Security prerequisite · **Stage:** M0

Model: **one tenant, many users.** Principal id ≠ tenant id. Membership is `tenant_users`. Headers confirm; they do not grant.

| ID | Task | Status |
| --- | --- | --- |
| 02.1 | Authenticate via Descope (or YAML identity adapter) | **Wired** on TEST Descope project. |
| 02.2 | Resolve principal, tenant, workspace, role, entitlements, permitted projections | **Code + partially Wired.** Empty membership is `TENANT_REQUIRED` (403), not Customer Zero. |
| 02.3 | Remove live `iw-customer-zero` / demo / public-env tenant fallbacks | **In progress on this branch.** Live `\|\| "iw-customer-zero"` request paths largely removed. Remaining: some operator scripts, admin MCP board fixture, CZ JIT org/team ids when membership **is** CZ, `.cursor` mock (fixture — keep out of runtime). |
| 02.4 | `x-tenant-id` is consistency assertion | **Code** in `packages/tenancy` (session first). Store JWT-first on this branch. Browser must not send `localStorage` tenant as authority. |
| 02.5 | Trusted authority for M2M (audience, purpose, expiry) | **Partial Code.** Service-secret paths exist; not a full purpose-bound envelope. |
| 02.6 | Tenant, user, Work, data-scope predicates on read/write/memory/execution | **Partial Code.** Context fetch overwrites tenant from One Access. Twin/agent leftover pins being removed. |
| 02.7 | Negative tests: spoofed header, no membership, cross-tenant, cross-Work continuity | **Code** in tenant-authority / tenancy / gateway tests. Isolation step observed 403 on last T1 dry-run. Not a full Live-proven matrix. |

**Acceptance:** Tenant B cannot retrieve context, memory, capabilities, or provider access for tenant A, including via a modified header or internal tool call.

---

## MP-03 — Host-connected ecosystem and Flow D

**Priority:** P0 — Connectivity · **Stage:** M1

Discovery proposes. Flow D binds and grants. My Work opens without waiting for hydration.

Status: **Target + partial Code** (host adapters, discovery SHA, marketplace connections). **Not Live-proven** as signed host-estate → eligible bindings for a non-CZ tenant.

---

## MP-04 — Flow A: structured operational context

**Priority:** P0 — Business state · **Stage:** M1

Gateway → Loader → normalize → resolve → Pipeline writer. No fabricated KPI/goal currents. No full-database copy.

Status: **Code** in pipeline/normalizer/canonical writer. **Not Live-proven** that a provider Account/Invoice/Ticket resolves to the correct entity for a payment-failure Work item without CZ substitution.

---

## MP-05 — Flow B: unstructured evidence and knowledge

**Priority:** P0 — Business explanation · **Stage:** M1

Ingest → Parse → Classify → Extract → Enrich → Route → Govern → Promote. Embeddings are not facts.

Status: **Code** in knowledge/continuity paths. **Not Live-proven** as Work-linked contract + email + transcript in one authorized bundle.

---

## MP-06 — Flow C: AI interaction and cognitive continuity

**Priority:** P0/P1 · **Stage:** M1

Personal → Brainstorming by default. Triage proposes. Governance decides. Pipeline promotes. Chat is never organizational truth.

Status: **Code** for triage/govern/pipeline. **Not Live-proven** staging isolation on TEST.

---

## MP-07 — Truth–context linking and the Work Graph

**Priority:** P0 · **Stage:** M1

Goal → KPI → Signal → Work → Action → Decision → Outcome. Schema Generator proposes; it does not silently change ontology.

Status: **Code** for contracts and enricher lattice. `default_current` in templates is **latent fabrication** — unused at emit; delete before any mapper reads it. Graph as a navigable Work surface is **not Live-proven**.

---

## MP-08 — Context Assembly Runtime (primary workstream)

**Priority:** P0 — Central product capability · **Stage:** M2

Reusable runtime (`services/context-fetch` + Gateway One Access injection). Not a second database. Not a prompt builder.

| ID | Task | Status |
| --- | --- | --- |
| 08.1 | `ActiveContextBundle` request: actor, tenant/workspace, purpose, `work_id`, projection, capability, temporal scope | **Partial Code.** Bundle + projection/selection exist. `work_id` / purpose / intended capability / temporal scope are not first-class on every request. |
| 08.2 | Authority before retrieval; deny cross-tenant / cross-Work / unauthorized memory | **Partial Wired.** Gateway stamps One Access tenant; mismatch 403. Work-scope deny not complete. |
| 08.3 | Business graph: Work, entities, lifecycle, goals, KPIs, signals, neighborhood | **Code.** Tenant-scoped Work-root from D1 `work_items` when `assemblyIntent.workId` is set. Missing or workspace-inaccessible Work → `work_root_unresolved` with no fallback. Entity mismatch → `work_root_anchor_mismatch` (Work stays the root). Neighborhood disclosed as IDs. `Work.priority` and `dueAt` remain source fields; optional `priorityRank` is overlay only. Not Live-proven. |
| 08.4 | Evidence with provenance and governance state | **Partial Code.** Evidence scopes on bundle. |
| 08.5 | Continuity: approved org memory vs personal vs agent checkpoints — do not merge authority | **Partial Code.** Memory scopes exist; authority merge risk remains. |
| 08.6 | Relevance ranking | **Code.** Deterministic Work-root-first ranker (`rankContext`) combines due date, Work.priority label, goals/KPIs, signals, relationships, evidence, and freshness. Isolation runs before ranking. Missing/stale/conflicting signals are disclosed. Interpreted (AI) signals are capped and cannot be sole authority or replace Work. SEC-01: unknown/missing/fabricated origins classify as `uncertain` and never score as pipeline. Neighborhood expansion is budget-capped. Explanation stamped on `ActiveContextBundle.ranking` and policy-redacted. Not Live-proven. |
| 08.7 | Minimum sufficient context; explicit gaps | **Partial Code.** Uncertainty + formation assessment. Must never fill with `default_current`. |
| 08.8 | Context receipt: source IDs, scope, policy/config revision, freshness, gaps | **Code.** Every assembled bundle stamps `receipt`. `configSha` is a validated 64-hex EffectiveConfig pin or `null` — never invented from a missing or malformed pin. Gateway and Twin Orient forward the hop pin only when SHA is present. Not Live-proven. |
| 08.9 | Same assembly authority for Workbench projections and Twin/agent bounded context | **Partial Wired** for Workbench. Twin must not bypass with D1/Neon/R2/vector direct reads. |
| 08.10 | Cache derived bundles only; invalidate on source, permission, Work, approval, config change | **Code.** Derived `view_context_snapshots` / Entity 360 snapshots are the only cache. `applyContextInvalidation` isolates tenant then workspace, then deletes matching derived rows for source, permission, Work, approval, and config events. CTX-01: SELECT/DELETE is SQL-bounded (`tenant` + optional `workspace` + cause facet, `LIMIT 80`) with indexes in `0005_context_invalidation_indexes.sql`. Source tables including `work_items` are untouched. Gateway approval/Hermes closure hops `context:invalidate` when `CONTEXT_FETCH` is bound. Not Live-proven. Related-entity fan-out (CTX-02) and generations (CTX-03) remain open. |
| 08.11 | Partial-but-truthful on unavailable sources; never fabricate | **Partial Code.** Degraded Entity 360 path. Latent KPI templates must stay unused or be deleted. |
| 08.12 | Observability: latency, exclusions, version, misses, auth failures | **Code.** Worker stamps `context_fetch_runs` on assemble/deny/fail/auth-failure. Tenant-scoped `POST context:traces` via Gateway One Access. Platform `/platform/observability` renders those traces — latency, exclusions, config version, misses, auth failures, invalidation events. Fabricated health metrics are not used. Not Live-proven. |

**Acceptance:** Every consequential Work interaction gets a bounded, explainable, permission-correct bundle without the user collecting tools by hand.

---

## MP-09 — Projection Engine and Workbench experience

**Priority:** P1 · **Stage:** M3 (contracts in parallel; visual breadth after M2)

Preserve the fixed sidebar grammar. Work is the only dynamic primary. No browser-selected tenant. My Work immediately after auth. Services ≠ Support.

Status: **Code** for shell + projection routes. Live TEST last showed Work menu missing Account 360. Do not expand role views yet.

---

## MP-10 — Twin, OODA and agent coordination

**Priority:** P1 · **Stage:** M3

Twin obtains context **only** through Context Assembly. Twin coordinates specialized agents. Humans decide.

Status: **Code** for Twin/OODA. Direct-store access and tenant fallbacks are defects when present. Not Live-proven on a payment-failure Work item.

---

## MP-11 — Capability Fabric, Governance, Hermes, reconciliation

**Priority:** P0 · **Stage:** M4

`CapabilityIntent` → resolve → Govern → Hermes → source. Independent read-back. Reconcile. Promote. Invalidate assembly. HTTP 200 / accepted job is not success.

Status: **Code** is the strongest plane. **Not Live-proven** as one approved consequential provider action with independent verify.

---

## MP-12 — Memory, continuity and learning

**Priority:** P0/P1 · **Stage:** M2 foundations, M5 resume

Org / personal / AI scopes stay separate. Resume reassembles; it does not trust unapproved memory.

Status: **Code** for planes. Continuity live tests must not rewrite onto Customer Zero. Dual-store (Neon vs D1 `org_memory`) remains an authority question (ADR-2026-09-16-01).

---

## MP-13 — Certification and production-readiness

**Priority:** Release gate · **Stage:** M5

T1–T3 TEST lane is **this workstream's first evidence set**, not the definition of the product.

| ID | Task | Status |
| --- | --- | --- |
| 13.1 | Separate implemented / tested / deployed / live-proven | **In progress.** This document is the rubric. |
| 13.2 | Gateway EffectiveConfig load + fail modes | **Code + local tests.** Live compiled authority unproven. |
| 13.3 | Real One Access isolation + cross-tenant negatives | **Partial.** T1 isolation 403 observed; not a full matrix. |
| 13.4–13.10 | Host discovery, A+B bundle, Flow C staging, assembly receipts, Twin coordination, one action, read-back, resume | **Not Live-proven.** |
| 13.11 | Evidence vs gap IDs — do not conflate | **Required.** Nine-lane “complete” summary is hygiene only. |
| 13.12 | Controlled beta only after security + live-journey gates | **Blocked.** |

**Acceptance:** Certify the generic tenant lifecycle and dynamic binding mechanism so the same product path works for any authorized tenant without tenant-specific code or deployment changes. UAT uses multiple independently provisioned tenants (different providers, shared users, multiple workspaces, revoked connections, attempted cross-tenant access). Customer Zero is one of those tenants, not a special implementation. A payment-failure Work item remains a useful example of Flows A–C + Context Assembly + governed execution; it does not define tenant certification.

---

## 3. Sequence and dependencies

| Stage | Workstreams | Required outcome |
| --- | --- | --- |
| **M0** | MP-01, MP-02 | Compiled configuration + verified tenant authority |
| **M1** | MP-03–07 | Host discovery, four flows, governed linking |
| **M2** | MP-08 + MP-12 foundations | Authorized, bounded, provenance-backed working context |
| **M3** | MP-09, MP-10 | Workbench and Twin consume the same assembly |
| **M4** | MP-11 | Approved action, independent verify, rehydrate |
| **M5** | MP-13 | Real cross-system, cross-session journey |

Parallel work is allowed (Flow A adapters vs Flow C triage vs projection contracts). **Certification is not allowed** without identity, linking, and Context Assembly.

---

## 4. Canonical example: payment failure

This is an example Work journey on the Dynamic Tenant Binding Fabric — not a first-customer certification. An isolated API test does not replace a live tenant lifecycle proof.

1. **Entry** — Finance user signs in; authorized My Work; opens payment-failure Work.
2. **Observe** — Interaction requests Work-scoped context from Spine via Context Assembly.
3. **Assemble** — Account, Invoice, payment status, terms, communications, attempts, policy, authorized history. Missing items labeled.
4. **Orient** — Twin explains failure, causes, do-nothing consequences, options, with citations.
5. **Collaborate** — Review, consult, approve, or choose an authorized action.
6. **Act** — Capability → Govern → Hermes → provider.
7. **Verify** — Independent source read-back; reconcile against intended outcome.
8. **Continue** — Promote, invalidate, reassemble; Workbench and Twin refresh.
9. **Resume** — Later session continues the same Work with current permissions.

Works for host-held capability or IW-native adapter. Never binds the user to Customer Zero because the session was empty.

---

## 5. Cross-cutting invariants

- Context is not memory. Memory is one input to Context Assembly.
- Discovery is not authorization.
- Configuration is not tenant truth. YAML compiles product behavior; membership and facts are runtime.
- Source records are not globally copied truth.
- Triage is not a writer. Schema generation proposes; Pipeline promotes.
- Execution is not outcome.
- Workbench and Twin do not maintain competing context authorities.
- A missing source is a gap, not permission to invent data.
- One Work is the unit of coordination and continuity.
- All consequential execution follows the governed route.
- Principal → Tenant is many-to-many via verified membership. A multi-tenant user must explicitly select an authorized active tenant. No header, email domain, YAML list, or missing session invents a tenant.
- No live `DEFAULT_TENANT_ID`, hardcoded Customer Zero product branch, or tenant-specific onboarding.

---

## 6. Definition of product completion

Connect → Understand → Work → Act → Verify → Continue.

The measure is the proportion of real Work interactions that complete this loop correctly — not agent count, view count, connector count, document count, or merged PRs.

---

## 7. Next slice (do this; do not skip to views)

1. Finish M0 remaining MP-02 pins (operator scripts, fixture UI, M2M envelope). Keep Class F tests as tests.
2. Pin TEST gateway to compiled EffectiveConfig (`authority=compiled`) and prove fail-closed on SHA mismatch **live**.
3. Extend MP-08 request/receipt with `work_id`, purpose, and config SHA; make Twin/agent callers use `context:fetch` only.
4. Only then run MP-13 against `gateway.test.spineworkspace.com` for the generic tenant lifecycle (multiple independently provisioned tenants) — not Customer Zero as a product default, and not a single payment-failure journey as the definition of tenancy.
