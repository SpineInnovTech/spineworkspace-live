# 🖥️ LEVEL 2: SYSTEM ARCHITECTURE (Technical Implementation)


> **SUPERSEDED (2026-08-31) — lineage only.** Authority lives in the Founder Canon: [`docs/canonical/00-SPINEWORKSPACE-INTEGRATEWISE-CANON.md`](../../../../../../docs/canonical/00-SPINEWORKSPACE-INTEGRATEWISE-CANON.md).
>
> This document predates the 2026-08-31 canon and still uses retired terminology. Known drift: **Twin Workbench** → **AI Workbench** (ADR-2026-08-31-01); **Twin Memory** / **Twin AI Memory** → **AI Continuity Memory** (ADR-2026-08-31-02); the two-word form "Spine Workspace" is forbidden. Content left unedited as lineage.
> **Purpose:** Map the product ontology to the actual technical implementation
> **Audience:** Engineers, Technical Architects, DevOps
> **Scope:** Services, data flow, infrastructure, execution paths

---

## 2.0 The 6-Layer Stack (From CANONICAL_ARCHITECTURE_V4.md)

```mermaid
flowchart TB
    subgraph LAYERS["6-Layer Stack"]
        direction TB
        
        L1[L1: Identity
        JWT, tenant isolation, RBAC, session management]
        
        L2[L2: Ingress
        Gateway routing, MCP protocol, SSE connections, webhook intake]
        
        L3[L3: Capability
        Capability registry, routing, governance pre-check, context assembly, execution]
        
        L4[L4: Continuity
        Spine (D1), memory, knowledge, context hydration]
        
        L5[L5: Governance
        Proposal lifecycle, HITL queue, approval, audit]
        
        L6[L6: Provider Fabric
        External API adapters, sync, writeback]
    end
    
    style L1 fill:#9f9,stroke:#333
    style L2 fill:#9f9,stroke:#333
    style L3 fill:#9f9,stroke:#333
    style L4 fill:#9f9,stroke:#333
    style L5 fill:#9f9,stroke:#333
    style L6 fill:#9f9,stroke:#333
```

**Communication Hierarchy (From CANONICAL_ARCHITECTURE_V4.md):**
1. In-process function call (same Worker/module)
2. Repository access (D1/KV/R2/DO)
3. Service binding (another Worker)
4. Queue (async, retries)
5. External HTTP (browser → Gateway, SaaS APIs, webhooks only)

---

## 2.1 The 19 Platform Planes → 6-Layer Mapping

```mermaid
flowchart TB
    subgraph PLANES["19 Platform Planes"]
        direction TB
        
        subgraph L1_PLANES["L1: Identity"]
            CM[Configuration Manager]
        end
        
        subgraph L2_PLANES["L2: Ingress"]
            IM[Integration Manager]
        end
        
        subgraph L3_PLANES["L3: Capability"]
            AB[Activation Bridge]
            CF[Capability Fabric]
            HER[Hermes]
            TWIN[Twin]
        end
        
        subgraph L4_PLANES["L4: Continuity"]
            PIPE[Pipeline]
            AS[Adaptive Spine]
            SC[Spine Cache]
            KNOW[Knowledge]
            BLOBS[Blobs]
            TM[Twin Memory]
            SL[Session Logs]
            TAL[Twin Audit Logs]
        end
        
        subgraph L5_PLANES["L5: Governance"]
            GE[Governance Engine]
        end
        
        subgraph L6_PLANES["L6: Provider Fabric"]
            SE[Sync Engine]
            CP[Continuity Pipeline]
        end
        
        subgraph CROSS["Cross-Cutting"]
            UWB[User Workbench]
        end
    end
    
    subgraph LAYERS2["6 Layers"]
        L1[L1: Identity]
        L2[L2: Ingress]
        L3[L3: Capability]
        L4[L4: Continuity]
        L5[L5: Governance]
        L6[L6: Provider Fabric]
    end
    
    CM --> L1
    IM --> L2
    AB & CF & HER & TWIN --> L3
    PIPE & AS & SC & KNOW & BLOBS & TM & SL & TAL --> L4
    GE --> L5
    SE & CP --> L6
    UWB --> L1 & L2 & L3 & L4 & L5
    
    style L1_PLANES fill:#9f9,stroke:#333
    style L2_PLANES fill:#9f9,stroke:#333
    style L3_PLANES fill:#9f9,stroke:#333
    style L4_PLANES fill:#9f9,stroke:#333
    style L5_PLANES fill:#9f9,stroke:#333
    style L6_PLANES fill:#9f9,stroke:#333
    style CROSS fill:#bbf,stroke:#333
```

---

## 2.2 The Service Topology (From END_TO_END_ARCHITECTURE.md)

```mermaid
flowchart TB
    subgraph EDGE[Edge Layer]
        GATEWAY[Gateway
        Router]
        PAGES[Pages
        SPA]
        KV[KV
        Cache]
        VECTORIZE[Vectorize
        Search]
    end
    
    subgraph WORKERS[Worker Services]
        AUTH[Auth Service
        JWT/RS256
        Tenant
        Session]
        
        WORKSPACE[Workspace Service
        Profile
        Projection
        Context Assembly]
        
        CONNECTOR[Connector Service
        Nango/MCP
        Hydration
        Scheduler]
        
        PIPELINE[Pipeline Service
        Normalizer
        8-Stage
        Sectorize]
        
        TWIN[Twin Service
        AI SDK
        MCP Router
        Context Retrieval]
        
        MEMORY[Memory Service
        Promotion Scoring
        Continuity Scope]
        
        GOVERN[Governance Service
        Proposals
        HITL
        Policies
        Audit]
        
        EXEC[Execution Service
        Playbook Handoff
        Run
        Audit]
    end
    
    subgraph DO[Durable Objects]
        USER_DO[User DO
        Identity
        Preferences
        Continuity]
        
        TENANT_DO[Tenant DO
        Spine Config
        Connectors
        Schema]
        
        SESSION_DO[Session DO
        Chat State
        Tool Calls
        Memory]
        
        WORKFLOW_DO[Workflow DO
        HITL State
        Proposal
        Progress]
    end
    
    subgraph QUEUES[Queues]
        PP[Pipeline Process
        Raw payload → Normalizer]
        MP[Memory Promote
        Spine entity → Score → Memory]
        CS[Connector Sync
        Schedule → Hydration job]
        PR[Proposal Review
        Human approval → Execute/Reject]
        ER[Execution Run
        Approved → Playbook run]
        OF[Outcome Feedback
        Result → Memory update]
    end
    
    subgraph D1[D1 Database]
        TD[Tenant Spine Config]
        DD[Decide Data
        Strategy & Commitments]
        BD[Build Data
        Work & Artifacts]
        GD[Grow Data
        Revenue & Customers]
        RD[Run Data
        Operations]
        CD[Cross Data
        Signals, Episodes, Learnings]
    end
    
    GATEWAY --> AUTH
    GATEWAY --> WORKSPACE
    GATEWAY --> TWIN
    GATEWAY --> GOVERN
    GATEWAY --> EXEC
    GATEWAY --> MEMORY
    
    AUTH --> USER_DO
    WORKSPACE --> TENANT_DO
    TWIN --> SESSION_DO
    GOVERN --> WORKFLOW_DO
    
    CONNECTOR --> PP
    PIPELINE --> PP
    PIPELINE --> MP
    PIPELINE --> D1
    
    PP --> PIPELINE
    MP --> MEMORY
    CS --> CONNECTOR
    PR --> GOVERN
    ER --> EXEC
    OF --> MEMORY
    
    style EDGE fill:#9f9,stroke:#333
    style WORKERS fill:#9f9,stroke:#333
    style DO fill:#bbf,stroke:#333
    style QUEUES fill:#ff9,stroke:#333
    style D1 fill:#f96,stroke:#333
```

---

## 2.3 The Monorepo Structure (From END_TO_END_ARCHITECTURE.md)

```mermaid
flowchart TB
    subgraph ROOT[integratewise-live/]
        subgraph APPS[apps/]
            WEB[web/
            Next.js SPA]
            GATEWAY[gateway/
            Cloudflare Worker]
            MARKETING[marketing/
            Marketing site]
        end
        
        subgraph SERVICES[services/]
            AUTH[auth/
            JWT, session, tenant context]
            WORKSPACE[workspace/
            Profile, projection, context assembly]
            CONNECTOR[connector-sync/
            Nango, MCP, hydration scheduler]
            PIPELINE[pipeline/
            8-stage normalizer, sectorize]
            TWIN[twin/
            AI SDK, MCP router, context retrieval]
            MEMORY[memory/
            Promotion scoring, continuity scope]
            GOVERN[governance/
            Proposals, HITL, policies, audit]
            EXEC[execution/
            Playbook handoff, run, audit]
        end
        
        subgraph PACKAGES[packages/]
            SPINE_MODEL[spine-model/
            Canonical entities, domain routing]
            PROJECTION_MODEL[projection-model/
            Context assembly, 6 dimensions]
            DESIGN_TOKENS[design-tokens/
            Color, typography, spacing]
            SHARED_TYPES[shared-types/
            Cross-service TypeScript contracts]
        end
        
        subgraph INFRA[infra/]
            WRANGLER[wrangler/
            Per-service configs]
            MIGRATIONS[migrations/
            D1 schema migrations]
            SEEDS[seeds/
            Development seed data]
        end
        
        DOCS[docs/
        Constitutional docs]
    end
    
    style APPS fill:#9f9,stroke:#333
    style SERVICES fill:#9f9,stroke:#333
    style PACKAGES fill:#bbf,stroke:#333
    style INFRA fill:#ff9,stroke:#333
    style DOCS fill:#f96,stroke:#333
```

---

## 2.4 The Spine Model (From SPINE_MODEL.md)

```mermaid
flowchart TB
    subgraph SPINE_COMPONENTS["The Spine"]
        direction TB
        
        subgraph ENTITIES[2.1 ENTITIES]
            CE[Canonical records
            One Person, One Account...]
            RT[18 core traits]
            R7[7 canonical resource types]
        end
        
        subgraph RELATIONSHIPS[2.2 RELATIONSHIPS]
            GRAPH[The graph that connects entities
            Exists nowhere else]
        end
        
        subgraph SIGNALS[2.3 SIGNALS]
            CHANGE[change → Think → HITL → Act → signal → loop]
        end
        
        subgraph MEMORY[2.4 MEMORY]
            CM[conversational_memory]
            OM[org_memory]
            PM[personal_memory]
        end
    end
    
    subgraph PHYSICAL[Physical Partitions]
        DD[decide_data
        strategy & commitments]
        BD[build_data
        work & artifacts]
        GD[grow_data
        revenue & customers]
        RD[run_data
        operations]
        CD[cross_data
        signals, episodes, learnings]
    end
    
    ENTITIES --> |stored in| PHYSICAL
    RELATIONSHIPS --> |stored in| PHYSICAL
    SIGNALS --> |stored in| PHYSICAL
    MEMORY --> |stored in| PHYSICAL
    
    style SPINE_COMPONENTS fill:#bbf,stroke:#333
    style PHYSICAL fill:#f96,stroke:#333
```

**The Fortress (Write Path):**
```mermaid
flowchart LR
    CONNECTOR[Connector / Webhook / MCP / API] --> |S1 Connectivity| LOADER[Loader]
    LOADER --> |S2 Loader| NORMALIZER[Normalizer]
    NORMALIZER --> |S3 Normalizer| ER[Entity Resolution]
    ER --> |S4 Entity Resolution| PIPELINE[Pipeline (Spine Writer)]
    PIPELINE --> |writes| D1[D1 domain partitions]
    D1 --> |KV hot cache| KV[KV Cache]
    D1 --> |AI Search index| AISEARCH[AI Search]
    
    style CONNECTOR fill:#9f9,stroke:#333
    style LOADER fill:#9f9,stroke:#333
    style NORMALIZER fill:#9f9,stroke:#333
    style ER fill:#9f9,stroke:#333
    style PIPELINE fill:#bbf,stroke:#333
    style D1 fill:#f96,stroke:#333
    style KV fill:#ff9,stroke:#333
    style AISEARCH fill:#ff9,stroke:#333
```

**Projections (Read Path):**
```mermaid
flowchart TB
    D1[Spine (D1 partitions)] --> |/api/v1/workspace/*| WS[workspace-spine.ts]
    D1 --> |/api/v1/pipeline/entities[...]| PIPE[spine/index.ts]
    D1 --> |Entity 360| EA[entity360-assembler.ts]
    D1 --> |Signals| SA[signal-analyzer.ts]
    D1 --> |Memory / Knowledge| MK[continuity / knowledge]
    
    WS --> L1[L1 User Workbench]
    PIPE --> GRIDS[grids, counts, batches]
    EA --> L2[L2 Intelligence Overlay]
    SA --> L5[L5 Operations Workbench]
    MK --> L3[L3 Twin] & L4[L4 Knowledge Workbench]
    
    style D1 fill:#f96,stroke:#333
    style WS fill:#bbf,stroke:#333
    style PIPE fill:#bbf,stroke:#333
    style EA fill:#bbf,stroke:#333
    style SA fill:#bbf,stroke:#333
    style MK fill:#bbf,stroke:#333
```

---

## 2.5 The Twin Constitution (From TWIN_CONSTITUTION.md)

```mermaid
flowchart TB
    subgraph TWIN_DEFINITION["The Twin"]
        TD[The Twin is the silent cognitive partner inside the Adaptive Workbench]
        
        TD --> O[Observes]
        TD --> O2[Orients]
        TD --> D[Decides]
        TD --> P[Proposes]
        
        TD --> |does NOT| CHAT[Chat]
        TD --> |does NOT| IMPER[Impersonate execution]
    end
    
    subgraph OODA[OODA Loop]
        O --> O2
        O2 --> D
        D --> P
    end
    
    subgraph CONTROLS["Twin Controls"]
        STORE[Store
        Capture truth - notes, decisions, evidence]
        ASK[Ask
        Query focused context - no chat]
        ASSIGN[Assign
        Delegate cognitive work - research, draft, analyze]
        APPROVE[Approve
        Authorize gated execution - mint token, trigger execution]
    end
    
    subgraph MEMORY_LAYERS["Memory Layers"]
        UM[User Memory
        Personal, Private]
        WM[Work Memory
        Role, Role-governed]
        OM[Org Memory
        Organization, Founder approval required]
        TM[Twin Memory
        System, System]
        CM[Connector Memory
        Source, Source-governed]
        KM[Knowledge Memory
        Curated, Curator approval]
    end
    
    OODA --> CONTROLS
    TWIN_DEFINITION --> MEMORY_LAYERS
    
    style TWIN_DEFINITION fill:#bbf,stroke:#333
    style OODA fill:#bbf,stroke:#333
    style CONTROLS fill:#9f9,stroke:#333
    style MEMORY_LAYERS fill:#9f9,stroke:#333
```

**Proposal Grammar:**
```mermaid
flowchart TB
    subgraph PROPOSAL["TwinProposal"]
        ID["id: string"]
        CONF["confidence: number"]
        EVID["evidence: Evidence[]"]
        ACTION["action: CapabilityId"]
        INPUT["input: Record<string, unknown>"]
        ROLLBACK["rollback: string"]
        GOV["governance: GovernanceToken"]
    end
    
    style PROPOSAL fill:#bbf,stroke:#333
```

---

## 2.6 The Workbench Doctrine (From WORKBENCH_DOCTRINE.md)

```mermaid
flowchart TB
    subgraph DOCTRINE["Core Doctrine"]
        TYO[Truth you own]
        AIR[AI you rent]
        AIB[Approval in between]
    end
    
    subgraph FLOWS["Product Grammar"]
        CL[CONTEXT LENS]
        EC[ENTITY COLLECTION]
        E360[ENTITY 360]
        ACT[ACTIVITY]
        CI[CONTEXTUAL INTELLIGENCE]
        ACTION[ACTION]
        GOV[GOVERNANCE WHEN REQUIRED]
        ES[EXECUTION STATE]
        CONT[CONTINUITY]
    end
    
    subgraph BUTTONS["The Four-Button OODA Grammar"]
        SIS[Store in Spine
        OBSERVE - Capture truth]
        AYT[Ask Your Twin
        ORIENT - Understand context]
        AYT2[Assign Your Twin
        DECIDE - Delegate intent]
        ATA[Approve Twin's Action
        ACT - Govern execution]
    end
    
    DOCTRINE --> FLOWS
    FLOWS --> BUTTONS
    
    style DOCTRINE fill:#ff9,stroke:#333
    style FLOWS fill:#f96,stroke:#333
    style BUTTONS fill:#9f9,stroke:#333
```

**The Critical Authority Boundary:**
```mermaid
flowchart TB
    STORE[STORE] --> |User →| SPINE[Spine]
    ASK[ASK] --> |Spine + Context →| TWIN[Twin] --> |Insight| USER[User]
    ASSIGN[ASSIGN] --> |User →| TWIN2[Twin] --> |Proposal| USER2[User]
    APPROVE[APPROVE] --> |Human →| GOV[Governance] --> |Hermes| CAP[Capability]
    
    style STORE fill:#9f9,stroke:#333
    style ASK fill:#9f9,stroke:#333
    style ASSIGN fill:#9f9,stroke:#333
    style APPROVE fill:#9f9,stroke:#333
```

---

## 2.7 The Capability Fabric (From CAPABILITY_FABRIC.md)

```mermaid
flowchart TB
    subgraph CF["Capability Fabric"]
        CFD[Resolves:
        What can be done?
        Who can do it?
        Under what conditions?
        Which implementation is available?
        What authority is required?
        What evidence is required?
        What execution path is appropriate?]
    end
    
    subgraph COMPONENTS["Components"]
        CR[Capability Registry]
        IR[Implementation Resolver]
        AR[Authority Resolver]
        ER[Evidence Requirements]
        EP[Execution Path Selector]
    end
    
    CF --> CR
    CF --> IR
    CF --> AR
    CF --> ER
    CF --> EP
    
    subgraph CAPABILITY["Capability ≠ Implementation"]
        CAP[Capability
        e.g., retry_payment]
        
        subgraph IMPLEMENTATIONS["Implementations"]
            API[API: stripe.retry_payment]
            MCP[MCP: stripe-mcp.retry]
            WT[Workflow: custom_retry_flow]
            ST[Spine Tool: governed_retry]
        end
    end
    
    CAP --> API
    CAP --> MCP
    CAP --> WT
    CAP --> ST
    
    style CF fill:#bbf,stroke:#333
    style COMPONENTS fill:#9f9,stroke:#333
    style CAPABILITY fill:#f96,stroke:#333
```

---

## 2.8 The Execution Fabric

```mermaid
flowchart TB
    subgraph EF["Execution Fabric"]
        EFD[Answers: How does approved work actually get performed?]
    end
    
    subgraph COMPONENTS["Components"]
        AGENTS[Agents]
        TOOLS[Tools]
        APIs[APIs]
        MCP2[MCP]
        WORKFLOWS[Workflows]
        CONNECTORS[Connectors]
        EXTERNAL[External Systems]
        SCHEDULERS[Schedulers]
        QUEUES2[Queues]
        DE[Durable Execution]
    end
    
    EF --> COMPONENTS
    
    subgraph EXECUTION_FLOW["Execution Flow"]
        APPROVED[Approved Work] --> AGENT[Agent Selected]
        AGENT --> TOOL[Tool/Capability Selected]
        TOOL --> EXEC[Execute]
        EXEC --> RECEIPT[Receipt Generated]
        RECEIPT --> VERIFY[Verify]
        VERIFY --> RECON[Reconcile]
        RECON --> OUTCOME[Outcome]
    end
    
    style EF fill:#bbf,stroke:#333
    style COMPONENTS fill:#9f9,stroke:#333
    style EXECUTION_FLOW fill:#9f9,stroke:#333
```

---

## Summary: Level 2 Deliverables

✅ **6-Layer Stack** (Identity, Ingress, Capability, Continuity, Governance, Provider Fabric)  
✅ **19 Planes → 6 Layers Mapping** (Detailed cross-reference)  
✅ **Service Topology** (Edge, Workers, Durable Objects, Queues, D1)  
✅ **Monorepo Structure** (Apps, Services, Packages, Infra, Docs)  
✅ **Spine Model** (Entities, Relationships, Signals, Memory + Physical Partitions)  
✅ **The Fortress** (Write Path: Connector → Loader → Normalizer → Entity Resolution → Pipeline → D1)  
✅ **Projections** (Read Path: D1 → Various Services → Workbenches)  
✅ **Twin Constitution** (OODA Loop, Controls, Memory Layers, Proposal Grammar)  
✅ **Workbench Doctrine** (Core Doctrine, Product Grammar, Four-Button OODA, Authority Boundary)  
✅ **Capability Fabric** (Resolves what/who/under what conditions/which implementation/authority/evidence/execution path)  
✅ **Execution Fabric** (Agents, Tools, APIs, MCP, Workflows, Connectors, Schedulers, Queues, Durable Execution)  

**Next:** [Level 3: Data Flow Diagrams](./03_DATA_FLOW.md)
