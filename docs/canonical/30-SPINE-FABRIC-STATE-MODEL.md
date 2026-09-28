# Spine Fabric — Full State Model

**Status:** Frozen — founder canon (final)
**Date:** 28 September 2026
**Authority:** Founder Canon — locks provider-agnostic capability categories
and the concrete v1 binding (Neon + Cloudflare). Consumed by the storage
substrate, Promotion Queue, and host-connected-environment work.

## Locked design principle

Spine Fabric is the governed continuity and capability substrate. It
does **not** own every runtime. It owns:

- Canonical Business Context and memory boundaries
- Policy and authority envelopes
- Routing and ConnectionBinding decisions
- Observability, correlation, and reconciliation contracts
- Projection of the correct compute / storage / AI surface into Spine
  Workbench, Spine Twin, or any Host Connected Environment

Raw execution stays in the bound runtime. Outcomes re-enter the fabric
only as evidence or Versioned Memory Candidates and follow the
Promotion Queue path.

## 1. Provider-agnostic capability categories (canonical)

### Compute plane

| Category | Purpose | Spine responsibility |
|---|---|---|
| Browser / Automated Browser | Interactive or headless human & agent work | Context injection, session binding, evidence capture |
| Container | Any-language long-running or batch workloads | Isolation policy, capability binding, outcome re-ingestion |
| Stateful Compute / Actor | Long-lived agent or workflow state | Continuity across restarts, per-Work coordination |
| Sandbox | Secure ephemeral code execution | Strict isolation; results never auto-promote |
| Serverless Function | Short-lived, event-driven, global work | Routing, policy, correlation IDs |
| Multi-tenant Platform Runtime | Programmable platform / plugin execution | Tenant isolation + Spine projection |
| Workflow / Orchestration | Multi-step durable process coordination | Work ownership, handoff, reconciliation |

### Storage plane

| Category | Role in Fabric | Truth status |
|---|---|---|
| Canonical SQL | Business Context Spine (entities, relationships, decisions, Work, KPIs) | Truth anchor |
| Edge / Operational SQL | Entity cache, session state, tenant config, sync, webhooks, **Promotion Queue candidates** | Operational only |
| Object / Blob Storage | Documents, media, evidence artifacts, exports | By reference |
| Versioned Artifacts | Git-native source, prompts, schemas, agent configs, policy packs | Versioned knowledge |
| Hot Cache (KV) | Session tokens, feature flags, rate limits, hot lookups | Never truth |
| Queue / Message Bus | Async pipeline events, reconciliation, notifications | Event plane |
| Vector Store | Embeddings, document chunks, semantic retrieval | Operational / Knowledge |
| External DB Access | Low-latency pooled access to source systems | Not truth |

### AI plane

| Category | Purpose | Governance rule |
|---|---|---|
| Stateful Agent | Long-running AI agents | Bound to Work + authority; outcomes = candidates only |
| AI Gateway | Model routing, observability, policy | All model traffic observable and policy-checked |
| Retrieval / AI Search | Instant context assembly | Projection-time only; no silent Canonical write |
| Vector / Semantic | Knowledge embeddings | Operational; promotion gated |
| Edge / Managed Inference | Low-latency model execution | Capability; results enter Flow C |

## 2. Concrete v1 binding (Neon + Cloudflare)

Accepted first realisation for the minimal vertical and Customer Zero.

| Layer / category | Concrete technology | Stores / does | Plane |
|---|---|---|---|
| Canonical data | Neon Postgres | Business Context Spine — entities, relationships, decisions, Work, KPIs, signals | Canonical |
| Edge operational + Candidates | D1 | Entity cache, session state, tenant config, sync jobs, webhooks, **Versioned Memory Candidates / Promotion Queue** | Operational |
| Documents, media & evidence | R2 | PDFs, images, Excel, Word, recordings, exports, evidence artifacts | Blob |
| Versioned Artifacts | R2 + Git-native refs | Prompts, schemas, agent definitions, policy packs, source artifacts | Artifact |
| Fast cache | KV | Session tokens, feature flags, rate limits, hot lookup data | Hot cache |
| Messages / Events | Queues | Async pipeline events, reconciliation tasks, notification fan-out | Event |
| Stateful compute | Durable Objects | Per-Work coordination, long-running workflows, locks, conflict resolution | Stateful |
| Semantic search | Vectorize | Knowledge embeddings, document chunks, context retrieval | Vector |
| AI inference | Workers AI | Edge models for Twin reasoning, classification, enrichment | Inference |
| DB pooling | Hyperdrive | Connection pooling from Workers to Neon | Access |
| Process orchestration | Workflows | Multi-step governed execution flows | Orchestration |
| Sandboxes | Containers | Secure code execution for agents and data processing | Sandbox |
| Browser sessions | To be bound (Playwright / browser MCP) | Interactive & headless browser work, evidence capture | Browser |

## 3. State organisation

Three interlocking views:

1. **Canonical State (Fortress)** — written only via Promotion Queue →
   Pipeline → Neon. Governed Business Context, decisions, KPIs,
   relationships.
2. **Operational State** — D1 + KV + Vectorize + Durable Objects +
   active sandbox/browser results. Active Context Bundles, projections,
   session state, Promotion Queue candidates, agent runtime state,
   workflow state.
3. **Capability & Runtime Binding State** — ConnectionBindings,
   authority envelopes, isolation policies, correlation contracts.
   Managed by Spine Runtime; determines which concrete surfaces are
   available to a given Host, Work, or Twin.

## 4. Extended state planes

The original eleven planes remain. Runtime-oriented planes sit under
Ephemeral / Operational:

- Sandbox State
- Workflow State
- Agent Runtime State
- Browser Session State
- Promotion Queue State (candidates)

Personal Contextual Memory and AI Continuity Memory stay strictly
scoped and never auto-promote.

## 5. Invariants (non-negotiable)

- No compute surface writes directly to Canonical Spine.
- Every execution carries `trace_id`, `correlation_id`, `causation_id`,
  and `work_id`.
- All outcomes enter as Versioned Memory Candidates or evidence and
  follow the Promotion Queue.
- Only organisational-scope candidates with human (or policy-approved)
  governance reach Neon.
- Spine Runtime is the sole control plane for binding and re-ingestion.

## 6. Alignment with the minimal vertical (ADR-2026-09-28-02)

Required surfaces for the Customer Zero host path:

- Canonical → Neon
- Operational + Candidates → D1
- Artifacts / evidence → R2
- Semantic → Vectorize
- Orchestration / stateful → Workflows + Durable Objects
- Secure execution → Containers / Sandboxes
- Inference → Workers AI

The Browser surface is added when interactive agent or
human-in-the-loop browser work is required.
