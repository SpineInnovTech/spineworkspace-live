# Step-by-step operating map — entry, YAML, four flows, compounding loop

**Status:** OPERATIONAL MAP — founder-aligned narrative; wire status in §12 is evidence, not architecture  
**Constitutional authority:** [`../canonical/07-FULL-ARCHITECTURE-ASCII-MAP-AND-FLOWS.md`](../canonical/07-FULL-ARCHITECTURE-ASCII-MAP-AND-FLOWS.md) (full ASCII consolidation; this file is the step-by-step companion)  
**Companions:** [`RUNTIME_FLOWS.md`](RUNTIME_FLOWS.md), [`FOUR-FLOWS-LINKING-AND-YAML-MAP.md`](FOUR-FLOWS-LINKING-AND-YAML-MAP.md), [`CONFIGURATION-FABRIC-DOCTRINE.md`](CONFIGURATION-FABRIC-DOCTRINE.md), [`CONFIGURATION-PLACEMENT-AND-BOOT-ORDER.md`](CONFIGURATION-PLACEMENT-AND-BOOT-ORDER.md) (monorepo ownership, boot vs session, audit)

Each block is the same path, one layer deeper. **Context, not truth.** YAML is **read**, not filled in. **Discovery does not block My Work.**

---

## 0. Full stack — where YAML sits (picked up first)

YAML is **not** a step the user completes after sign-in. It is the **first application plane** on every deploy and on every worker that serves product traffic. Identity, gateway routes, lens doors, and capability allow-lists **consume** compiled output — they do not invent it at runtime.

### 0a. Platform cold start (build → boot → ready)

This runs **before** Descope, Gateway, or My Work can behave correctly.

```text
Git: config/base.yaml
     config/environments/<env>.yaml
     config/deployments/<target>.yaml
     config/fabric/manifests/**          Bootstrap Fabric
     config/fabric/discovery/**          Discovery Fabric (slice; may refresh later)
        ↓
Configuration Compiler (packages/config-fabric, platform-config bridge)
  load → validate → merge → refs → interpolate → invariants → secretRef names
        ↓
EffectiveConfiguration (+ env_config_sha, host_discovery_sha)
        ↓
Emit / pin (target)
  .fabric/effective-config.json · deploy bundle · worker init · KV slice
        ↓
Every product Worker / Next boot reads EffectiveConfig FIRST
  gateway · web/workbench edge · intelligence · pipeline routers
        ↓
Only now: Descope project/flow refs resolve (from compiled identity block)
        ↓
Gateway listens with compiled routes, hosts, capability visibility
```

**Placement rule:** In a layer diagram, **Configuration Fabric sits directly above infrastructure bindings** (Wrangler, D1/KV/R2 names from `Deployment` YAML) and **below** One Access and all ingress. No service should hardcode lens hosts, projection ids, or `service` vs `support` — those come from compiled manifests.

### 0b. Two timelines (do not confuse)

| Timeline | YAML role | Order |
| --- | --- | --- |
| **Platform** | Compile once per release/env (or on discovery refresh) | YAML → EffectiveConfig → process boot |
| **User session** | Auth, host, discovery, then compiled contract apply | Lens door → Auth → Host connection → Discovery (background) → Config apply → My Work |
| **Data ingress** | Routers read capability/projection policy from EffectiveConfig | Flow D → A / B / C after binding |
| **Discovery refresh** | Updates `host_discovery_sha` → reconcile proposals | Background; never blocks step 4 (My Work) |

### 0c. Full stack layer cake (ideal)

```text
┌─────────────────────────────────────────┐
│ Human + AI Workbench (projections)     │  ← reads EffectiveConfig + Spine
├─────────────────────────────────────────┤
│ Projection / context assembly           │
├─────────────────────────────────────────┤
│ Business Context Spine (runtime truth)    │
├─────────────────────────────────────────┤
│ Pipeline: Loader · Normalizer · Writers   │  ← flow routers from config
├─────────────────────────────────────────┤
│ Gateway · BFF · MCP pool edge             │  ← routes from EffectiveConfig
├─────────────────────────────────────────┤
│ One Access · Govern · Hermes              │  ← policies/capabilities from config
├─────────────────────────────────────────┤
│ Descope (identity class)                  │  ← flow/project refs from config
├─────────────────────────────────────────┤
│ ★ EffectiveConfiguration (compiled) ★     │  ← FIRST APPLICATION LAYER
├─────────────────────────────────────────┤
│ Configuration Compiler                    │
├─────────────────────────────────────────┤
│ Git YAML (Bootstrap + Discovery manifests)│
├─────────────────────────────────────────┤
│ Cloudflare / Neon bindings (Deployment)   │
└─────────────────────────────────────────┘
```

**Repo today:** compiler exists (`packages/config-fabric`); most Workers still use legacy env/Wrangler without loading EffectiveConfig at boot — see §12. **Target:** Gateway or workbench edge is the **first** runtime consumer (P1 in `FABRIC-STORAGE-CODE-ALIGNMENT.md`).

---

## Compounding loop (organization → spine → workbenches → execution)

```text
ORGANIZATION
        │
        ▼
BUSINESS CONTEXT SPINE
Shared context · Work · Relationships · Decisions
Evidence · Knowledge · History · Organisational memory
        │
        ├──────────────────────────────┐
        ▼                              ▼
HUMAN WORKBENCH                  AI WORKBENCH
        │                              │
PERSONAL CONTEXTUAL              AI CONTINUITY
MEMORY                           MEMORY
        └────────── SHARED WORK ───────┘
                       │
                 HUMAN ↔ TWIN
                       │
                 SPINE AGENTS
                       │
                 AGENT HANDOFFS
                       │
                       ▼
              CAPABILITY DISCOVERY
                       ↓
              CAPABILITY FABRIC
                       ↓
                  GOVERNANCE
                       ↓
                    HERMES
                       ↓
     API · MCP · Agent · Browser · Workflow · AI · Human
                       ↓
                    OUTCOME
                       ↓
           SYNC · VERIFY · RECONCILE
                       ↓
           BUSINESS CONTEXT SPINE
                       ↓
     MEMORY / KNOWLEDGE / CONTINUITY UPDATE
                       ↓
           NEW AUTHORISED PROJECTIONS
                       ↓
        HUMAN + AI WORKBENCH REHYDRATE
                       ↓
                   NEXT WORK
```

---

## External ecosystem → first work (single vertical strip)

**Platform leg (already done at boot — §0a):** Git YAML → Compiler → EffectiveConfig → workers ready.

**Request leg (user + data)** — session order after platform boot (§0a):

```text
External ecosystem
  SaaS · files · MCP · AI hosts · internal APIs · humans
        ↓
1 Authentication — Descope sign-in · One Access
  tenant · workspace · actor resolved after identity (rule 4)
        ↓
2 Host connection
  signed host-estate-report · capability reference in Spine
  no provider credentials in Spine; connection stays with owning host
        ↓
3 Discovery
  background; does not block My Work
  permitted sources for this work; may refresh host_discovery_sha → reconcile
        ↓
4 Configuration apply
  EffectiveConfiguration (compiled at platform boot — not user-edited)
  lens host · projection id · Descope flow reference · policies · visibility
  Configuration Manager serves contract; no YAML wizard
        ↓
Gateway (routes from loaded EffectiveConfig)
        ↓
5 Tool data → Spine fabric
Loader — Flow D binds first · Flow A structural · Flow B evidence · Flow C session
        ↓
Normaliser / Triage → Governed Spine Writers
        ↓
Business Contextual Spine Fabric
        ↓
6 Projections → frontend
Projection / Context Assembly — authorized assembly only
  Human Workbench · AI Workbench
        ↓
Twin / Spine Agents
        ↓
Capability Discovery → Capability Fabric → Governance → Hermes
        ↓
Execution providers
        ↓
Outcome → verify → reconcile → governed commit
        ↓
Projection refresh → next work
```

---

## 1. Where the person enters

```text
Spine InnovLabs                         company site
        │
        ▼
spineworkspace.com                      short apex
        │
        ▼
{lens}.spineworkspace.com               sign-in door only
        │
        ▼
app.spineworkspace.com/workspace/my-work?projection=
                                        work opens here
```

---

## 2. Sign-in, then work

```text
Lens door
  → Authentication (Descope → One Access: tenant, workspace, actor)
  → Host connection (signed estate / capability ref when applicable)
  → Discovery runs in background (never blocks this step)
  → Configuration apply (EffectiveConfig from platform boot: projection id, return URL, visibility)
  → My Work renders
```

---

## 3. YAML, read by the product

```text
config/fabric/**/*.yaml
  → load
  → validate
  → merge overlays
  → resolve refs
  → interpolate env
  → secretRef by name only
  → EffectiveConfiguration
       env_config_sha          compiled contract
       host_discovery_sha      proposal, not a grant
The person never completes this file.
```

---

## 4. First screen

```text
My Work
  Inbox · Tasks · Queue · Approvals · Notifications
  role projection from YAML
  gaps labeled if discovery has not finished
Activation Hub is not on this path.
```

---

## 5. Background discovery

```text
Host the company already uses
  → inspect
  → identify tools, MCP, apps, skills
  → normalize
  → classify
  → map
  → validate
  → diff
  → PROPOSE host capability reference
No credential copied.
No OAuth wall for a tool the host already holds.
A proposal is not executable.
```

---

## 6. Flow D — bind, no business records

```text
Descope session
  → tenant · workspace · role · entitlements
  → consent
  → reference to host-owned connection
  → policy
  → capability eligible, not executable
  → compiled runtime binding
This arms A, B, and C. It does not load accounts.
```

---

## 7. Flow A — structured context

```text
Provider API / webhook
  → gateway
  → loader
  → router A
  → normalize
  → map provider field to canonical field
  → identity and relationship
  → dedup
  → promotion staging
  → governed writer
  → Spine context
  → projection invalidation
Not a copy of the provider warehouse.

Schema branch, propose only:
  sample records
    → schema generator
    → schema orchestrator
    → governance
    → activate or reject
A chat line does not take this branch.
```

---

## 8. Flow B — unstructured evidence

```text
Mail · doc · transcript · attachment
  → gateway
  → loader
  → router B
  → parse
  → classify
  → extract
  → enrich provenance
  → route
  → govern
  → promote
       object store     original bytes
       chunks           retrieval only
       evidence record  link, not the file
Embedding is not the source.
```

---

## 9. Link — how A and B become one account

```text
Flow A entity
  account id · external ids · source refs
        │
        ├─ entity resolution
        ├─ relationship
        └─ signal, if evidence exists
        │
  evidence_refs
        │
Flow B artifact
        │
        ▼
Projection
  merges for this role
  does not overwrite the structured record
Entity 360 renders only if binding, freshness,
and reconciliation exist. Otherwise a gap.
```

---

## 10. Flow C — session, not memory

```text
Chat or brainstorm
  → authorized capture
  → Personal / Brainstorming Sessions
  → session log
  → triage classifies
       record candidate
       memory candidate
       task candidate
       decision candidate
  → person accepts, rejects, or redirects
  → governance
  → pipeline promotes
  → governed writer
Rejected stays in the session.
Approved is not the same as published.
```

---

## 11. What the person can do

```text
Projection
  readable · explainable · actionable
  approval required · freshness · provenance
        │
        ▼
Twin prepares a proposal
        │
        ▼
Person or policy grants one scope
        │
        ▼
Governance
        │
        ▼
Capability fabric picks one route
  current host
  else another authorized host
  else existing Spine capability
  else native connection, fallback only
        │
        ▼
Hermes executes that plan
        │
        ▼
Owning host performs it
        │
        ▼
Source read-back
        │
        ▼
Reconcile
        │
        ▼
Work updates
        │
        ▼
Both workbenches rehydrate
        │
        ▼
Next work
```

---

## 12. Where it is not live (evidence snapshot)

```text
GitHub spineworkspace-live @ 58e3cb39
  marketing still Account Brief
  start still activation.spineworkspace.com
  lens doors not on this commit
  configuration fabric compile is shadow
  schema synthesis not fully deployed
The map is the target. The wire status is a gap.
```

Update this section when release evidence proves otherwise; do not rewrite §1–§11 to match partial deploys.

---

## Cross-reference index

| Step | Primary YAML / config | Primary runtime |
| --- | --- | --- |
| 2–3 | `config/fabric/**`, `config/environments/**` | Config compiler → EffectiveConfig |
| 5 | Discovery fabric, host manifests | Discovery agent → PROPOSE |
| 6 | Policies, capability refs, host | One Access, activation |
| 7 | Mapping/schema manifests (proposals) | pipeline, schema-ai, spine-schema-generator |
| 8 | Context/memory policy refs | knowledge, loader, object store |
| 9 | Projection/workbench kinds | projection engine, account 360 |
| 10 | MemoryPolicy | intelligence triage, brainstorm routes |
| 11 | Capability registry | govern, hermes, connector/capability resolver |
