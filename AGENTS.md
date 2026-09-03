# AGENTS.md

> **Pointer doc.** This file orients agents and contributors. It is not a substitute for frozen technical contracts.
>
> Product framing: [`docs/canonical/00-SPINEWORKSPACE-INTEGRATEWISE-CANON.md`](docs/canonical/00-SPINEWORKSPACE-INTEGRATEWISE-CANON.md) (Founder Canon — current authority)  
> Maintained roadmap: [`ROADMAP.md`](ROADMAP.md)  
> Frozen technical contract: [`apps/web/public/docs/architecture/ARCHITECTURE_LOCK.md`](apps/web/public/docs/architecture/ARCHITECTURE_LOCK.md)

**Current framing:** 2026-08-31  
**Company:** IntegrateWise  
**Product:** SpineWorkspace

---

## 1. Identity and product boundary

These names are non-negotiable:

| Term | Meaning |
|---|---|
| **IntegrateWise** | Company and platform builder. |
| **`integratewise.ai`** | Company/platform domain. |
| **SpineWorkspace** | Customer product and work environment. |
| **`spineworkspace.com`** | Product domain. |

Never call IntegrateWise the product. Never call SpineWorkspace the company.

The product thesis is:

> **SpineWorkspace is the shared operational work environment where humans and AI work together toward business objectives using contextual business memory, governed work allocation and connected execution across the software a business already uses.**

---

## 2. Read order for agents

Before changing architecture, product behavior, schemas, projections or execution paths:

1. [`docs/canonical/00-SPINEWORKSPACE-INTEGRATEWISE-CANON.md`](docs/canonical/00-SPINEWORKSPACE-INTEGRATEWISE-CANON.md) — Founder Canon (current authority for product identity, framing and work model).
2. [`docs/canonical/17-IMPLEMENTATION-ALIGNMENT-AND-GAP-REGISTER.md`](docs/canonical/17-IMPLEMENTATION-ALIGNMENT-AND-GAP-REGISTER.md) — open alignment gaps and their resolution status.
3. [`ROADMAP.md`](ROADMAP.md) — current delivery priority and exit criteria.
4. [`ARCHITECTURE_LOCK.md`](apps/web/public/docs/architecture/ARCHITECTURE_LOCK.md) — frozen technical contract.
5. Lineage only — legacy references below remain for historical evidence; treat any conflict with the Founder Canon as superseded:
   [`PRODUCT_FRAMING_LOCK.md`](apps/web/public/docs/architecture/PRODUCT_FRAMING_LOCK.md), [`CANONICAL_ARCHITECTURE.md`](apps/web/public/docs/architecture/CANONICAL_ARCHITECTURE.md), [`CANONICAL_SPINE_CONVERGED.md`](apps/web/public/docs/architecture/CANONICAL_SPINE_CONVERGED.md), [`ADAPTIVE_WORKBENCH_CONSTITUTION.md`](apps/web/public/docs/architecture/ADAPTIVE_WORKBENCH_CONSTITUTION.md), [`CAPABILITY_FABRIC.md`](apps/web/public/docs/architecture/CAPABILITY_FABRIC.md).

If a proposed change requires altering a frozen contract, stop treating it as an ordinary implementation change. Identify the contract, version the change and update the roadmap.

---

## 3. Business Context is the top-level model

Do not start implementation reasoning from UI screens, agents or individual tools.

Start from:

```text
Business Goals / Needs
        ↓
Business Work
        ↓
Fragmented Source Systems
        ↓
Business Context Ingestion & Synthesis
        ↓
Spine Fabric
        ↓
Projection
        ↓
Human + Twin Work
        ↓
Governed Execution
        ↓
Source State
        ↓
Re-ingestion / Reconciliation
        ↓
Organizational Memory
        ↓
Next Work
```

The business context is the continuity substrate on which the human and AI work model operates.

---

## 4. Spine Fabric authority

The **Spine Fabric** is the contextual business-memory and operational-continuity substrate.

It preserves business context, entities, relationships, Work, state, decisions, events, evidence, provenance, lineage, outcomes and organizational memory.

### Canonical Spine vs operational sandbox

```text
SPINE FABRIC
     │
     ├── Canonical Spine
     │     └── governed organizational truth
     │
     └── Operational Sandbox
           └── bounded working context for human/AI execution
```

**AI does not receive unrestricted canonical-Spine authority.** AI/runtime participants operate on governed operational/sandbox context derived from Spine.

Do not create an AI-owned truth store that competes with Spine.

---

## 5. Business Context ingestion and Triage

Canonical flow:

```text
Source Tools
→ Connector / Ingestion
→ Preprocessor
→ Normalization / Identity Resolution
→ Triage
→ Context Assembly
→ Spine Fabric
```

Mandatory doctrine:

> **Triage classifies. Governance decides. Pipeline promotes. Spine owns organizational memory. Twin consumes governed context.**

Triage must not directly promote arbitrary data into canonical organizational memory.

AI-generated output is not canonical truth merely because a model produced it.

---

## 6. Projection model

There is one organizational reality, not one database per user or domain.

```text
ONE ORGANIZATIONAL REALITY
        ↓
    SPINE SCHEMA
        ↓
 PROJECTION ENGINE
        ↓
Role + Domain + Responsibility
+ Authority + Policy + Relevance
        ↓
USER WORK CONTEXT
```

Projections may differ by role, domain, responsibility, authority and relevance without duplicating canonical truth.

Cross-team and cross-domain work must preserve shared underlying context.

---

## 7. Human Workbench

The **Human Workbench** is the human operational surface of SpineWorkspace.

Canonical experience areas:

- **Today / Personal Work**
- **Communications**
- **Organization Memory / Knowledge**
- **Work**, including domain, entity, operational and KPI views

The Workbench is adaptive through projection. Do not create separate products or separate truth stores for each domain.

The user should be able to work across connected systems from the contextual work environment without pretending that the source systems cease to exist.

---

## 8. Twin Workbench and Twin

Every user has one **Twin** for their work.

The Twin is the user's AI work partner and coordination intelligence. It consumes governed operational context and can:

- understand Work;
- assemble context;
- reason and propose;
- plan and coordinate;
- delegate bounded work;
- invoke governed capabilities;
- monitor execution;
- verify results;
- report outcomes.

The Twin is not the canonical truth authority.

### Coworker

**Coworker** is the contextual companion between active Human Workbench interaction and the Twin.

It gathers context from the user's active interaction, retrieves information and supports communication/continuity.

Coworker is not a second orchestration authority.

---

## 9. Work and allocation

**Work** is the primary coordination unit. **Task** is a component of Work.

Work can be allocated among:

- Human;
- Twin;
- domain/specialist agent;
- external agent;
- connected system/workflow;
- Human + AI.

Allocation considers capability, authority, responsibility, risk, complexity, context, urgency, cost, availability and policy.

Do not reduce the architecture to "what tasks can AI automate?" The product question is:

> **How should humans and AI share the work required to achieve the business objective?**

---

## 10. Bridge and communication

The **Bridge** is the governed communication and execution boundary around Spine.

```text
Human Workbench
      ↕
     Spine
      ↕
     Twin
      ↕
 Agents / Workflows
      ↕
MCP / ACP / ADK / Orchestrator
      ↕
Connected Tools / Services
```

- **MCP:** AI ↔ tool/resource interaction.
- **ACP:** governed agent ↔ agent/Twin contextual handoff.
- **ADK:** agent development/runtime mechanism.
- **Orchestrator:** durable coordination, retries, dependencies, approvals and bounded agent execution.

These mechanisms enable the work model. They are not alternative product identities.

Context crossing the Bridge must remain bounded by Work, authority, constraints and evidence requirements.

---

## 11. Execution and source continuity

Canonical loop:

```text
Need
→ Goal
→ Work Graph
→ Context
→ Projection
→ Human / Twin
→ Allocation
→ Governance
→ Execution
→ Source State
→ Re-ingestion
→ Verification
→ Reconciliation
→ Memory / Knowledge
→ Next Work
```

Execution success is not equivalent to business completion.

A consequential operation is complete only when the resulting business/external state is verified and reconciled according to the applicable contract.

Always preserve:

- Work identity;
- authority scope;
- constraints;
- evidence requirements;
- execution receipt;
- outcome state;
- reconciliation state;
- lineage back to source and context.

---

## 12. Governance

Governance determines what may be done, by whom, under which authority, policy, risk, evidence and accountability requirements.

Governance is not synonymous with approval. Approval is one mechanism within Governance.

No consequential capability invocation may bypass Governance.

AI confidence never grants authority.

---

## 13. Capability vs implementation

A **Capability** describes what can be done.

Its implementation may use:

- API;
- workflow;
- MCP;
- agent;
- service;
- ADK runtime;
- other governed execution mechanism.

Keep this separation:

```text
WHAT CAN BE DONE?
      ↓
CAPABILITY
      ↓
HOW IS IT DONE?
      ↓
IMPLEMENTATION
```

Do not make a provider-specific API the canonical business abstraction.

---

## 14. Memory and knowledge

Keep these terms distinct:

- **Context** — what is relevant now.
- **Memory** — what has been retained from previous work.
- **Continuity** — what keeps work coherent across time and systems.
- **Knowledge** — governed organizational understanding derived from validated context, decisions, evidence and outcomes.

The lifecycle is:

```text
Source Data
→ Context
→ Work
→ Decision
→ Action
→ Outcome
→ Re-ingestion
→ Verification
→ Reconciliation
→ Governance
→ Memory / Knowledge Promotion
```

Observation or learning must never silently become authority.

---

## 15. End-state runtime model

```text
Tools
  ↓
Preprocessor / Ingestion
  ↓
Spine Fabric
  ↓
Projections
  ↓
Human Workbench + Twin Workbench
  ↓
Shared Work / Allocation
  ↓
Bridge
  ↓
Governance + Capability + Orchestration
  ↓
Execution
  ↓
Source Tools
  ↓
Re-ingestion / Reconciliation
  ↓
Spine / Organizational Memory
  ↓
Next Work
```

This is the primary system model. Individual frameworks, agents, services and UI components are subordinate to it.

---

## 16. Repository and implementation rules

- TypeScript/Node remains the default product-path implementation unless a frozen contract says otherwise.
- Do not introduce a new top-level architectural concept when an existing contract can express the requirement.
- Do not duplicate canonical truth into user, agent or domain-specific stores without an explicit contract.
- Do not allow client/public surfaces to own provider credentials or canonical workflow truth.
- Use connector-aware routing and actual capability registries; do not hard-code assumed providers.
- Preserve idempotency, provenance, evidence and auditability across ingestion and execution.
- Keep public product language aligned with SpineWorkspace and company/platform language aligned with IntegrateWise.
- Update [`ROADMAP.md`](ROADMAP.md) when work changes a phase, dependency, exit criterion or production-readiness blocker.

---

## 17. Stale concepts

Do not propagate terminology that conflicts with the current framing, including:

- using **IntegrateWise** as the product name;
- treating **SpineWorkspace** as the company;
- treating AI memory as canonical organizational truth;
- treating Coworker as a second authority;
- treating MCP/ADK/agent frameworks as the product abstraction;
- giving agents unrestricted canonical-Spine access;
- creating separate truth stores for each user/domain/agent;
- treating successful API execution as equivalent to reconciled business completion.

Historical architecture labels may remain in legacy evidence. Do not introduce them into new product-facing terminology unless required by a frozen technical contract.

---

## 18. Before claiming completion

Run the applicable verification and report evidence.

At minimum, check:

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

For architecture/documentation work also verify:

1. company/product naming is correct;
2. Business Context is represented as the top-level model;
3. Canonical Spine vs operational sandbox is explicit;
4. Human Workbench and Twin Workbench are distinct;
5. Bridge communication is represented;
6. source → execution → re-ingestion → reconciliation is represented;
7. memory/knowledge promotion is governed;
8. roadmap status reflects the actual state.

Do not claim a phase is complete merely because files were created. Use the roadmap exit criteria and runtime/test evidence.

<!-- PERPLEXITY-MCP-START -->
# Perplexity MCP Server

## Available Tools

- **perplexity_search** — Fast web search with source citations. Use for quick factual lookups. Works with or without authentication.
- **perplexity_reason** — Step-by-step reasoning with web context. Requires Pro account.
- **perplexity_research** — Deep multi-section research reports (30-120s). Requires Pro account.
- **perplexity_ask** — Flexible queries with explicit model/mode/follow-up control.
- **perplexity_compute** — ASI/Computer mode for complex multi-step tasks. Requires Max account.
- **perplexity_models** — List available models, account tier, and rate limits.
- **perplexity_retrieve** — Poll results from pending research/compute tasks.
- **perplexity_export** — Export a saved history entry as PDF, markdown, or DOCX. Uses Perplexity's native export when available.
- **perplexity_sync_cloud** — Sync Perplexity cloud history into the local history store.
- **perplexity_hydrate_cloud_entry** — Hydrate a single cloud-backed history entry by id.
- **perplexity_list_researches** — List saved research history with status.
- **perplexity_get_research** — Fetch full content of a saved research.
- **perplexity_login** — Open browser for Perplexity authentication.
- **perplexity_doctor** — Run diagnostic checks against your Perplexity MCP install. Returns a Markdown report; pass probe:true for a live search probe.

## Usage Guidelines

1. **Start with perplexity_search** for quick questions. Only escalate to research or reason when depth is needed.
2. **Check rate limits** with perplexity_models before batch operations.
3. **Always cite sources** from search results in your responses.
4. **For multi-turn conversations**, pass the follow_up_context JSON from perplexity_ask responses back in subsequent calls.
5. **Long-running research**: perplexity_compute may time out. Use perplexity_retrieve with the returned research_id to poll for results.
6. **Language parameter**: Defaults to en-US. Set explicitly for non-English queries.

## Model Selection

| Tool | Default Model | Best For |
|------|--------------|----------|
| perplexity_search | pplx_pro | General web search |
| perplexity_reason | claude46sonnetthinking | Step-by-step analysis |
| perplexity_research | pplx_alpha | Deep research reports |
| perplexity_compute | pplx_asi | Complex multi-step tasks |
<!-- PERPLEXITY-MCP-END -->
