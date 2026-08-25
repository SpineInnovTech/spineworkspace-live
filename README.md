# IntegrateWise

> **IntegrateWise builds SpineWorkspace — a shared operational work environment where humans and AI work together toward business objectives using contextual business memory, governed execution and connected systems.**

**Company:** IntegrateWise  
**Company/platform domain:** `integratewise.ai`  
**Product:** SpineWorkspace  
**Product domain:** `spineworkspace.com`  
**Current framing:** 2026-08-25

## What we are building

Business work is fragmented across CRM, ERP, billing, support, email, chat, documents, analytics, project systems and industry software. The deeper problem is that the business context required to complete work is scattered across those systems, while humans and AI need to share the same work without sharing the same authority.

SpineWorkspace connects the systems a business already uses, synthesizes their relevant context into the **Spine Fabric**, projects that context according to each user's role/domain/responsibility/authority, and gives the user and their Twin a governed environment in which work can be divided between humans, AI, agents and systems.

The end-state loop is:

```text
Business Goals / Needs
        ↓
Fragmented Business Work
        ↓
Connected Tools
        ↓
Preprocessor / Ingestion
        ↓
Spine Fabric
        ↓
Projection
        ↓
Human Workbench + Twin Workbench
        ↓
Shared Work / Allocation
        ↓
Governance
        ↓
Bridge: MCP + ACP + ADK + Orchestrator
        ↓
Source Tools
        ↓
Re-ingestion
        ↓
Verification / Reconciliation
        ↓
Organizational Memory / Knowledge
        ↓
Next Work
```

## Company and product

### IntegrateWise

IntegrateWise is the **company and platform builder**. It provides the identity, connectivity, contextual business memory, AI/agent runtime, execution, communication, governance and infrastructure substrate required to run operational work.

### SpineWorkspace

SpineWorkspace is the **customer product and work environment** built by IntegrateWise.

Its core question is:

> **Given the business objective, context, capabilities, authority, responsibility, risk and need, how should the work be divided between humans and AI, and how do we keep that work continuous until the outcome is verified?**

SpineWorkspace is therefore not primarily an AI chat product, integration catalog, SaaS replacement or autonomous-agent platform. It is a **human–AI work coordination environment grounded in contextual business memory**.

## Spine Fabric

The **Spine Fabric** is the contextual business-memory and operational-continuity substrate of SpineWorkspace. It connects and preserves business context, entities, relationships, work/state, decisions, events, evidence, provenance, lineage, validated outcomes and organizational memory.

### Canonical Spine vs operational sandbox

```text
                    SPINE FABRIC
                         │
             ┌───────────┴───────────┐
             │                       │
      CANONICAL SPINE         OPERATIONAL SANDBOX
      governed truth          bounded working context
             │                       │
      organizational          Human / AI work
      memory + continuity     with governed context
```

AI does not receive unrestricted direct access to canonical organizational truth. AI operates on governed operational/sandbox context derived from Spine.

## Business Context Ingestion & Synthesis

```text
Source Tools
   ↓
Connector / Ingestion
   ↓
Preprocessor
   ↓
Normalization / Identity Resolution
   ↓
Triage
   ↓
Context Assembly
   ↓
Spine Fabric
```

> **Triage classifies. Governance decides. Pipeline promotes. Spine owns organizational memory. Twin consumes governed context.**

Triage cannot independently promote information into canonical memory.

## Projection

SpineWorkspace maintains one organizational reality and projects it for each user:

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
USER-SPECIFIC WORK CONTEXT
```

The same business context can therefore appear differently to Sales, Finance, Operations, Engineering, HR, executives and other roles without duplicating canonical truth.

## Human Workbench

The **Human Workbench** is the human operational surface of SpineWorkspace. It is where the user sees and progresses work relevant to their responsibilities.

Canonical experience areas include:

- **Today / Personal Work** — what needs attention now.
- **Communications** — relevant team and business communication.
- **Organization Memory / Knowledge** — documents, decisions, calls and retained context.
- **Work** — business-domain work, entities, operational views and KPI context.

The Workbench is adaptive through projections, not through separate products or truth stores.

## Twin Workbench and Twin

Every user has one **Twin** for their work.

The Twin is the user's AI work partner and work-coordination intelligence. It operates on governed operational context and can understand work, assemble context, reason/propose, plan, delegate bounded work, invoke governed capabilities, monitor execution, verify results and report outcomes.

The Twin is not a second organizational authority and does not own canonical truth.

### Coworker

**Coworker** is the contextual companion between active Human Workbench interaction and the Twin. It gathers context from active user interaction, retrieves relevant information and supports communication/continuity. It is not a second orchestration authority.

## Work and allocation

**Work** is the primary coordination unit. A **Task** is a component of Work.

Work can be divided among:

- Human;
- Twin;
- domain/specialist agent;
- external agent;
- connected system/workflow;
- Human + AI together.

Allocation considers capability, authority, responsibility, risk, complexity, context, urgency, cost, availability and policy.

## Communication over the Bridge

The **Bridge** is the governed communication and execution boundary around Spine:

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

- **MCP** — AI ↔ tool/resource interaction.
- **ACP** — governed agent ↔ agent/Twin contextual handoff.
- **ADK** — agent development/runtime mechanism.
- **Orchestrator** — durable coordination, dependencies, retries, approvals and bounded agent execution.

These are mechanisms beneath the work model, not competing product abstractions.

## Continuity and reconciliation

Execution is not complete merely because an API returned success:

```text
Need → Goal → Work Graph → Context → Projection
→ Human / Twin → Allocation → Governance → Execution
→ Source State → Re-ingestion → Verification
→ Reconciliation → Memory / Knowledge → Next Work
```

Loop state must remain observable. The external business state must be verified and reconciled before the work is considered complete.

## How work becomes organizational knowledge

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
  → Memory Promotion
  → Organizational Knowledge
```

Memory is not simply imported data. It is validated, contextualized and governed knowledge that improves future context assembly and future Work.

## Platform substrate

IntegrateWise provides the substrate required to run each unit of operational work:

| Capability | Responsibility |
|---|---|
| **Identity** | Tenant, user and authority boundary. |
| **Connectivity / Discovery** | Connected systems, connector projections, schemas, capabilities and health. |
| **Business Context** | Synthesis of fragmented operational data into connected context. |
| **Spine** | Governed business context, state, work, evidence, memory and continuity. |
| **Projection** | Role/domain/responsibility/authority-specific working views. |
| **AI / Twin** | Reasoning and work coordination over governed operational context. |
| **Capabilities** | What may be done and how it can be invoked. |
| **Governance** | Authority, policy, risk, approval, evidence and accountability. |
| **Bridge** | Communication between humans, Twin, agents and systems. |
| **Execution** | Authorized work through tools, workflows, services and agents. |
| **Reconciliation** | Verification of resulting external/business state. |

## Repository map

```text
integratewise-live/
├── apps/             # Product, platform, connector, auth and operational surfaces
├── packages/         # Contracts, schemas, projection, ADK/kernel, auth, RBAC and shared libraries
├── services/         # Gateway, pipeline, Spine, intelligence, MCP, orchestration and operational services
├── contracts/        # Cross-runtime frozen/versioned contracts
├── docs/             # Internal planning and repository documentation
├── apps/web/public/  # Public architecture/product documentation and diagrams
├── scripts/          # Validation and repository tooling
└── infrastructure/  # Deployment/runtime infrastructure
```

Do not infer architecture from folder names alone. Read the applicable architecture contracts and Product Framing Lock.

## Documentation authority

1. [`PRODUCT_FRAMING_LOCK.md`](apps/web/public/docs/architecture/PRODUCT_FRAMING_LOCK.md) — company/product identity, product thesis and system framing.
2. [`ROADMAP.md`](ROADMAP.md) — maintained implementation roadmap and exit criteria.
3. [`ARCHITECTURE_LOCK.md`](apps/web/public/docs/architecture/ARCHITECTURE_LOCK.md) — frozen technical architecture contract.
4. [`CANONICAL_ARCHITECTURE.md`](apps/web/public/docs/architecture/CANONICAL_ARCHITECTURE.md) — canonical architecture reference.
5. [`CANONICAL_SPINE_CONVERGED.md`](apps/web/public/docs/architecture/CANONICAL_SPINE_CONVERGED.md) — Spine reference.
6. [`ADAPTIVE_WORKBENCH_CONSTITUTION.md`](apps/web/public/docs/architecture/ADAPTIVE_WORKBENCH_CONSTITUTION.md) — Workbench constraints.
7. [`CAPABILITY_FABRIC.md`](apps/web/public/docs/architecture/CAPABILITY_FABRIC.md) — capability runtime.

Product framing does not silently amend frozen implementation contracts. Contract changes must be explicit and versioned.

## Development

Prerequisites: Node.js 20+, pnpm 9+ and the environment/secrets required by the selected application or service.

```bash
git clone https://github.com/integratewise/integratewise-live.git
cd integratewise-live
pnpm install
cp .env.example .env.local
pnpm dev
```

Common checks:

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

## Hard invariants

1. **IntegrateWise is the company; SpineWorkspace is the product.**
2. **`integratewise.ai` is the company/platform domain; `spineworkspace.com` is the product domain.**
3. **Business Context is the primary product context.**
4. **Spine Fabric owns governed operational continuity and organizational memory.**
5. **Canonical Spine and AI operational/sandbox context are distinct authority boundaries.**
6. **AI does not receive unrestricted canonical-Spine authority.**
7. **One organizational reality may be projected many ways; projections do not create duplicate truth.**
8. **Human Workbench and Twin Workbench are distinct working surfaces.**
9. **Each user has one Twin; Coworker is contextual support, not a second authority.**
10. **Work is the primary coordination unit; Task is a component of Work.**
11. **Every consequential capability invocation passes Governance.**
12. **Execution must produce evidence and close through reconciliation/re-ingestion.**
13. **Triage cannot directly promote canonical organizational memory.**
14. **MCP, ACP, ADK and the Orchestrator are mechanisms under the Bridge.**
15. **Connected source systems remain part of the business operating environment.**
16. **Agents/models are bounded participants, not identity, credential or truth authorities.**
17. **New concepts must compose from existing contracts or explicitly version the architecture.**

## Current delivery priority

```text
Business Context ingestion
→ Spine Fabric / schema authority
→ Projection engine
→ Human Workbench
→ Twin Workbench + Coworker
→ Bridge communication
→ Governed execution
→ Source reconciliation / re-ingestion
→ Organizational knowledge
→ Host-aware ecosystem / marketplaces
→ Infrastructure economics / go-live
```

See [`ROADMAP.md`](ROADMAP.md) for the maintained phase-by-phase plan.
