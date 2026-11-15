# Four flows, truth–context linking, and YAML configuration map

**Status:** OPERATIONAL MAP — complements `RUNTIME_FLOWS.md`  
**Constitutional authority:** [`../canonical/07-FULL-ARCHITECTURE-ASCII-MAP-AND-FLOWS.md`](../canonical/07-FULL-ARCHITECTURE-ASCII-MAP-AND-FLOWS.md)  
**Binding doctrine:** `CONFIGURATION-FABRIC-DOCTRINE.md`, `CONFIGURATION-FABRIC-CONTRACT.md`  
**ADR:** `docs/canonical/adr/ADR-2026-10-04-14-four-flow-durable-business-context-spine.md`, `ADR-2026-10-06-01-configuration-fabric-declarative-manifests.md`

This document restores what a single “runtime stack” diagram hides:

- **Structured** ingress (Flow A) vs **unstructured** ingress (Flow B)
- **Linking** canonical truth to evidence and context projections
- **Flow C** from AI chats → brainstorming → triage → promotion (and schema proposals)
- **YAML configuration fabric** as a parallel plane that defines names, topology, and allow-lists — without blocking My Work

---

## 1. Master map (YAML + flows + linking + human entry)

```text
┌─────────────────────────────────────────────────────────────────────────────┐
│ YAML CONFIGURATION FABRIC (Git — reviewed, versioned, not runtime truth)     │
│                                                                              │
│  Bootstrap Fabric                    Discovery Fabric                        │
│  config/environments/*.yaml          config/fabric/discovery/**            │
│  config/deployments/*.yaml           host-manifests · semantic-maps          │
│  config/services/*.yaml              discovered tools/MCP/skills/agents     │
│  config/fabric/manifests/**          → PROPOSE only until Govern + Spine    │
│    Host · Capability · Policy ·                                              │
│    Service · Route · Environment ·                                           │
│    Deployment · (target: Projection,                                         │
│    Workbench, Lens, Workflow, …)                                             │
│  config/examples/** (reference)                                              │
│                                                                              │
│         └──────────────────┬──────────────────┘                              │
│                              ▼                                               │
│                    ONE CONFIG COMPILER                                       │
│         load → validate → merge → refs → interpolate → invariants            │
│                              │                                               │
│              ┌───────────────┴───────────────┐                               │
│              ▼                               ▼                               │
│       env_config_sha                 host_discovery_sha                      │
│              └───────────────┬───────────────┘                               │
│                              ▼                                               │
│                      EffectiveConfig                                         │
│   (domains, services, capabilities, policies, projections allow-list,        │
│    host adapters, feature flags, memory/context policy refs)                 │
└──────────────────────────────┬──────────────────────────────────────────────┘
                               │ arms runtime (membership / activation / grants)
                               ▼
┌──────────────────────────────────────────────────────────────────────────────┐
│ FLOW D — binding (before payload)                                            │
│ One Access → tenant · workspace · role · entitlements · ConnectionBinding    │
└──────────────────────────────┬───────────────────────────────────────────────┘
                               │
     ┌─────────────────────────┼─────────────────────────┐
     ▼                         ▼                         ▼
┌─────────────┐        ┌─────────────┐        ┌─────────────────────────────┐
│ FLOW A      │        │ FLOW B      │        │ FLOW C                      │
│ structured  │        │ unstructured│        │ AI chats · host ingest      │
│ Loader →    │        │ parse →     │        │ → Brainstorming Sessions    │
│ Normalizer →│        │ classify →  │        │   (Personal boundary)       │
│ Mapping →   │        │ extract →   │        │ → Triage Bot (staging only) │
│ Governed    │        │ promote →   │        │ → Govern → promoter         │
│ Spine write │        │ blob +      │        │   → org memory OR AI        │
│ (truth)     │        │ chunks      │        │     continuity              │
└──────┬──────┘        └──────┬──────┘        └──────────────┬──────────────┘
       │                      │                              │
       └──────────────────────┼──────────────────────────────┘
                              ▼
┌──────────────────────────────────────────────────────────────────────────────┐
│ LINKING LAYER — truth ↔ context                                              │
│ account_id · bridge keys · external_ids · entity resolution                  │
│ source_links (canonical ← provider) · evidence_refs / intelligence_evidence  │
│ (which chunk/email/ticket supported which field, signal, or Twin output)     │
└──────────────────────────────┬───────────────────────────────────────────────┘
                               ▼
┌──────────────────────────────────────────────────────────────────────────────┐
│ CONTEXT PROJECTION (authorized assembly only)                                │
│ EffectiveConfig projection/workbench refs + Spine truth + knowledge chunks   │
│ → Projection Engine → My Work · Entity 360 · Twin context package            │
└──────────────────────────────┬───────────────────────────────────────────────┘
                               ▼
┌──────────────────────────────────────────────────────────────────────────────┐
│ EXECUTION CLOSURE (separate from ingest)                                     │
│ CapabilityIntent → Resolver → Govern → Hermes → source → reconcile → Spine   │
└──────────────────────────────────────────────────────────────────────────────┘

Human entry (non-blocking): Lens door → sign-in → My Work (?projection= / host hint)
Discovery · Activation Hub · YAML compile continue in parallel — not a gate.
```

---

## 2. YAML plane — what lives where (this repo)

| Layer | Path (today) | Role |
| --- | --- | --- |
| Environment | `config/environments/{local,dev,test,staging,uat,prod}.yaml` | Lane, Descope refs (`secretRef`), feature flags |
| Deployment | `config/deployments/cloudflare-*.yaml`, `local.yaml` | Worker routes, binding names |
| Service slice | `config/services/*.yaml` | Legacy service endpoints (migrating to fabric) |
| Fabric manifests | `config/fabric/manifests/**` | `Capability`, `Host`, `Policy`, `Service`, `Route`, `Environment`, `Deployment` |
| Discovery | `config/fabric/discovery/**` | `HostManifest`, semantic maps — inspection probes, adapter refs |
| Examples | `config/examples/*.yaml` | Agent, skill, MCP, host, workflow reference shapes |
| Base | `config/base.yaml` | Shared defaults |

**Envelope (every fabric object):**

```yaml
apiVersion: spineworkspace.io/v1
kind: Capability   # Host | Policy | Projection | Workbench | …
metadata:
  id: crm.account.read
  version: 1.0.0
  owner: platform
spec:
  policyRef: governance/crm-read
```

**Compiler pipeline** (authoritative steps): see `CONFIGURATION-FABRIC-CONTRACT.md` § Configuration compiler pipeline.

**Kinds that matter for product surfaces** (registry in contract; not all dirs exist yet):

| Kind | YAML defines | Consumed by |
| --- | --- | --- |
| `Environment` / `Deployment` | Where the plane runs | Deploy, gateway, workers |
| `Host` / `HostManifest` | IDE/agent adapter, discovery probes | Discovery agent, MCP pool, lens doors |
| `Capability` | Semantic intent + `policyRef` | Resolver, Govern, Hermes — not vendor SDK names |
| `GovernancePolicy` | Allow/deny/delegation | Govern runtime |
| `Projection` / `Workbench` / `App` | Work surface composition, lens → projection id | Projection engine, My Work |
| `Workflow` / `Automation` / `SignalRule` | Declarative automation | Signals, Hermes |
| `MemoryPolicy` / `ContextPolicy` | Promotion scopes, context budgets | Triage, continuity, projection |
| `MCPServer` / `Connector` / `Tool` | Binding metadata | Discovery → proposed activation |

**Hard rule:** YAML **never** holds canonical business records, live credentials, or org memory payloads. `secretRef` only.

---

## 3. How YAML connects to each flow

```text
FLOW D
  EffectiveConfig + One Access claims
    → which hosts, capabilities, projections are *eligible*
    → ConnectionBinding refs (credentials stay in vault / host)

FLOW A (structured)
  YAML: Connector manifests · mapping plane refs · schema compatibility
  Runtime: Loader → Normalizer → mapping (provider field → canonical field)
    → governed writer → Postgres canonical
  YAML-adjacent agents (propose, not activate):
    Schema Generator → mapping/schema proposals
    Schema Orchestrator → lifecycle, KPI bind, activation after Govern

FLOW B (unstructured)
  YAML: retention/classification policy refs · context policy · routes to knowledge
  Runtime: blob store + chunks + KnowledgeRecord/EvidenceRecord
    → link to Flow A entities via resolution + evidence_refs

FLOW C (AI continuity)
  YAML: MemoryPolicy · ContextPolicy · host Flow-C ingest contracts
  Runtime: chat/host capture → Brainstorming Sessions (personal)
    → Triage Bot → staging → Govern → promoter OR AI continuity store
  Not org truth until promotion; triage does not canonical-write.

PROJECTION / MY WORK
  Target: Projection + Workbench YAML → compiler → projection route loader
  Today (partial): workbench-config + marketing `workspace-lenses.ts` — migrate to fabric kinds
```

---

## 4. Definitive flow paths (compressed)

### Flow D

```text
One Access → tenant/workspace/role/entitlements → bindings → activation state
```

### Flow A — structured truth

```text
Provider structured event
  → Gateway → Loader → router:A
  → Normalizer → mapping plane → dedup/version/trust
  → Governed Spine Writer → canonical entities/KPIs
  → projection invalidation
```

### Flow B — unstructured context

```text
Document/message/meeting artifact
  → Gateway → Loader → router:B
  → parse → classify → extract → enrich → route
  → govern → promote
  → object store (bytes) + chunks (retrieval) + evidence records
  → link to account/entity (resolution + evidence_refs)
```

### Flow C — chats to governed memory

```text
AI chat / Twin / host ingest
  → Personal Brainstorming Sessions (sandbox)
  → export/handoff as candidate
  → Triage Bot (classify · route · enrich) → staging only
  → Governance
       ├─ deny / defer
       └─ approve → memory-promoter → org memory (Spine) or AI continuity
  → index / projection refresh
```

### Linking (truth ↔ context)

```text
Flow A entity (canonical)
  ↔ bridge keys · external_ids · source_links
  ↔ Flow B evidence_refs · intelligence_evidence
  → single authorized Context Projection for Workbench / 360 / Twin
```

---

## 5. Discovery agent and schema generation (YAML + Flow A/C boundary)

Discovery Fabric uses the **same envelope** as Bootstrap; output is **candidates**:

```text
inspect → identify → normalize → classify → map → generate → validate → diff → PROPOSE
```

- **Generate** may emit **schema/mapping YAML** (or diffs) for Schema Orchestrator review — not silent canonical write.
- **Host discovery** example: `config/fabric/discovery/host-manifests/cursor.host-manifest.yaml` (probes `.cursor/mcp.json`, surfaces: mcp, skills, agents, …).

Internal platform agents (pipeline spec): Schema Generator + Schema Orchestrator sit on this branch; Flow C triage sits on the memory branch.

---

## 6. Implementation posture (evidence, not architecture denial)

| Plane | Architecture | Repo posture |
| --- | --- | --- |
| YAML Bootstrap slice | Binding | `config/environments`, `deployments`, `fabric/manifests` partial |
| YAML Discovery | Binding | `fabric/discovery` + examples; activation via Govern/Spine |
| Config compiler → EffectiveConfig | Binding | Incremental; shadow/audit per fabric alignment docs |
| Lens/projection from YAML | Target | Lenses partly in TS (`workspace-lenses`, `domain-estate`) |
| Flow A/B pipeline | Partial | `services/pipeline`, `services/loader`, mapping migrations |
| Flow C triage | Partial | `services/intelligence` triage workflow, gateway brainstorm/triage routes |
| Schema generator | Partial | `packages/spine-schema-generator`, `services/schema-ai` |
| Truth–context linking | Partial | Schema/contracts defined; wire-up in normalizer/projection ongoing |

---

## 7. Related documents

- `docs/canon/STEP-BY-STEP-OPERATING-MAP.md` — same architecture as numbered steps 1–12 + compounding loop (founder narrative)
- `docs/canon/RUNTIME_FLOWS.md` — product loop, missing-context, execution, memory
- `docs/canon/FABRIC-STORAGE-COMPLETION-MATRIX.md` — structured vs unstructured storage merge
- `docs/canonical/FOUNDER-ARCHITECTURE-FLOW-2026-09-04.md` — founder flow A/B/C/D narrative
- `docs/specifications/surfaces/role-workbench-package/Pipeline-Layer-Definition.md` — evidence links, five agents
