# SpineWorkspace — End-to-End Architecture: Canonical Companion

> **Status:** FROZEN — explanatory companion, derived, not authority
> **Version:** 1.0 (frozen 2026-09-03, after two review rounds)
> **Supersedes:** end-to-end writeup v1 (2026-09-03), first revision v2 (2026-09-03), and the pre-freeze refined draft
> **Authority order:** `SpineWorkspace_Founder_Canon_2026-08-31.md` and the architecture authority chain in `CANON.md` > this document. Where this document conflicts with canon, canon wins.
> **Documentation architecture:** the Founder Canon remains authority; this document explains it; repository alignment and evidence documents prove how much of it is implemented. Product loop first → machine second → implementation proof last. **No further architecture should be added to this document.**

---

## 0. Read this first

There are two dimensions that must not be collapsed:

1. **The organizational lifecycle** — what the system accomplishes:
   `Business Context → Work → Outcome → Continuity`
2. **The technical execution stack** — how the system makes it happen. The chain does not end at reconciliation; closure continues through governed write-back and rehydration into the next work state:

```text
Identity
→ Ecosystem
→ Discovery / Activation
→ Ingestion
→ Spine
→ Projection / Active Context
→ Human / AI Work
→ Capability
→ Governance
→ Execution
→ Outcome
→ Re-ingestion
→ Verification
→ Reconciliation
→ Governed Spine Update
→ Projection Refresh / Rehydration
→ Next Work
```

The first is the product. The second is the machine — and the machine is a **closed loop**, not a one-way pipeline.

The Founder Canon makes **Business Context the semantic foundation**: people, work, AI, agents, knowledge, memory, capabilities, tools, communication, decisions, governance, execution, evidence, projection and continuity all derive their meaning from their relationship to the business. Anything that cannot be related to business context, work, or outcome has a questionable place in this architecture.

---

## 1. The business-level loop

Business Context is **both the semantic starting point and the continuity destination**. The loop returns to Business Context through updated projection — it does not terminate in a separate "memory" destination:

```text
                 ORGANIZATION
              Goals · Objectives · KPIs
                         │
                         ▼
                 BUSINESS CONTEXT
                         │
              ┌──────────┴──────────┐
              ▼                     ▼
        HUMAN PARTICIPANT     AI PARTICIPANT
              │                     │
        Personal Context       AI Continuity
              │                     │
              └──────────┬──────────┘
                         ▼
                        WORK
                         ▼
                 GOVERNED ACTION
                         ▼
                      OUTCOME
                         ▼
              VERIFY / RECONCILE
                         ▼
                BUSINESS CONTEXT
                         │
                  updated projection
                         ▼
                    NEXT WORK
```

Underneath this loop sits the complete technical machine.

---

## 2. Identity → Authority

Everything begins with One Auth. It is not `login → session`; it is the bootstrap of **who, where, and under what authority**:

```text
                    IW ONE AUTH
                         │
        ┌────────────────┼────────────────┐
        ▼                ▼                ▼
      Human             Twin             Agent
        └────────────────┼────────────────┘
                         ▼
             Tenant / Workspace / Role
                         ▼
             Scope / Consent / Authority
                         ▼
                    Delegation
```

Provider credentials (Google OAuth, GitHub App, Salesforce OAuth, Slack OAuth, API keys, MCP credentials) answer _"can this connection access the system?"_ One Auth answers _"who is using it, inside which tenant/workspace, with which authority?"_

**Invariant:** downstream services consume the established identity, tenant, workspace, scope and authority context; they must not independently redefine the actor's authority model. **Capability authorization remains subject to Governance** — One Auth establishes the authority context; it does not pre-authorize consequential operations at login.

---

## 3. Ecosystem → Connect the organization

The Integration Manager owns the ecosystem lifecycle: connections, OAuth, provider setup, discovery, schemas, objects, events, webhooks, mappings, subscriptions, sync, health.

It spans SaaS systems, APIs, databases, files, email, communication systems, internal systems, external agents, MCP servers, local capabilities and plugins.

**Invariant:** the Integration Manager does **not** become the organizational source of truth. It obtains external reality and feeds it into the governed context pipeline (§6). No provider — Salesforce, Jira, Slack, HubSpot — becomes truth.

---

## 4. Discovery → Understand what exists

Discovery maps the available world across systems/data, capabilities, schemas, agents, MCP and models. It is strictly separated from authorization:

```text
Discovery            → "What exists?"
Capability Fabric    → "How can it be performed?"
Governance           → "May it be performed by this actor?"
Hermes               → "Coordinate the authorized plan."
Execution Provider   → "Perform it."
Verification         → "What actually happened?"
Reconciliation       → "What becomes organizational state?"
```

**Invariant:** discovery ≠ authorization. Capability metadata never becomes accidental permission.

---

## 5. Configuration → Activation

Discovery tells us what exists. Configuration determines what is selected. Then the Activation Bridge **compiles** the active operating environment:

```text
             ACTIVATION MANAGER
                     ▼
              ACTIVATION BRIDGE  (runtime compiler)
                     ▼
        ┌─────────────────────────────┐
        │ ACTIVE OPERATING ENVIRONMENT│
        │ Identity · Tenant           │
        │ Workspace · Role            │
        │ Connections · Policies      │
        │ Data · Capabilities         │
        │ Agents · Readiness          │
        │ Runtime configuration       │
        └──────────────┬──────────────┘
                       ▼
                ACTIVE WORKSPACE
```

This is a **compiler boundary**, not an onboarding UI. The active environment is recompiled when operating conditions change: connector added, role changed, policy changed, capability installed, MCP activated, provider disabled, workspace configuration changed. This is what lets the Workbench adapt without spawning a separate product per department.

---

## 6. Two named flows — context pipeline and work/execution loop

The system has two distinct flows that must never share a name. "Pipeline" refers to the **context pipeline** only; the execution side is the **work/execution loop** (§20), and **Continuity/Rehydration** is the bridge between them.

### The context pipeline

```text
CONTEXT PIPELINE
External Reality
→ Gateway
→ Loader Runtime
→ Normalizer
→ Triage
→ Governed Spine Writer
→ Business Context
```

**Invariant:** _Triage classifies. Governance decides. The pipeline promotes. The Spine owns organizational memory. The Twin consumes the governed result._ No arbitrary connector, agent, or AI model may silently declare organizational truth.

### The work/execution loop

```text
WORK / EXECUTION LOOP
Intent
→ Work
→ Capability
→ Governance
→ Approval
→ Hermes
→ Execution
→ Outcome
→ Verification
→ Reconciliation
→ Spine
```

### The bridge

```text
Governed Spine Update
→ Projection Refresh
→ Rehydration
→ Next Work
```

The bridge is what closes the loop: verified outcomes re-enter Business Context, projections invalidate, workbenches rehydrate, and the next piece of work begins with better context.

---

## 7. Base Spine → Adaptive Spine

Every tenant starts with the **mandatory Base Spine** — never "whatever this connector happens to expose":

```text
MANDATORY BASE SPINE
  + Department Expansion
  + Industry Expansion
  + Role Expansion
  + Connector Expansion
  + Tenant Expansion
  + Contextual Expansion
  = EFFECTIVE SPINE
```

**Invariant:** expansion is **additive only**. The base cannot be reduced, replaced or redefined by a role, connector or industry. The organization — not any provider — owns the semantic model.

---

## 8. Spine Fabric → the connective tissue

The Spine Fabric is where the architecture converges. It carries business state, work state, knowledge, memory, continuity, relationships, decisions, events, evidence, provenance, policies, capability state and outcomes.

It is **not** the MCP server, not the MCP Pool, not the orchestrator, not the AI model, not the capability router, and not merely a database. The distinction:

```text
DATABASE  →  "What records exist?"
SPINE     →  "What is true, what happened, why, who owns it,
              what work is underway, what decisions were made,
              what evidence supports them, what happens next?"
```

It is the mechanism through which fragmented systems become connected organizational context and continuity. The ESB hub metaphor was explicitly rejected by the July architecture correction: tools connect once, and governed context becomes reusable.

### Storage — logical authority over physical placement

The architecture freezes the **logical Spine contract**, not a vendor-specific database. Physical implementation may use Postgres/Neon, D1, object storage, vector/search, event stores, caches and queues underneath the logical contract. The planes:

```text
                  LOGICAL SPINE
             ┌─────────┴─────────┐
       CANONICAL PLANE      OPERATIONAL PLANE
       Governed Neon/       Bounded, reconstructable
       Postgres truth       D1/KV runtime state
             │               cache · queues
       promoted truth        execution state
       business entities     reconciliation state
       relationships
       decisions · governance
       evidence · outcomes
```

**Invariant:** only the governed pipeline/writer path may commit canonical organizational truth. Operational stores accelerate, coordinate and execute — they never silently become truth.

---

## 9. Three memory domains

There are three distinct continuity domains, and they must remain distinct:

```text
                    BUSINESS CONTEXT
              ┌────────────┼────────────┐
              ▼            ▼            ▼
        BUSINESS       PERSONAL        AI
         MEMORY     CONTEXTUAL     CONTINUITY
              │         MEMORY        MEMORY
              │            │            │
              │            ▼            ▼
              │      HUMAN          TWIN
              │    WORKBENCH      WORKBENCH
              └────────────┬────────────┘
                           ▼
                         WORK → OUTCOME
                           ▼
                   GOVERNED PROMOTION
                           ▼
                    BUSINESS MEMORY
```

- **Business Memory** — what has become organizational knowledge and reality.
- **Personal Contextual Memory** — what matters to the individual while participating in the organization.
- **AI Continuity Memory** — what the AI participant needs to continue work effectively.

**Invariant:** _Shared business reality; separate participant continuity; governed promotion between scopes._ Personal and AI stores may share physical infrastructure as separate scoped stores or namespaces, but the AI can never silently turn its private working memory into organizational truth. This is why the Human Workbench and AI Workbench can collaborate without collapsing privacy, inference and organizational truth into one memory store.

---

## 10. AI Active Context — the composed, not retrieved, context

The Twin does not simply "retrieve memory." Its active context is **composed**, per the Founder Canon, of eight components — and must remain eight:

```text
            AI ACTIVE CONTEXT
  = Business Context Projection     (authoritative org reality)
  + AI Continuity Memory            (persistent AI state)
  + Current Objective
  + Current Work State
  + Evidence
  + Authority Envelope              (what this Twin may do)
  + Available Capabilities          (what this Twin may invoke)
  + Agent Runtime State
```

**Do not simplify this composition.** The full eight-part form matters because:

```text
Context ≠ Authority
Capability ≠ Permission
Memory ≠ Truth
```

Active Context belongs at the **Projection/Context Assembly boundary** — it is the mechanism by which different participants receive appropriate, governed context. The **Authority Envelope** and **Available Capabilities** terms are what make Twin context governed rather than generic. Where permitted, relevant personal/contextual information may participate without becoming business truth.

**Operating rule (Founder Canon):** _No participating worker — human, Twin, Spine Agent, ADK runtime, workflow or execution provider — begins meaningful work without a Spine-derived authorized context and Work identity._

---

## 11. Projection → one reality, participant-specific views

```text
                 BUSINESS CONTEXT
                        ▼
                PROJECTION ENGINE
              ┌─────────┴─────────┐
        HUMAN PROJECTION     AI PROJECTION
              ▼                   ▼
      HUMAN WORKBENCH      TWIN WORKBENCH
```

Projection varies by role, department, industry, responsibility, authority, policy, active work, current context and data availability. The same account can project as a Sales view (opportunity, stakeholders, renewal, risks, next action), a Finance view (revenue, contract, invoice, exposure, forecast) or an Executive view (strategic account, risk, decision required) — **the underlying truth is never duplicated; the projection changes.** Many projections ≠ many truths.

The Workbench is the human operating surface _across_ source systems, not a replacement for them. Salesforce UI, Jira UI, Slack UI remain specialized source-system surfaces; adaptive behavior comes from projections, never from separate per-department products or page-shaped truth stores.

---

## 12. The OODA interaction grammar

The human interaction surface resolves to four canonical actions, aligned with the product's shipped Final Framing language:

| OODA        | Human action              | System meaning                     |
| ----------- | ------------------------- | ---------------------------------- |
| **Observe** | **Store in Spine**        | Capture truth / context / evidence |
| **Orient**  | **Ask Your Twin**         | Understand the current context     |
| **Decide**  | **Assign Your Twin**      | Delegate work / intent             |
| **Act**     | **Approve Twin's Action** | Authorize consequential execution  |

The full user flow is: `Resume → Orient → Decide → Govern → Execute → Reconcile → Transition → Continue.`

**Invariant:** Twin prepares ACT; it does not own ACT. The Twin is a contextual Workbench capability — it assembles context, researches, synthesizes, prepares, proposes, monitors and maintains continuity. It never writes truth, never mutates a provider directly, and never holds independent execution authority. Humans retain intent, priorities, judgment, consequential decisions, approvals and accountability.

---

## 13. Work → the unit of coordination

The basic unit is not a message, prompt, tool call, API request or task. It is **Work**; a Task is a component of Work. Work carries: objective, business context references, owner, executor, state and lifecycle, subtasks and dependencies, evidence, commitments, proposals, policy/authority envelope, available capabilities, expected and actual outcome, handoff history, and trace/continuity identifiers.

Work may be allocated across Human, Twin, specialist agent, external agent, workflow, connected system, or human + AI together — evaluated on capability, authority, responsibility, risk, complexity, context, urgency, cost, availability and policy. The system is a **work allocator**, not merely an agent executor.

---

## 14. Capability Fabric → from intent to executable capability

The Twin should not independently discover and route through three mechanisms. One capability system answers:

```text
   TWIN → CAPABILITY CATALOG → CAPABILITY FABRIC
                          ┌──────┼──────┐
                        LOCAL  MCP POOL  SPINE/NATIVE
```

A capability entry names its execution path, authority requirement, risk, approval requirement and verification method — e.g. `renewal.proposal.create` → path `mcp`, authority `sales_manager`, risk `medium`, approval `required`, verification `CRM + outcome event`. This decouples business intent from provider-specific mechanics: connectors can change without breaking the work model.

- **Local** — files, apps, scripts, desktop context, local MCP, local runtime. An execution path valued for proximity (private, fast, sandboxed); never a separate organizational truth system.
- **MCP Pool** — see §15.
- **Spine/Native** — platform-native capabilities over governed context.

> **Verification status (evidence-based, 2026-09-03 — see `CAPABILITY_ROUTING_EVIDENCE.md`):**
> the **single governed chain** `Intent → Catalog → Fabric → Governance → Approval → Hermes → Connector` is **code-verified** (deterministic resolver, immutable planHash, signed single-use approval tokens, real service-binding RPC, 45/45 package tests) but **terminates in a stub** — the loader's provider-operations endpoint returns a synthetic receipt without contacting a provider.
> The **three-path routing (Local | MCP Pool | Spine/native) remains target-only**: no Local or MCP Pool route exists in the canonical fabric (MCP Pool is a parallel, unconnected subsystem), and Spine is deliberately **not** an execution route — it is reached via governed promotion after reconciliation. The model must not be promoted from target to verified until the terminal provider leg is real and the Local/MCP routes exist.

---

## 15. MCP boundaries — two directions, three terms

```text
EXTERNAL AI (ChatGPT, Claude, IDE, external agents)
        ▼
  IW SPINE NETWORK MCP          ← external access boundary INTO SpineWorkspace
        ▼                     (MCP Connector owns client-facing access;
   SPINEWORKSPACE                 exposes governed context, projection,
        ▼                       knowledge, memory, proposals, capability
   MCP POOL                     discovery, governed execution)
        ▼
  APPROVED MCP CAPABILITIES     ← internal outward capability space
        ▼
  EXTERNAL / INTERNAL PROVIDERS
```

Terminology, frozen:

- **MCP** — a protocol. Not the work model, not the product.
- **IW Spine Network MCP** — the hosted remote boundary through which external AI enters SpineWorkspace.
- **MCP Pool** — a managed capability space/registry and routing mechanism for **approved** MCP capabilities, used by SpineWorkspace to reach outward. It is **not** the Spine, not the business-context store, and must not become the default Workbench data plane.

And the two paths that must remain distinct:

```text
WORKBENCH READ:  Workbench → Projection API → Business Context → Spine
AGENT EXECUTION:  Capability Fabric → MCP Pool → MCP Server → Provider
```

MCP Pool routing is subject to the same verification rule as §14: traced from code and runtime, never inferred from diagrams.

---

## 16. Governance → the constitutional layer

Before any consequential execution, Governance evaluates who, what, which tenant, which data, which capability, which policy, which risk, which authority — and whether approval is required. It does not discover capabilities and does not execute them; it authorizes.

The constitutional boundary has **four** outcomes (Founder Canon §19):

```text
ALLOW
DENY
REQUIRE APPROVAL
DELEGATE / ALLOW WITH BOUNDED AUTHORITY
```

The runtime proposal/ledger contract carries the three-way
`GovernanceDecisionOutcome` vocabulary (`allowed | approval_required |
blocked`); bounded delegation is resolved at the Governance boundary into one
of those three for a specific capability invocation. `allowed` is not a
bypass — it is an explicit governed policy decision for a narrowly bounded
operation. Consequential external mutations default to `approval_required`.

When approval is required: Twin prepares → capability resolved → governance flags approval → Workbench presents **Approve Twin's Action** → approval recorded → Hermes may execute. That creates the auditable authority boundary: **human accountability is enforceable, not merely represented in UI.**

---

## 17. Hermes → execution coordination

Hermes receives authorized plans and coordinates dispatch, dependency ordering, waiting, retries, approval pauses, timeouts, verification, failure handling and durable state persistence.

Hermes is **execution coordination** — not organizational truth, not AI reasoning. The Twin reasons; Hermes executes what governance authorized. Never conflate the two.

```text
Hermes → Execution Provider (API · MCP · Agent · Browser · Workflow · Local runtime · Human task) → External System
```

The provider is replaceable. The capability contract is durable. The business context remains independent of the provider.

---

## 18. Outcome Event → mandatory closure

The execution path does not say "done." It produces an observable outcome event — success, failure, partial, pending, or unknown — which **must not disappear** from the architecture:

```text
EXECUTION → OUTCOME EVENT → RE-INGESTION → VERIFICATION → RECONCILIATION
```

**Invariant:** _HTTP 200 ≠ business outcome verified._ Execution is not complete because the API returned success; external business state must be verified and reconciled. Reconciliation is part of correctness, not an observability add-on.

Reconciliation's governed write-back changes organizational context, triggering projection invalidation, cache refresh, memory promotion, notifications, new work, new Twin context and new lifecycle state — the Continuity/Rehydration bridge of §6.

---

## 19. Action Ledger → operational truth about the action

The Action Ledger sits across the whole execution lifecycle (Proposal → Governance → Approval → Execution → Outcome → Verification → Reconciliation → Ledger state) and is implemented in Stage 2 with two semantic rules that are now proven in code:

**Safest-first precedence** — the ledger derives the most consequential state, not the latest event:

```text
Prior approval + Policy block  →  POLICY BLOCKED   (not APPROVED)
Execution success + Reconciliation pending  →  NOT COMPLETED
```

**Degraded ≠ empty** — `source: unavailable` is fundamentally different from `actions: []`, so an operator can distinguish "no governed actions ever ran" from "the governed-action source is down." The ledger never manufactures an empty state.

---

## 20. The closed operating loop

```text
       BUSINESS CONTEXT
              ▼
             WORK
        ┌─────┴─────┐
      HUMAN        TWIN
        └─────┬─────┘
           INTENT
              ▼
     CAPABILITY FABRIC
              ▼
         GOVERNANCE
              ▼
           HERMES
              ▼
         EXECUTION
              ▼
       OUTCOME EVENT
              ▼
    RE-INGESTION · VERIFICATION
              ▼
       RECONCILIATION
              ▼
      GOVERNED SPINE UPDATE
              ▼
   PROJECTION REFRESH · REHYDRATION
              ▼
       BUSINESS CONTEXT  (updated)
              ▼
           NEXT WORK
```

The system is not a pipeline. It is a **closed continuity loop** — the organization does not have to reconstruct itself every time a human or AI needs to do work.

---

## 21. Nine-Plane Analytical View — **ADOPTED ANALYTICAL VOCABULARY (ADR-2026-09-03-02)**

> **Status: analytical lens, not canon — ruled 2026-09-03 (Option A).** Useful for explanation, review, and onboarding. Lenses never become authority: planes never back a normative claim, conflicts resolve to the Founder Canon chain, and no runtime abstraction is introduced because a plane names it.

```text
ORGANIZATIONAL PLANE   Business Context → Lifecycle → Work → Decisions → Outcomes
EXPERIENCE PLANE       Projection Engine → Human Workbench → Twin Workbench
COGNITIVE PLANE        Twin → Context Assembly → Model Resolver → AI Continuity
WORK PLANE             Work → Tasks → Activities → Human/AI/Agent allocation
CAPABILITY PLANE       Discovery → Capability Catalog → Fabric → Local | MCP Pool | Spine
AUTHORITY PLANE        One Auth → Identity → Scope → Policy → Governance → Approval
EXECUTION PLANE        Hermes → MCP/API/Agent/Workflow/Browser/Local → Provider
CLOSURE PLANE          Outcome → Re-ingestion → Verification → Reconciliation → Writer
CONTINUITY PLANE       Adaptive Spine → Business Memory → Projection → Next Work
```

Across all planes: infrastructure (compute, runtime, storage, events, queues, secrets, network, cache, object storage), observability (logging, tracing, metrics), reliability mechanics (idempotency, deduplication, retry, DLQ), and tenant isolation, security and deployment. Environment progression is strict: `Development → Customer Zero → Customer Production`, with tenant/data/credential/runtime isolation enforced at each boundary.

---

## 22. Three-Fabric Analytical Compression — **ADOPTED ANALYTICAL VOCABULARY (ADR-2026-09-03-02)**

> **Status: analytical lens, not canon — ruled 2026-09-03 (Option A).** Same guardrail as §21: lenses for explanation only; the Founder Canon chain wins all conflicts.

```text
       SPINE FABRIC         CAPABILITY FABRIC        TWIN
   Context + Continuity    Action + Execution       Cognitive Load
```

Spine Fabric carries organizational context, integration, continuity and state. Capability Fabric carries the abstraction from business intent to executable capability. The Twin carries the human's cognitive load. Everything else — One Auth, Integration Manager, Discovery, Activation, MCP, Hermes, infrastructure — gives these three reach, authority and durability.

---

## 23. Fundamental invariants

1. **Business Context is the semantic foundation** — anything unrelated to business context, work or outcome has a questionable place.
2. **One organizational reality** — many projections ≠ many truths.
3. **Base Spine is mandatory** — base + additive expansion; never connector-defines-organization.
4. **Participant continuity is separate** — Business, Personal Contextual, and AI Continuity memory remain distinct.
5. **Discovery ≠ authorization.**
6. **Capability ≠ permission.**
7. **Twin ≠ authority.**
8. **Execution ≠ completion.**
9. **Outcome must return to Spine** — write-back is structural, not optional.
10. **Execution paths are replaceable** — Local, MCP, API, agent, workflow, browser can change; continuity cannot.
11. **Spine is persistent** — organizational continuity survives human departure, AI replacement, model replacement, connector replacement, provider replacement.
12. **No silent state** — no outcome without trace; no completion without verification; no canonical change without governed write; no memory promotion without authority.

---

## 24. Customer Zero as the architectural proof

Customer Zero is the first real operating environment of SpineWorkspace — not a demo tenant. The proof traverses the entire machine: One Auth → Ecosystem → Discovery → Activation → Ingestion → Base/Adaptive Spine → Projection → Workbench → Twin → Work → Capability → Governance → Human approval → Hermes → Execution → Outcome Event → Verification → Reconciliation → Spine → Memory → Updated projection → Next work. The release gate (`customer-zero-gate.sh`, 86 tests across 6 suites) plus typecheck and build are the required gate; P2.4's live proof (`customer-zero-live-proof.sh`, exit 0/1/2, human gate by design, automated cross-tenant isolation check) is the live validation of one complete vertical slice — not the architecture itself.

Forward sequence after P2.4: memory promotion of staged org memory → three-memory separation in practice → transcript continuity (codex/kimi/zcode/opencode sessions) → Neon/pgvector contextual-memory layer → batch-scale retrieval → more lifecycle coverage → more connectors and capabilities → compounding organizational continuity.

---

## 25. The frozen formulation

> **SpineWorkspace is the organizational continuity platform for the human–AI enterprise. It connects an organization's ecosystem into a mandatory, adaptive Business Context Spine; projects that shared reality into human and AI work environments; gives the Twin the context and capabilities to carry cognitive work; governs and coordinates consequential execution; and structurally returns verified outcomes into organizational memory so every subsequent piece of work begins with better context.**

> **Deepest invariant: humans and AI should not have to reconstruct the organization every time they need to do work.**

---

## Open items

- [x] **Canon decision (Q1):** ADOPTED as analytical vocabulary — ADR-2026-09-03-02, Option A, ruled 2026-09-03. Lenses never authority.
- [x] **Implementation evidence (Q2):** governed core verified through Hermes → Connector; route-binding invariant frozen; MCP Pool route implemented and tested; Local scope approved (client-proximity). See `CAPABILITY_ROUTING_EVIDENCE.md`. Remaining: connector terminal leg, folded into P2.4.
- [ ] **Runtime evidence (Q3):** P2.4 live slice — real provider terminal effect, provider-reality observation, verification/reconciliation. Session plan: `docs/operations/P2.4_LIVE_PROOF_SESSION_PLAN.md`.
- [ ] **Verify repo framing quotes** against the live `spineworkspace-live` README and `docs/architecture/total-end-state-contract.json` before quoting them as canonical text.

## Source basis

Derived from: `SpineWorkspace_Founder_Canon_2026-08-31.md` (authority); `CANON.md` authority order; `architecture/ROLE_WORKBENCH_PROJECTION_MEMORY_WRITEUP.md`; Stage 2 hardening commits on `spineworkspace-live` (`ab419e81`, `2ed60598`, `9aea9d47`, `7d0487df`); Final Framing rollout (`3a2b0daf`); and the prior end-to-end writeups (v1, v2, pre-freeze draft) which this frozen version supersedes.
