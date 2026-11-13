# Full architecture ASCII map and flows

**Class:** CANONICAL OPERATING MAP — consolidates Founder Canon, ADRs, and the agent operating pack into one read path.  
**Status:** CURRENT (architecture narrative)  
**Effective:** 2026-10-06  
**Entities:** **SpineWorkspace** (product/platform) · **Spine InnovTech** (parent org) · **Spine InnovLabs** (retired name, historical only in older code identifiers)
**Authority:** Subordinate to [`00-SPINEWORKSPACE-SPINEINNOVLABS-CANON.md`](00-SPINEWORKSPACE-SPINEINNOVLABS-CANON.md) and [`adr/`](adr/). If this file conflicts with `00` or a binding ADR, `00`/ADR wins — file a gap, do not “fix” canon here.  
**Changing the rules stated in `00` requires an ADR.** Changing this consolidation map requires keeping it aligned with `00`/ADRs and updating companion evidence in `docs/canon/`.

**Mandatory read:** Every agent and engineer implementing product, ingress, config, or workbench behavior **reads this document** after `00` and before deep service code.  
**Wire status** (what is deployed vs stub) lives in §16 and [`docs/canon/STEP-BY-STEP-OPERATING-MAP.md`](../canon/STEP-BY-STEP-OPERATING-MAP.md) §12 — **the map is target architecture; gaps are implementation debt.**

**Goals-based extension (2026-10-24):** Organization operating profile → objectives → goals → deterministic measurements → signals → Work is specified in [`39-GOALS-BASED-ORGANIZATION-ARCHITECTURE.md`](39-GOALS-BASED-ORGANIZATION-ARCHITECTURE.md) (measurement loop §2, acceptance §16). Implementation owners: [`GOALS-CONTRACT-OWNER-MAP.md`](GOALS-CONTRACT-OWNER-MAP.md). ADR: [`adr/ADR-2026-10-24-01-goals-based-operating-profiles.md`](adr/ADR-2026-10-24-01-goals-based-operating-profiles.md).

---

## Constitutional rules (locked)

1. **Shared business reality; separate participant continuity; governed promotion between scopes.**
2. **Humans govern. AI helps. Spine preserves continuity.**
3. **Configuration first in platform initialization; not first on the person’s screen.** Failed bootstrap compile **stops the platform**; it must **not** block My Work behind a setup wizard.
4. **Identity first in tenant resolution** — never load tenant configuration from client-supplied tenant id before One Access membership is established.
5. **Governance always above configuration overrides** — YAML cannot widen grants, bypass approval, or weaken mandatory controls.
6. **Flow D arms routes before Flows A, B, or C ingest payload.** D at the lens door is sufficient for My Work; A/B/C continue in parallel.
7. **Discovery and Activation Hub are background** — they label gaps and propose bindings; they are not gates before work.
8. **Triage classifies; Governance decides; Pipeline promotes; Spine owns organisational memory; Twin consumes governed results.** Flow C is never organisational truth because a model generated it.
9. **Capability-first execution:** Resolver → Govern → Hermes; host-controlled → managed provider → IW-native; authorization failure is terminal.
10. **Structured truth (Flow A) and unstructured evidence (Flow B) merge only in authorized projection** — projections do not silently overwrite canonical records.

---

## 1. Master system map (product + continuity loop)

```text
                         ORGANIZATION
               Mission · Objectives · Goals · KPIs
                               │
                               ▼
                  BUSINESS CONTEXT SPINE
         Shared context · Work · Relationships · Decisions
        Evidence · Knowledge · History · Organisational memory
                               │
               ┌───────────────┴───────────────┐
               │                               │
               ▼                               ▼
        HUMAN WORKBENCH                   AI WORKBENCH
        Primary product                   AI operations
               │                               │
               ▼                               ▼
    PERSONAL CONTEXTUAL                 AI CONTINUITY
         MEMORY                            MEMORY
               │                               │
               └────────── SHARED WORK ────────┘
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

**Substrate (not daily UI):** One Access · YAML configuration fabric · integration · discovery · activation · gateway · loader · flows A–D · normaliser · triage · governed writers · cache · knowledge · events · model routing · ADK · agents · Spine Network MCP · MCP pool · capability fabric · governance · Hermes · sync · verify · reconcile · audit · tenancy · billing · developer platform.

---

## 2. YAML configuration — platform boot first

YAML defines **what the product is allowed to be**. It is **read by the product**, never completed by the person before My Work.

### 2a. Platform boot (YAML first)

```text
PLATFORM BOOT — YAML FIRST
Git
  config/base.yaml
  config/environments/
  config/deployments/
  config/services/              # legacy slice; migrating to fabric/manifests
  config/fabric/manifests/      Bootstrap Fabric
  config/fabric/discovery/      Discovery Fabric (proposals)
        │
        ▼
Config compiler
  packages/config + packages/config-fabric
  load → validate → merge → refs → interpolate → invariants
  secretRef by name only (values in vault)
        │
        ▼
EffectiveConfiguration
  env_config_sha              compiled bootstrap contract
  host_discovery_sha          discovery proposals — not grants
        │
        ▼
Services start against that contract
  gateway · loader · projection · capability · governance · workbench edge
Nothing routes until bootstrap compile succeeds.
```

**Monorepo ownership:** product YAML in **`config/`**; compile in **`packages/config`** + **`packages/config-fabric`**; tooling templates in **`configs/`** (not runtime truth). Detail: [`docs/canon/CONFIGURATION-PLACEMENT-AND-BOOT-ORDER.md`](../canon/CONFIGURATION-PLACEMENT-AND-BOOT-ORDER.md).

**Discovery agent (proposes, never grants):**

```text
inspect → identify → normalize → classify → map → generate → validate → diff → PROPOSE
```

### 2b. Request path (session uses compiled contract)

```text
REQUEST — SESSION, THEN THE ALREADY-LOADED CONTRACT
Lens door ({lens}.spineworkspace.com)
  → Descope
  → One Access: tenant, workspace, actor
  → read EffectiveConfig (already compiled at boot)
  → projection id, return URL, capability visibility, Services id not Support
  → app.spineworkspace.com/workspace/my-work?projection=
Discovery runs after this, in the background.
It does not recompile bootstrap.
It proposes host_discovery_sha.
Spine grants bind later.
```

### 2c. Full stack layers (product order)

```text
 1. YAML bootstrap              what the product is allowed to be
 2. EffectiveConfig             compiled; no secrets; no business records
 3. Descope                     who is signing in
 4. One Access                  tenant, workspace, actor
 5. My Work                     opens from compiled projection
 6. Discovery probe             what this host currently exposes
 7. Flow D                      bind consent and host-connection reference
 8. Flow A / Flow B             structured context; unstructured evidence
 9. Flow C                      session, then triage
10. Governed writer             only path into Spine organisational truth
11. Capability → governance → Hermes → source → verify → reconcile → rehydrate
```

---

## 3. Complete runtime architecture (ecosystem → next work)

```text
External ecosystem
  SaaS · databases · files · MCP · AI hosts · internal APIs · humans
        ↓
EffectiveConfiguration (loaded at platform boot — §2a)
        ↓
Descope sign-in
        ↓
One Access
  tenant · workspace · actor
        ↓
Configuration Manager
  serves compiled contract; user does not edit YAML
        ↓
Integration Manager
        ↓
Discovery
  background; does not block My Work
        ↓
Activation Bridge
  compiles binding; not a setup gate
        ↓
Gateway
        ↓
Loader
  Flow D binds first
  Flow A structured
  Flow B unstructured evidence
  Flow C session / cognitive ingress
        ↓
Normaliser / Triage
        ↓
Governed Spine Writers
        ↓
Business Context Spine Fabric
        ↓
Projection / Context Assembly
  Human Workbench · AI Workbench
        ↓
Twin / Spine Agents
        ↓
Capability Discovery → Capability Fabric → Governance → Hermes
        ↓
Execution providers (host · managed · IW-native)
        ↓
Outcome → verify → reconcile → governed commit
        ↓
Projection refresh → workbench rehydrate → next work
```

---

## 4. Human entry (locked — Cursor-like product shape)

```text
Spine InnovTech / company site
        ↓
spineworkspace.com
        ↓
{lens}.spineworkspace.com          sign-in door only
        ↓
My Work opens immediately
  projection = lens host · ?projection= · compiled YAML contract
        ↓
Parallel (non-blocking):
  discovery on host → gaps in Activation Hub / freshness labels
        ↓
Optional: Platform → Connected Ecosystem → Activation Hub (bench settings)
```

**Not on the critical path:** readiness wizard, MCP/model picker, “complete activation,” forced `/onboarding`, OAuth wall for tools the host already holds, reconnect flows that block first paint.

---

## 5. Four flows — prerequisite and relation

```text
Flow D MUST arm binding (identity, tenant, consent, policy, eligibility)
before Flows A, B, or C ingest business or cognitive payload.
Flow D does not load CRM rows or publish org memory by itself.

                      ┌── Flow D (binding — first for ingress)
                      │
External ecosystem ───┼── Flow A ──► Governed Spine ──► projection invalidation
                      ├── Flow B ──► Knowledge / evidence ──┐
                      └── Flow C ──► Triage → continuity or promoted memory
                                                      │
                      Work → Capability → Govern → Hermes → Outcome
                                                      │
                                Re-ingest → Verify → Reconcile → Spine (loop)
```

---

## 6. Flow D — platform binding and control (definitive path)

**Purpose:** Who may ingest, connect, sync, and execute — not business records.

```text
One Access (Descope identity class)
  → authentication / session claims
  → tenant + workspace resolution
  → consent + entitlements
  → ConnectionBinding (host-owned credentials referenced, not copied)
  → policy + capability grants (eligible, not executable)
  → discovery catalog (what exists — not execution)
  → activation / compiled runtime binding
  → sync policy, health, observability
```

**Outputs:** armed routes, mapping profiles, capability eligibility, ingestion gates — not canonical Account/Deal rows alone.

---

## 7. Flow A — structured operational context (definitive path)

**Purpose:** Canonical entities, relationships, metrics, lifecycle — SSOT slice, not provider warehouse.

```text
Provider structured API / webhook / sync
  → Gateway (tenant gate, trace, rate limit)
  → Loader
  → Flow router → A
  → Normalizer (parse, validate, map)
  → Mapping plane (provider field → canonical field)
  → Identity + relationship resolution
  → Dedup / version / trust
  → Promotion staging
  → Governed Spine Writer
  → Canonical Business Context (Fortress / Postgres path)
  → Event / projection invalidation
  → Human + AI workbench refresh
```

**Schema branch (internal agents — propose only; not every chat line):**

```text
Discovery / sample records
  → Schema Generator: entities · relationships · events → proposals + confidence
  → Schema Orchestrator: compare · KPI/capability bind · breaking-change · review
  → Governance → activate or reject
```

**Repo anchors:** `services/pipeline`, `packages/spine-schema`, `packages/spine-schema-generator`, `services/schema-ai`, mapping plane migrations.

---

## 8. Flow B — unstructured context and evidence (definitive path)

**Purpose:** Comms, docs, artifacts — provenance preserved; embedding ≠ source.

```text
Email · Slack · meeting · PDF · attachment · transcript
  → Gateway / Loader
  → Flow router → B
  → Ingest → Parse → Classify → Extract → Enrich (provenance)
  → Route (knowledge vs evidence vs staging)
  → Govern → Promote
       object store        original bytes
       chunks + embeddings retrieval only
       KnowledgeRecord / EvidenceRecord + evidence_refs
  → Bridge to Flow A entities (links, not silent truth overwrite)
```

---

## 9. Linking — truth ↔ context

```text
Flow A entity (canonical)
  account_id · bridge keys · external_ids · source_links · provenance
        │
        ├─ entity resolution
        ├─ relationship graph
        └─ KPI / signal (when evidence supports)
        │
  evidence_refs · intelligence_evidence
        │
Flow B artifacts
        │
        ▼
Context projection (authorized assembly only)
  merges for role · Entity 360 · Twin context package
  does not overwrite structured record
Entity 360 only when binding, freshness, reconciliation exist — else explicit gap.
```

**Storage split:** structured → Spine canonical; unstructured → object store + chunks; **merge in projection engine** ([`docs/canon/FABRIC-STORAGE-COMPLETION-MATRIX.md`](../canon/FABRIC-STORAGE-COMPLETION-MATRIX.md)).

**Pipeline rule:** consequential canonical writes carry evidence links (`source_links`, `intelligence_evidence`) where the pipeline spec applies.

---

## 10. Flow C — session, brainstorming, triage, memory (definitive path)

**Purpose:** AI/session continuity and **candidates** for org memory — not direct canonical truth.

```text
AI chat / Twin / host Flow-C ingest
  → authorized capture (bounded operational sandbox)
  → Personal: Brainstorming Sessions (private by default; UI-DOCTRINE Personal boundary)
  → session log / optional handoff to Work
  → Triage Bot / Triage Agent
       classify · prioritize · enrich · route
       record / memory / task / decision candidates
       staging ONLY — triage is not canonical writer
  → person accepts, rejects, or redirects
  → Governance (allow · deny · require approval)
  → Pipeline memory-promoter → Governed Spine Writer when approved for org scope
       OR bounded AI Continuity Memory when not org-promoted
  → projection / index refresh → Twin and workbench consume governed result
```

**Doctrine (runtime invariant):**

```text
Triage classifies.
Governance decides.
The Pipeline promotes.
Spine owns organisational memory.
Twin consumes the governed result.
```

**Gateway routes (indicative):** `/api/v1/brainstorm`, `/api/v1/knowledge/triage`, cognitive memory triage → `services/intelligence`, `services/knowledge`.

**Not Flow C:** Schema Generator/Orchestrator serves connector/schema/mapping proposals (§7 schema branch), fed by discovery and structured samples.

---

## 11. Assembly — YAML, flows, and work surface

```text
EffectiveConfig
  + host_discovery_sha (proposals)
  + Spine canonical (Flow A)
  + Knowledge / evidence (Flow B)
  + AI continuity + staged candidates (Flow C)
        ↓
Capability resolver
  discovered ≠ authorized ≠ executable
        ↓
Projection Engine (sole composer — ADR-2026-09-04-12, ADR-2026-11-13-01)
        ↓
My Work · domain projections · Entity 360 · Twin context
        ↓
(Optional) Platform Activation Hub — readiness gaps, not a gate
```

---

## 12. Governed execution (person-initiated action)

```text
Projection readable · explainable · actionable
  freshness · provenance · approval flags
        ↓
Twin prepares proposal
        ↓
Person or policy grants scope
        ↓
Governance
        ↓
Capability fabric resolves route
  host-controlled → managed provider → IW-native fallback
        ↓
Hermes executes plan
        ↓
Owning host / provider performs action
        ↓
Source read-back · evidence
        ↓
Reconcile → Work update → both workbenches rehydrate → next work
```

Spine Fabric is the business-state hub. Gateway only routes. Governance stays the policy authority. The Workbench reads a projection, not a raw Spine table and not a provider API. After reconciliation, the canonical outbox emits `projection.updated` and the Projection Engine names the affected views. Approvals stay transactional commands. ADR-2026-11-13-01.

The Platform Console uses Vercel as an interaction quality bar only. Tenant, workspace, account, and work stay one shell. The Vercel team, project, and deployment model is not the SpineWorkspace architecture. ADR-2026-11-13-02.

The Learning Fabric ranks usefulness from verified Spine outcomes. It does not decide truth, permission, or execution, and it does not update neural weights on the request path. ADR-2026-11-13-03.

---

## 13. Repository boundaries (SpineInnovTech/spineworkspace-live)

| Tree | Role |
| --- | --- |
| **`apps/`** | Deployable surfaces: `web` (Human Workbench), `marketing`, `one-access`, `platform`, `activation`, `connector`, … |
| **`packages/`** | Contracts and shared logic: `config`, `config-fabric`, `workbench-config`, `spine-schema`, `capability`, `projection-engine`, … |
| **`services/`** | Runtime: `gateway`, `spine`, `pipeline`, `loader`, `govern`, `hermes`, `intelligence`, `knowledge`, `workbench`, … |
| **`config/`** | Product YAML bootstrap + fabric |
| **`docs/canonical/`** | Canon + ADRs (this file) |
| **`docs/canon/`** | Agent operating pack (flows, placement, step-by-step) |

Simplified deploy map:

```text
apps/marketing · one-access → identity + public entry
apps/web → Human Workbench
services/gateway · workbench · projection → edge BFF
services/spine · pipeline → canonical context
services/capability · govern · hermes → execution closure
```

Structural map only — see Phase-1 inventory and gap register for wire status.

---

## 14. Companion documents (same architecture, more detail)

| Document | Use |
| --- | --- |
| [`00-SPINEWORKSPACE-SPINEINNOVLABS-CANON.md`](00-SPINEWORKSPACE-SPINEINNOVLABS-CANON.md) | Constitutional product rule only |
| [`docs/canon/STEP-BY-STEP-OPERATING-MAP.md`](../canon/STEP-BY-STEP-OPERATING-MAP.md) | Steps 1–12 narrative + wire snapshot |
| [`docs/canon/FOUR-FLOWS-LINKING-AND-YAML-MAP.md`](../canon/FOUR-FLOWS-LINKING-AND-YAML-MAP.md) | YAML plane + flow diagrams |
| [`docs/canon/CONFIGURATION-PLACEMENT-AND-BOOT-ORDER.md`](../canon/CONFIGURATION-PLACEMENT-AND-BOOT-ORDER.md) | Boot order, precedence, audit |
| [`docs/canon/CONFIGURATION-FABRIC-DOCTRINE.md`](../canon/CONFIGURATION-FABRIC-DOCTRINE.md) | Bootstrap vs Discovery fabrics |
| [`docs/canon/RUNTIME_FLOWS.md`](../canon/RUNTIME_FLOWS.md) | Short product loop + pointers |
| [`08-SPINEWORKSPACE-FULL-UNIFIED-ASCII-ARCHITECTURE-MAP.md`](08-SPINEWORKSPACE-FULL-UNIFIED-ASCII-ARCHITECTURE-MAP.md) | Host entry, HCE, canvas, 16-stage loop (extends this file) |
| [`33-SPINE-NETWORK-MCP-CATALOG-MODEL.md`](33-SPINE-NETWORK-MCP-CATALOG-MODEL.md) | Five-graph MCP catalog model (69 families; 29 ratified today) |
| [`04-CANONICAL-END-TO-END-SPECIFICATION.md`](04-CANONICAL-END-TO-END-SPECIFICATION.md) | End-to-end spec |
| [`adr/ADR-2026-09-04-14-four-flow-durable-business-context-spine.md`](adr/ADR-2026-09-04-14-four-flow-durable-business-context-spine.md) | Four-flow ADR |
| [`adr/ADR-2026-10-06-01-configuration-fabric-declarative-manifests.md`](adr/ADR-2026-10-06-01-configuration-fabric-declarative-manifests.md) | Configuration fabric ADR |
| [`adr/ADR-2026-10-06-03-mandatory-full-architecture-map.md`](adr/ADR-2026-10-06-03-mandatory-full-architecture-map.md) | Mandatory read order for this map |

---

## 15. Agent mandatory read order (architecture slice)

After **`00-SPINEWORKSPACE-SPINEINNOVLABS-CANON.md`** (then [`docs/canon/README.md`](../canon/README.md) index):

1. **This file** (`07-FULL-ARCHITECTURE-ASCII-MAP-AND-FLOWS.md`)
2. [`08-SPINEWORKSPACE-FULL-UNIFIED-ASCII-ARCHITECTURE-MAP.md`](08-SPINEWORKSPACE-FULL-UNIFIED-ASCII-ARCHITECTURE-MAP.md) — host entry, HCE, 16-stage loop (optional depth after `07`)
3. [`docs/canon/STEP-BY-STEP-OPERATING-MAP.md`](../canon/STEP-BY-STEP-OPERATING-MAP.md)
4. [`docs/canon/CONFIGURATION-PLACEMENT-AND-BOOT-ORDER.md`](../canon/CONFIGURATION-PLACEMENT-AND-BOOT-ORDER.md)
5. [`docs/canon/RUNTIME_FLOWS.md`](../canon/RUNTIME_FLOWS.md)
6. Area-specific: `UI-DOCTRINE.md`, `SERVICE_AND_CAPABILITY_CATALOG.md`, contracts under `packages/`

---

## 16. Wire status vs target (evidence — update with releases)

The architecture in §1–§15 is **target and binding narrative**. Known gaps (point-in-time; refresh in evidence commits):

| Area | Target | Typical repo posture |
| --- | --- | --- |
| EffectiveConfig at Worker boot | Gateway or workbench loads pinned bundle; fail closed | Verified 2026-10-08 (G-22). Gateway `services/gateway/src/effective-config-boot.ts` loads the pinned bundle and fail-closes when `EFFECTIVE_CONFIG_AUTHORITY=compiled`. Workbench reads the assembled contract and does not compile it. |
| Lens doors + marketing alignment | `{lens}.spineworkspace.com` → My Work | Partial; marketing/host map may lag `dev` |
| Projections from fabric YAML | `Projection` / `Workbench` kinds | Partly `workbench-config` + TS lenses |
| Schema synthesis / schema-ai | Proposals through orchestrator | Partial deploy |
| Four-flow routers in pipeline | D before A/B/C in loader | Partial integration |

Do not weaken §1–§15 because wire status lags. Record proof in `docs/evidence/YYYY-MM-DD/` and update [`17-IMPLEMENTATION-ALIGNMENT-AND-GAP-REGISTER.md`](17-IMPLEMENTATION-ALIGNMENT-AND-GAP-REGISTER.md) (**G-22** for EffectiveConfig at Worker boot).

---

## 17. One-line summary

**YAML and EffectiveConfig boot first; lens and My Work read the contract; Flow D arms; A/B/C ingest; linking merges truth and evidence in projection; Flow C triages sessions into memory; capability executes through Govern and Hermes; reconcile returns truth to the Spine; workbenches rehydrate; repeat.**
