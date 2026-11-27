# 02 — Architecture

**Scope:** SpineWorkspace system architecture. Each section gives the target (canon) and the as-built state at `dev` @ `b92b27b26`, 2026-10-21. Deviations are listed in [01](01-FUNDAMENTAL-ISSUES-AUDIT.md).

**Sources:**
- Locked canon v2 (`.kiro/steering/spineworkspace-locked-canon.md`)
- Doc 38
- The triage, org-memory and Bridge canon
- The code

## 1. Product and first workflow

SpineWorkspace is a shared workbench where a person and their AI twin work from one governed business context, across the tools the team already uses.

The first workflow is **Account Success + Technical Account Success**. CSMs and TAMs share accounts:

- **CSMs** own health, renewal, success plans and QBRs.
- **TAMs** own escalations, engineering issues, platform health and technical debt.

The twin prepares follow-ups for both roles. A person approves every consequential action, and the result is verified in the source tool.

## 2. Architectural laws

1. **Spine owns truth.** Models, agents, MCP servers, the runtime adapter and the Workbench are execution sources or projections.
2. **The Workbench is the home; hosts are peripheral.** ChatGPT, Claude, Cursor, Devin and the systems of record attach through the Spine Network MCP and the Continuity Bridge.
3. **Discovery is not eligibility.** Finding a tool grants nothing. Only a governed ConnectionBinding with health, consent and grants is eligible.
4. **AI proposes, a human approves.** Approval binds to an exact plan version and must come from a human, through a channel the AI cannot operate.
5. **No credential traversal.** Hosts, envelopes and bundles carry references only. Credentials resolve at execution time, inside the trust boundary.
6. **Closed loop.** An execution result re-enters through ingestion and reconciliation. A provider acknowledgement is not a verified outcome.

## 3. System context

```
            ┌──────────────────────── People ────────────────────────┐
            │  CSM · TAM · CS leader            (browser, Slack)     │
            └───────────────┬────────────────────────────────────────┘
                            │ One Access (Descope)
┌──────────────┐   MCP +    ▼                                          ┌────────────────────────┐
│  AI hosts    │──OAuth──▶ SPINEWORKSPACE ◀──webhooks / APIs──────────▶│ Systems of record      │
│ ChatGPT,     │  (29     │  Workbench · Spine · Twin · Govern ·       │ CRM, support desk,     │
│ Claude,      │  tools)  │  Hermes · Pipeline                         │ GitHub/Jira, Slack,    │
│ Cursor…      │          └───────────────┬──────────────────────────  │ Stripe                 │
└──────────────┘                          │ replaceable adapter        └────────────────────────┘
                                          ▼
                                   Model providers (OmniRoute adapter)
```

## 4. Containers by plane

| Plane | Container | Repo path | Owns | Must not own |
|---|---|---|---|---|
| Experience | Workbench UI + BFF | `apps/web` (Next.js 16) | Projection, the Four Buttons, the approval UI | Execution, provider credentials, canonical writes *(as built it does all three — FI-02)* |
| Experience | Workbench edge | `services/workbench` | Static shell, `/api/*` proxy to the gateway (ADR-2026-10-03-01) | Business logic |
| Identity | One Access, Gateway | `apps/auth`, `apps/one-access`, `services/one-access`, `services/gateway` | Identity, tenant, role, scope; service-binding assertions | Provider authority |
| Host connectivity | Spine Network MCP + Continuity Bridge | `services/mcp-connector` | The 29 public tools, MCP OAuth (dynamic client registration), task envelopes | Credentials, durable truth |
| Host connectivity | MCP Pool; integration/provider management | `services/mcp-pool`, `services/integration-management-mcp`, `services/provider-management-mcp` | MCP metadata, health, routing; host inventory | Storage (conformant: no D1/KV/R2) |
| Context | Context assembly, continuity | `services/context`, `services/context-fetch`, `services/continuity` | `ActiveContextBundle`, continuity bundles | Writes to approved memory *(FI-04)* |
| Truth | Spine | `services/spine`, Neon `spine.*`, D1 `spineworkspace-canonical-spine` | Canonical entities, work, decisions, KPI–signal links, bindings | Execution, routing |
| Ingestion | Connector, sync, webhooks, loader, normalizer, pipeline | `services/connector`, `connector-sync`, `webhook-ingress`, `loader`, `normalizer`, `pipeline` | Acquisition, normalization, entity resolution, promotion, verification | Provider-shaped canonical fields (GATE-08) |
| Attention | Signals, projection | `services/signals`, `services/projection`, `packages/projection-engine` | KPI evaluation → signals; role projections | Truth |
| Cognition | Twin, agent runtime | `services/twin-orchestrator`, `services/twin-local`, `services/iw-agent-runtime` | Reasoning, `AgentProposal`, the core agents | Authorization, execution |
| Governed execution | Govern, Hermes, capability | `services/govern`, `services/hermes`, `packages/capability` | Policy, approvals, the immutable `ExecutionPlan`; coordinating execution; receipts | Semantic resolution, Spine mutation |
| Memory and knowledge | Knowledge, intelligence | `services/knowledge`, `services/intelligence` | Triage results, consolidation, retrieval | Publishing org memory *(FI-04, FI-05)* |
| AI runtime | Model adapter | `packages/omni-router`, `packages/model-gateway` | Model and provider routing (replaceable; locked canon v2) | Truth |
| Assurance | Conformance | `services/conformance` | Invariants INV-01..08, the 12 gates | — |

## 5. Runtime flows

### A — Reality ingestion

```
Source (CRM, support, GitHub, Slack, Stripe)
  → webhook-ingress / connector (ConnectionBinding) → loader → normalizer
  → pipeline: mapping, entity resolution, validation, promotion
  → Spine (Neon spine.*) → signals (KPI evaluation) → projection → Workbench / MCP
```

- **As built:** webhook routes exist for GitHub, HubSpot, Salesforce, Slack, Stripe and Nango. Certification phases D and L passed locally.
- **For the CSM/TAM workflow,** the minimum sources are CRM, the support desk and GitHub/Jira.

### B — Context and continuity

```
Person (Workbench) or AI host (MCP)
  → gateway (identity, tenant) → mcp-connector (tool + TaskEnvelope)
  → context / continuity: ActiveContextBundle (permission · purpose · freshness · relevance)
  → Twin reasons → answer with sources, or a proposal
```

- **TaskEnvelope:** `work_id`, `trace_id`, `tenant_id`, `account_id`, `entity_refs`, `route`, `ttl`. No credentials.
- Hosts get opaque references. The same `work_id` carries a thread from Claude to the Workbench to ChatGPT.

### C — Memory and triage

```
Event / note / AI output → triage (redact → classify → link → score)
  → candidate (staging) → human review (proposer ≠ reviewer) → pipeline promoter
  → org memory (approved) → index (Vectorize) → future context
```

**Law:** triage classifies, governance decides, the pipeline promotes, Spine owns organizational memory, and the twin consumes the result.

**As built:** two triage implementations and five writer services (FI-04, FI-05).

### D — Governed execution and reconciliation

```
Twin AgentProposal → Govern prepare: ExecutionPlan + planHash
  → human approval in the Workbench → single-use token (jti, work_id, tenant, principal, capability hash, exp)
  → Hermes /execute → runtime adapter with the tenant's ConnectionBinding → provider
  → Hermes-signed ActionReceipt (ACK ≠ verified) → pipeline /v1/spine/work/verify
  → chain_state = 'verified' → SIGNAL_QUEUE reconciliation_completed → KPI re-evaluation → projection refresh
```

**As built:**
- The journey reached verification on 21 Oct through the `apps/web` fallback executor, using a platform GitHub token (FI-02).
- Approval can also be called over MCP by the AI host (FI-03).
- Real-provider execution through Hermes is BLOCKED (certification phase N).

## 6. Memory architecture

| Canonical scope | Owner | Physical store (as built) | Lifecycle | May write |
|---|---|---|---|---|
| Personal | User (`tenant_id + user_id`) | D1 `personal_memory` | Private; never widens automatically | That user (Workbench) |
| Conversational | Session | D1 `conversational_memory`, `active_work_context` (8-hour TTL) | Evidence only | Session runtime |
| Agent | Twin or agent (`agent_id`, `work_id`) | D1 `agent_memory` | Evidence only; untrusted | That agent |
| Org: staging | Tenant | D1 `org_memory`, `governance_state = staging` | candidate → staging → approved / rejected / deferred | Target: pipeline promoter only |
| Org: published | Tenant, by access scope | D1 `org_memory`, `governance_state = approved`, + Vectorize | Superseded only by promotion | Pipeline promoter only |

- **As built:** all these tables sit in one D1 database (`spineworkspace-spine-cache`), which six services bind read/write. Isolation is enforced by queries, not credentials.
- **Code enum:** `MemoryScope = personal | org | ai` (3 values against 5 canonical scopes).
- Target lifecycle and repair: [03 §7](03-TECHNICAL-SPECIFICATION.md#7-memory-lifecycle-and-promotion), audit FI-04.

## 7. Host connectivity

| Kind | Mechanism | Identity | What is shared |
|---|---|---|---|
| AI hosts (ChatGPT, Claude, Cursor, Devin, Kiro) | Spine Network MCP over streamable HTTP/SSE; 29 tools | OAuth with dynamic client registration; host-first tenant resolution (EUJ-04); Descope host keys | Context bundles and opaque references |
| Systems of record | ConnectionBinding, in order of ownership: host-controlled → managed provider → native | Tenant- and workspace-scoped, revocable | Normalized entities, never raw provider sessions |
| Discovery | Discovery agent scans 8 surfaces → `platform.host_environment_inventory` | — | Inventory only. Eligibility comes from bindings *(as built: from `connected_connectors` — FI-07)* |
| Agent ↔ agent | ACP: work and context handoff through the Bridge | Agent identity | A context reference scoped to work and purpose |

MCP and ACP grant no authority; governance decides. A Slack reaction or an MCP call is never an approval by itself.

## 8. Role projection and twin pairing

```
One Access login → onboarding (department + role) → fixed sidebar
  (Home · My Work · Communications · Personal · Platform · Administration)
  → My Work = projection(Role × Department × Industry × Policy)
  → role triad = ⟨core agents + role specialists, skills/tools, workflow DAGs⟩
```

- **Contract:** `packages/contracts/src/platform/role-twin-pairing.ts`. `isAuthorizedRoleSpecialist` blocks cross-department specialists.
- **Provisioning:** `apps/web/lib/agents/role-domain-provisioner.ts` (40 DAGs).

**CSM/TAM mapping (proposed; see the role gap in [04 §2](04-IMPLEMENTATION-STATUS-AND-PLAN.md)):**

| Persona | Canonical role | Twins / specialists | DAGs |
|---|---|---|---|
| CSM | `customer-success` | `cs-twin`, `account-success-twin`, `renewal-forecaster` | `renewal-forecaster`, `qbr-generation`, `red-account-triage`, `contract-renewal` |
| TAM | `customer-success` + technical grant, **or** a new `technical-account-success` (ADR needed) | `engineering-twin`, `bug-triage` | `tech-architecture-review`, `ticket-escalation-triage`, `incident-postmortem-rca` |

**The TAM lens is a composition, not a new workbench.** On the account page:
1. Bind `api-portfolio-view`, `platform-health-view`, `capabilities-view` and `account-360-view`. They exist in `components/l1/account-success` but are not bound.
2. Embed the service views (escalations, tickets, SLA, incident queue) and the product-engineering views (bugs, incidents, deployments, architecture), filtered by `account_id`.

The separate `technical-account-success` L1 domain (3 files) is not needed.

## 9. CSM/TAM domain model

Mapping the 14-table *Accounts Intelligence* model onto Spine.

| Accounts Intelligence table | Spine entity / store | Notes |
|---|---|---|
| Account_Master | `spine.account` (root anchor) | Health score and trend; renewal date; contract |
| People_Team, Stakeholder_Outcomes | Contacts / stakeholders, outcomes | Champions, sentiment |
| Business_Context, Strategic_Objectives, Value_Streams | Business context, goals | Feeds `get_business_context` and `get_goals` |
| Capabilities, API_Portfolio, Platform_Health_Metrics | Technical environment, metrics (`api_portfolio`, `platform_health` exist in SQL) | The TAM's half |
| Initiatives, Technical_Debt, Risk_Register | Work, risks, signals | Risks become signals, then Work |
| Engagement_Log | Decisions, communications evidence | Arrives via the Bridge; triage → memory |
| Success_Plan_Tracker | Success plans (`success_plan` exists) | QBR input |
| Task_Manager | `spine.work_records` | Linked to a risk or initiative |

**Rules from the document:**

| Measure | Red | Yellow | Green |
|---|---|---|---|
| Health score | below 60 | 60–79 | 80 and above |
| Success-plan progress | below 30% | 30–69% | 70% and above |

- Risk level High is red; Low is green.
- Days to renewal under 90 raises an alert.
- Health is escalated weekly.

## 10. Trust boundaries

1. **Browser ↔ Workbench edge.** Session cookie; no secrets in bundles.
2. **Edge / BFF ↔ gateway.** Service binding plus a shared assertion (the F-V16 repair).
3. **AI host ↔ MCP.** OAuth tokens per host and principal. The host is an untrusted agent acting for the principal. *Approval must not cross this boundary (FI-03).*
4. **Govern ↔ Hermes ↔ adapters.** Token re-verified; credentials from bindings via Infisical.
5. **Provider → ingestion.** Webhook signatures; results are re-ingested, not trusted from the acknowledgement.

## 11. Deployment

- **Runtime:** Cloudflare Workers (44 services) on Neon Postgres and D1, with Cloudflare Queues: `PIPELINE_QUEUE`, `SIGNAL_QUEUE`, `MEMORY_PROMOTE`, `KNOWLEDGE_QUEUE`, `INTELLIGENCE_QUEUE`, `ACCELERATOR_QUEUE`, `DLQ_QUEUE`.

**Hostnames (DNS checked 2026-10-21):**

| Host | Status |
|---|---|
| `spineworkspace.com` | Live (200) |
| `mcp.dev.spineworkspace.com`, `mcp.test.spineworkspace.com` | Live (401 without auth) |
| `mcp.spineworkspace.com`, `workbench.spineworkspace.com`, `app.spineworkspace.com` | No DNS record (FI-01) |

**Environments:**
- Local dev mesh (`scripts/bootstrap/local-dev-mesh.sh`)
- dev
- test
- staging
- prod (declared in `wrangler.toml`; not reachable)

## 12. Target vs. as built

| # | Delta | Finding |
|---|---|---|
| 1 | Execution, receipts and canonical writes happen in `apps/web` | FI-02 |
| 2 | Approval is reachable by the AI host | FI-03 |
| 3 | Memory: shared database, five writer services, three vocabularies | FI-04 |
| 4 | Two triage implementations | FI-05 |
| 5 | Eligibility comes from a JSON list, not ConnectionBinding | FI-07 |
| 6 | Production hosts are not deployed | FI-01 |
| 7 | Three workbench UIs | FI-13 |

## 13. Decisions referenced

| ADR | Decision |
|---|---|
| ADR-2026-09-27-02 | The 29 public tools |
| ADR-2026-09-16-01 | `org_memory` is the sole organizational-memory plane |
| ADR-2026-09-15-01 | Physical storage authority |
| ADR-2026-10-03-01 | Workbench edge BFF |
| ADR-2026-09-28-01 | SpineWorkspace identity |
| ADR-2026-10-16-01 | Spine InnovTech parent company |
| ADR-2026-10-08-01 | Context-first execution plan |

**Decisions needed:**
- The TAM role.
- Approval channel policy (FI-03).
- One memory lifecycle enum (FI-04).
- The workbench UI of record (FI-13).
