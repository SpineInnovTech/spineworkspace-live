# 🔍 LEVEL 4: COMPONENT DEEP DIVES (Detailed Breakdowns)


> **SUPERSEDED (2026-08-31) — lineage only.** Authority lives in the Founder Canon: [`docs/canonical/00-SPINEWORKSPACE-INTEGRATEWISE-CANON.md`](../../../../../../docs/canonical/00-SPINEWORKSPACE-INTEGRATEWISE-CANON.md).
>
> This document predates the 2026-08-31 canon and still uses retired terminology. Known drift: **Twin Workbench** → **AI Workbench** (ADR-2026-08-31-01); **Twin Memory** / **Twin AI Memory** → **AI Continuity Memory** (ADR-2026-08-31-02); the two-word form "Spine Workspace" is forbidden. Content left unedited as lineage.
> **Purpose:** Deep dive into each major component with its internal structure
> **Audience:** Senior Engineers, Component Owners, Technical Leads
> **Scope:** Spine, Twin, Workbench, Capability Fabric, Governance, Execution, Connectivity

---

## 4.0 The Complete Architecture (From Your Ontology #97)

```mermaid
flowchart TB
    subgraph COMPLETE_ARCH["The Complete Architecture"]
        BUSINESS[BUSINESS] --> G_O[GOALS / OBJECTIVES]
        G_O --> OUTCOMES[OUTCOMES]
        OUTCOMES --> WORK[WORK]
        WORK --> WG[WORK GRAPH]
        
        WG --> HUMAN[HUMAN] & TWIN[TWIN] & SYSTEM[SYSTEM]
        HUMAN & TWIN & SYSTEM --> SC[SHARED CONTEXT]
        SC --> SPINE[SPINE]
        
        SPINE --> MEMORY[MEMORY] & CURRENT_STATE[CURRENT STATE] & EVENTS[EVENTS]
        MEMORY & CURRENT_STATE & EVENTS --> CA[CONTEXT ASSEMBLY]
        CA --> TWIN2[TWIN]
        
        TWIN2 --> TRIAGE[TRIAGE] & ALLOCATION[ALLOCATION] & REASONING[REASONING]
        TRIAGE & ALLOCATION & REASONING --> WA[WORK ALLOCATION]
        
        WA --> HUMAN2[HUMAN] & AI[AI] & SYSTEM2[SYSTEM]
        AI --> AGENTS[AGENTS]
        
        HUMAN2 & AI & SYSTEM2 --> GG[GOVERNANCE GATE]
        GG --> CF[CAPABILITY FABRIC]
        CF --> EF[EXECUTION FABRIC]
        EF --> API[API] & MCP[MCP] & ST[SPINE TOOL]
        API & MCP & ST --> EXTERNAL[EXTERNAL SYSTEMS]
        
        EXTERNAL --> RECEIPT[RECEIPT]
        RECEIPT --> VERIFICATION[VERIFICATION]
        VERIFICATION --> RECONCILIATION[RECONCILIATION]
        RECONCILIATION --> SPINE
    end
    
    style COMPLETE_ARCH fill:#f96,stroke:#333
```

---

## 4.1 Spine Deep Dive

### 4.1.1 Spine Structure (From SPINE_MODEL.md)

```mermaid
flowchart TB
    subgraph SPINE_STRUCTURE["Spine Structure"]
        direction TB
        
        subgraph FOUR_PIECES["The Four Founding Pieces (August 2025 - Immutable)"]
            LOADER[LOADER
            Universal intake membrane. MCP-native. Tracks provenance. Never reasons.]
            NORMALIZER[NORMALIZER
            Eight-stage cognitive pipeline (LLM-in-the-loop at stages 2,3,4,6).
            Output = MCP tool calls, not JSON blobs.
            Normalization paid ONCE per entity.]
            SPINE[SPINE
            Context substrate across all connected tools (THIS DOCUMENT).]
            TRAIT_RESOURCE[TRAIT + RESOURCE TYPE
            18 core traits, 7 canonical resource types.
            Identity by nature, not label.]
        end
        
        SPINE --> |owns| ENTITIES[2.1 ENTITIES
        Canonical records (one Person, one Account…) resolved across all tools.]
        SPINE --> |owns| RELATIONSHIPS[2.2 RELATIONSHIPS
        The graph that connects entities (exists nowhere else).]
        SPINE --> |owns| SIGNALS[2.3 SIGNALS
        change → Think → HITL → Act → signal → loop.]
        SPINE --> |owns| MEMORY[2.4 MEMORY
        conversational_memory · org_memory · personal_memory (continuity layer).]
    end
    
    style FOUR_PIECES fill:#ff9,stroke:#333
    style SPINE_STRUCTURE fill:#bbf,stroke:#333
```

### 4.1.2 The Fortress (Write Path)

```mermaid
flowchart LR
    subgraph FORTRESS["The Fortress (100% Cloudflare)"]
        CONNECTOR[Connector / Webhook / MCP / API] --> S1[S1 Connectivity]
        S1 --> S2[S2 Loader]
        S2 --> S3[S3 Normalizer]
        S3 --> S4[S4 Entity Resolution]
        S4 --> PIPELINE[Pipeline (Spine Writer)]
        PIPELINE --> D1[D1 domain partitions
        decide_data · build_data · grow_data · run_data · cross_data]
        D1 --> KV[KV hot cache
        TTL 60-300s]
        D1 --> AISEARCH[AI Search index]
    end
    
    subgraph RULES["Rules"]
        R1[Pipeline = ONLY writer to canonical partitions]
        R2[Twin = READ-ONLY to Spine]
        R3[Memory writes go via continuity pipeline only]
        R4[Every Spine access is audit-logged]
    end
    
    style FORTRESS fill:#bbf,stroke:#333
    style RULES fill:#f96,stroke:#333
```

### 4.1.3 Projections (Read Path)

```mermaid
flowchart TB
    subgraph PROJECTIONS["Projections (Read Path)"]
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
    end
    
    subgraph PRINCIPLE["Principle"]
        P[A projection is a _view_, computed from the Spine.
        If a surface needs data, it asks the Spine for a projection —
        it never gets its own store.]
    end
    
    style PROJECTIONS fill:#bbf,stroke:#333
    style PRINCIPLE fill:#ff9,stroke:#333
```

### 4.1.4 The Moat (From SPINE_MODEL.md)

```mermaid
graph TD
    subgraph MOAT["The Moat"]
        N[N tools × M tools integrations → N + M
        (each tool speaks to the Spine once)]
        
        NORMALIZATION[NORMALIZATION
        Paid once per entity]
        
        ERG[Entity resolution + the relationship graph + the signal loop
        Exist in the Spine, not in any single tool]
        
        OTHER[Other AIs/tools (Claude, ChatGPT, Cursor, Perplexity)
        Integrate via MCP/AI-provider/Nango/API
        Become surfaces onto the Spine
        Are NOT the product runtime]
    end
    
    style MOAT fill:#9f9,stroke:#333
```

---

## 4.2 Twin Deep Dive

### 4.2.1 Twin Definition (From TWIN_CONSTITUTION.md)

```mermaid
flowchart TB
    subgraph TWIN_DEFINITION["The Twin"]
        TD[The Twin is the silent cognitive partner inside the Adaptive Workbench]
        
        subgraph RULES["Core Rules"]
            R1[Twin is always context-bound to the focused entity, view, or department.]
            R2[Twin never writes canonical state without governance approval.]
            R3[Twin proposals are immutable once emitted.]
            R4[Twin output is never mixed into Spine entities.]
            R5[Twin memory has distinct layers: User, Work, Org, Connector, Knowledge.]
        end
        
        TD --> RULES
    end
    
    style TWIN_DEFINITION fill:#bbf,stroke:#333
    style RULES fill:#f96,stroke:#333
```

### 4.2.2 OODA Loop with Controls

```mermaid
flowchart TB
    subgraph OODA[OODA Loop]
        O[Observe] --> O2[Orient]
        O2 --> D[Decide]
        D --> A[Act → Proposal]
    end
    
    subgraph CONTROLS["Twin Controls"]
        STORE[Store
        Capture truth — notes, decisions, evidence]
        ASK[Ask
        Query focused context — no chat]
        ASSIGN[Assign
        Delegate cognitive work — research, draft, analyze]
        APPROVE[Approve
        Authorize gated execution — mint token, trigger execution]
    end
    
    subgraph MAPPING["OODA to Controls"]
        O --> STORE
        O2 --> ASK
        D --> ASSIGN
        A --> APPROVE
    end
    
    style OODA fill:#bbf,stroke:#333
    style CONTROLS fill:#9f9,stroke:#333
```

### 4.2.3 Memory Layers

```mermaid
flowchart TB
    subgraph MEMORY_LAYERS["Memory Layers"]
        direction TB
        
        UM[User Memory
        Scope: Personal
        Governance: Private]
        
        WM[Work Memory
        Scope: Role
        Governance: Role-governed]
        
        OM[Org Memory
        Scope: Organization
        Governance: Founder approval required]
        
        TM[Twin Memory
        Scope: System
        Governance: System]
        
        CM[Connector Memory
        Scope: Source
        Governance: Source-governed]
        
        KM[Knowledge Memory
        Scope: Curated
        Governance: Curator approval]
    end
    
    style MEMORY_LAYERS fill:#9f9,stroke:#333
```

### 4.2.4 Twin Capabilities

```mermaid
flowchart TB
    subgraph CAPABILITIES["Twin Capabilities"]
        direction TB
        OBS[Observe]
        UND[Understand]
        CTX[Contextualize]
        ORI[Orient]
        TRI[Triage]
        REAS[Reason]
        ALLOC[Allocate]
        REC[Recommend]
        ASK2[Ask]
        DELEG[Delegate]
        COORD[Coordinate]
        EXEC[Execute]
        VERIF[Verify]
        REP[Report]
        LEARN[Learn]
        ADAPT[Adapt]
    end
    
    subgraph NOTE["Note"]
        N[Authority remains governed
        (per invariant #2: Capability ≠ Authority)]
    end
    
    style CAPABILITIES fill:#bbf,stroke:#333
    style NOTE fill:#f96,stroke:#333
```

---

## 4.3 Workbench Deep Dive

### 4.3.1 Workbench Doctrine (From WORKBENCH_DOCTRINE.md)

```mermaid
flowchart TB
    subgraph DOCTRINE["Workbench Doctrine"]
        CORE[Truth you own. AI you rent. Approval in between.]
        
        subgraph PRINCIPLES["Constitutional Principles"]
            P1[The human product is L1.]
            P2[Every projection is a projection.]
            P3[No projection owns canonical truth.]
            P4[Every projection consumes governed context.]
            P5[Context Lenses share one Adaptive Spine.]
            P6[Governance protects all projections equally.]
            P7[Applications remain replaceable; the Work remains consistent.]
            P8[The OODA Grammar (Store → Ask → Assign → Approve) is universal across every Workbench.]
        end
    end
    
    style DOCTRINE fill:#ff9,stroke:#333
    style PRINCIPLES fill:#f96,stroke:#333
```

### 4.3.2 The Four-Button OODA Grammar

```mermaid
flowchart TB
    subgraph BUTTONS["The Four Canonical Buttons"]
        SIS[Store in Spine
        OBSERVE - Capture truth]
        AYT[Ask Your Twin
        ORIENT - Understand context]
        AYT2[Assign Your Twin
        DECIDE - Delegate intent]
        ATA[Approve Twin's Action
        ACT - Govern execution]
    end
    
    subgraph OODA_MAPPING["OODA Mapping"]
        SIS --> OBSERVE[Observe]
        AYT --> ORIENT[Orient]
        AYT2 --> DECIDE[Decide]
        ATA --> ACT[Act]
    end
    
    subgraph MEANING["System Meaning"]
        SIS --> |Persist context, evidence, decision, note, or artifact into canonical Digital Memory.| SPINE[Spine]
        AYT --> |Query the Twin using current workspace + Continuity Bridge + Spine context.| TWIN[Twin]
        AYT2 --> |Give the Twin an objective to plan, reason, draft, or prepare an action.| PROPOSAL[Proposal]
        ATA --> |Human approval authorizes Hermes / capability execution. Twin never gets a direct Act button.| GOVERNANCE[Governance → Hermes → Capability]
    end
    
    style BUTTONS fill:#9f9,stroke:#333
    style OODA_MAPPING fill:#bbf,stroke:#333
    style MEANING fill:#f96,stroke:#333
```

### 4.3.3 Workbench UI Structure

```mermaid
flowchart TB
    subgraph WORKBENCH_UI["Workbench UI"]
        HEADER[Header
        Account Success · Acme Corp
        Context: Renewal · Q3 · At Risk]
        
        WORKBENCH[Workbench Area]
        
        subgraph BUTTONS_AREA["Button Area"]
            SIS[Store in Spine]
            AYT[Ask Your Twin]
            AYT2[Assign Your Twin]
            ATA[Approve Twin's Action]
        end
        
        FOOTER[OODA · Observe · Orient · Decide · Act]
    end
    
    subgraph TWIN_PROJECTION["Twin Projection Example"]
        TITLE[Payment Failure #12345]
        STATE[Current State: Failed ($5,000) | Overdue: 7 days]
        WHY[Why: Insufficient funds (Stripe event: ev_123)]
        
        TWIN_ANALYSIS[TWIN ANALYSIS:]
        EVIDENCE[├── Evidence: Stripe response, CRM notes]
        RISK[├── Risk: Retry may trigger duplicate auth hold]
        OPTIONS[└── Options:
            1. Retry payment (AI: 80% confidence)
            2. Contact customer (Human: Required for >$1K)
            3. Escalate to finance (Human: Manager approval needed)]
        
        DECISION[DECISION POINT:
        [Approve Retry] [Contact Customer] [Escalate]]
    end
    
    style WORKBENCH_UI fill:#9f9,stroke:#333
    style TWIN_PROJECTION fill:#bbf,stroke:#333
```

---

## 4.4 Capability Fabric Deep Dive

### 4.4.1 Capability vs Implementation (From Your Ontology #42-#43)

```mermaid
flowchart TB
    subgraph CAPABILITY_DEFINITION["Capability Definition"]
        CAP[Capability
        What can be done
        e.g., retry_payment]
    end
    
    subgraph IMPLEMENTATIONS["Implementations"]
        direction TB
        API[API
        stripe.retry_payment]
        MCP[MCP
        stripe-mcp.retry]
        WORKFLOW[Workflow
        custom_retry_flow]
        SPINE_TOOL[Spine Tool
        governed_retry]
        AGENT[Agent
        payment-retry-agent]
        ADK[ADK
        retry-payment-adk]
    end
    
    CAP --> API
    CAP --> MCP
    CAP --> WORKFLOW
    CAP --> SPINE_TOOL
    CAP --> AGENT
    CAP --> ADK
    
    subgraph RULE["Critical Pattern"]
        R[Capability ≠ Implementation
        Capability defines WHAT
        Implementation defines HOW]
    end
    
    style CAPABILITY_DEFINITION fill:#f96,stroke:#333
    style IMPLEMENTATIONS fill:#9f9,stroke:#333
    style RULE fill:#ff9,stroke:#333
```

### 4.4.2 Capability Fabric Components

```mermaid
flowchart TB
    subgraph CAPABILITY_FABRIC["Capability Fabric"]
        CF[Resolves:
        What can be done?
        Who can do it?
        Under what conditions?
        Which implementation is available?
        What authority is required?
        What evidence is required?
        What execution path is appropriate?]
    end
    
    subgraph COMPONENTS["Components"]
        CR[Capability Registry
        Catalog of all capabilities]
        IR[Implementation Resolver
        Maps capability to implementation]
        AR[Authority Resolver
        Checks who has authority]
        ER[Evidence Requirements
        Defines what evidence is needed]
        EP[Execution Path Selector
        Chooses the right path]
        CG[Context Generator
        Assembles context for execution]
    end
    
    CF --> CR
    CF --> IR
    CF --> AR
    CF --> ER
    CF --> EP
    CF --> CG
    
    style CAPABILITY_FABRIC fill:#bbf,stroke:#333
    style COMPONENTS fill:#9f9,stroke:#333
```

---

## 4.5 Governance Deep Dive

### 4.5.1 Governance Model (From PLANE_LAYER_CROSS_REFERENCE.md)

```mermaid
flowchart TB
    subgraph LAYERED_GOVERNANCE["Layered Governance Model"]
        GE[GOVERNANCE ENGINE]
        
        GE --> AUTH_GOV[ AUTHORITY
        GOVERNANCE
        Who can do what
        under what policy]
        GE --> CONF_GOV[ CONFIDENCE
        GOVERNANCE
        How sure is the
        system about
        this proposal?]
        GE --> EVID_GOV[ EVIDENCE
        GOVERNANCE
        What proof exists
        for this action?]
        
        AUTH_GOV & CONF_GOV & EVID_GOV --> UNIFIED[UNIFIED OUTCOME]
        
        UNIFIED --> ALLOW[ALLOW]
        UNIFIED --> DENY[DENY]
        UNIFIED --> REQUIRE[REQUIRE APPROVAL]
    end
    
    subgraph RESOLUTION_RULES["Resolution Rules"]
        RR1[1. Authority gates capability access (RBAC × policy × scope)]
        RR2[2. Confidence gates auto-approval (≥0.85 auto, 0.70–0.85 HITL, <0.70 discard)]
        RR3[3. Evidence gates audit trail (every action logged with intent + evidence + outcome)]
        RR4[4. When authority allows but confidence is low → REQUIRE APPROVAL]
        RR5[5. When authority denies → DENY (regardless of confidence)]
        RR6[6. When confidence is high but authority is missing → REQUIRE APPROVAL]
        RR7[7. When both authority and confidence are satisfied → ALLOW]
    end
    
    style LAYERED_GOVERNANCE fill:#f96,stroke:#333
    style RESOLUTION_RULES fill:#ff9,stroke:#333
```

### 4.5.2 Governance Components

```mermaid
flowchart TB
    subgraph GOVERNANCE_COMPONENTS["Governance Components"]
        ID[Identity
        Who is the actor?]
        PERM[Permission
        Is this actor technically allowed?]
        AUTH[Authority
        Does this actor have organizational rights?]
        POL[Policy
        What are the rules?]
        RISK[Risk
        What's the impact?]
        APPR[Approval
        Human or authorized actor grants permission]
        REJ[Rejection
        Decline the proposal]
        EVID[Evidence
        Proof supporting the action]
        AUDIT[Audit
        Track who did what, when, why]
        ACC[Accountability
        Who is responsible?]
    end
    
    style GOVERNANCE_COMPONENTS fill:#f96,stroke:#333
```

---

## 4.6 Execution Fabric Deep Dive

### 4.6.1 Execution Flow

```mermaid
flowchart TB
    subgraph EXECUTION_FLOW["Execution Flow"]
        APPROVED[Approved Proposal] --> AGENT_SELECT[Agent Selected]
        AGENT_SELECT --> CAP_RESOLVE[Capability Resolved]
        CAP_RESOLVE --> IMP_SELECT[Implementation Selected]
        IMP_SELECT --> CTX_ASSEMBLE[Context Assembled]
        CTX_ASSEMBLE --> AUTH_CHECK[Authority Checked]
        AUTH_CHECK --> EXECUTE[Execute]
        EXECUTE --> RECEIPT[Receipt Generated]
        RECEIPT --> VERIFY[Verify]
        VERIFY --> RECONCILE[Reconcile]
        RECONCILE --> OUTCOME[Outcome]
    end
    
    subgraph EXECUTION_COMPONENTS["Execution Components"]
        AGENTS[Agents
        Bounded computational participants]
        TOOLS[Tools
        Executable interfaces]
        APIS[APIs
        External system interfaces]
        MCP2[MCP
        Model Context Protocol]
        WORKFLOWS[Workflows
        Durable sequences]
        CONNECTORS[Connectors
        External system adapters]
        SCHEDULERS[Schedulers
        Time-based triggers]
        QUEUES[Queues
        Async message processing]
        DE[Durable Execution
        Survives failures, restarts]
    end
    
    style EXECUTION_FLOW fill:#9f9,stroke:#333
    style EXECUTION_COMPONENTS fill:#bbf,stroke:#333
```

### 4.6.2 Agent Work Contract (From Your Ontology #74-#75)

```mermaid
flowchart TB
    subgraph AGENT_CONTRACT["Agent Work Contract"]
        direction TB
        WID[Work ID]
        PWID[Parent Work ID]
        OBJ[Objective]
        AC[Assigned Capability]
        CR[Context Reference]
        CSV[Context Snapshot/Version]
        AUTH[Authority]
        CONST[Constraints]
        EO[Expected Output]
        ER[Evidence Requirements]
        DEADLINE[Deadline]
        CORR_ID[Correlation ID]
    end
    
    subgraph AGENT_RESULT["Agent Result"]
        STATUS[Status]
        WC[Work Completed]
        OUTPUT[Output]
        EVIDENCE[Evidence]
        EXT_RECEIPTS[External Receipts]
        ERRORS[Errors]
        CONFIDENCE[Confidence]
        RW[Remaining Work]
        NEXT_STEP[Recommended Next Step]
    end
    
    AGENT_CONTRACT --> |input| AGENT[Agent]
    AGENT --> |output| AGENT_RESULT
    
    subgraph VALIDATION["Validation"]
        AGENT_RESULT --> TWIN_VALID[Twin Validates]
        TWIN_VALID --> INTEGRATE[Integrates Result]
    end
    
    style AGENT_CONTRACT fill:#bbf,stroke:#333
    style AGENT_RESULT fill:#9f9,stroke:#333
    style VALIDATION fill:#9f9,stroke:#333
```

---

## 4.7 Connectivity Deep Dive

### 4.7.1 The Four Connection Paths (From CANONICAL_PLATFORM_ARCHITECTURE.md)

```mermaid
flowchart TB
    subgraph CONNECTION_PATHS["Integration Manager - Four Connection Paths"]
        direction TB
        
        subgraph MCP_PATH["1. MCP - Tool Protocol"]
            MCP[MCP
            Connects tool and resource protocols
            Discovers tools, resources, prompts, schemas
            Invokes through governed MCP execution path]
        end
        
        subgraph AI_PATH["2. AI Connector - Intelligence Provider Contract"]
            AIC[AI Connector
            Connects intelligence providers and AI runtimes
            Provides access to models, embeddings, reasoning
            Model-agnostic provider contract]
        end
        
        subgraph API_PATH["3. API Connector - Provider Integration Contract"]
            APIC[API Connector
            Connects operational systems
            Owns provider authentication, OAuth, schemas, objects, fields
            Events, reads, writes, webhooks, cursors, checkpoints, sync]
        end
        
        subgraph WRAPPER_PATH["4. API Wrapper - Capability Abstraction Contract"]
            AW[API Wrapper
            Converts callable operation into IW-governed capability
            Source: API endpoint, internal service, serverless function
            Defines: intent, inputs, outputs, authority, evidence, execution mode, risk, policy]
        end
    end
    
    subgraph LAW["The Four-Path Law"]
        L[API Connectors connect systems.
        MCP connects tools.
        AI Connectors connect intelligence.
        API Wrappers create capabilities.
        
        Four paths. Four contracts. One governed platform.]
    end
    
    style CONNECTION_PATHS fill:#9f9,stroke:#333
    style LAW fill:#ff9,stroke:#333
```

### 4.7.2 Connectivity Layer

```mermaid
flowchart TB
    subgraph CONNECTIVITY["Connectivity Layer"]
        SW[SpineWorkspace] --> CL[Connectivity Layer]
        
        CL --> CRM[CRM]
        CL --> ERP[ERP]
        CL --> BILLING[Billing]
        CL --> SLACK[Slack]
        CL --> EMAIL[Email]
        CL --> DOCS[Documents]
        CL --> CALENDAR[Calendar]
        CL --> BI[BI]
        CL --> OTHER[Other External Systems]
    end
    
    subgraph CHARACTERISTICS["Characteristics"]
        IMPLEMENTATION_NEUTRAL[Implementation-neutral]
        UNIFIED_INTERFACE[Unified interface to Spine]
        CONTINUITY[Enables continuity across systems]
    end
    
    style CONNECTIVITY fill:#9f9,stroke:#333
    style CHARACTERISTICS fill:#bbf,stroke:#333
```

---

## 4.8 The Workbench Experience (From WORKBENCH_EXPERIENCE.md)

```mermaid
flowchart TB
    subgraph WORKBENCH_EXPERIENCE["Workbench Experience"]
        direction TB
        
        subgraph SURFACE["The Human Operational Surface"]
            WB[Workbench
            Single surface for encountering, understanding, deciding on, and progressing work]
        end
        
        subgraph PROJECTION["Projection Engine"]
            PE[Projection Engine
            Projects Spine state into Workbench]
        end
        
        subgraph INTERACTION["Interaction Model"]
            SIS[Store in Spine]
            AYT[Ask Your Twin]
            AYT2[Assign Your Twin]
            ATA[Approve Twin's Action]
        end
        
        subgraph CONTEXT["Context Delivery"]
            SPINE[Spine
            Work / Context] --> PE
            PE --> WB
        end
        
        WB --> SIS & AYT & AYT2 & ATA
    end
    
    subgraph PRINCIPLE["Key Principle"]
        P[The AI should appear inside the work,
        not as a separate chat.
        The user remains in the work.]
    end
    
    style WORKBENCH_EXPERIENCE fill:#9f9,stroke:#333
    style PRINCIPLE fill:#ff9,stroke:#333
```

---

## Summary: Level 4 Deliverables

✅ **Spine Deep Dive** (Four Founding Pieces, The Fortress Write Path, Projections Read Path, The Moat)  
✅ **Twin Deep Dive** (Definition, OODA Loop with Controls, Memory Layers, Capabilities)  
✅ **Workbench Deep Dive** (Doctrine, Four-Button OODA Grammar, UI Structure)  
✅ **Capability Fabric Deep Dive** (Capability vs Implementation, Components)  
✅ **Governance Deep Dive** (Layered Model, Components, Resolution Rules)  
✅ **Execution Fabric Deep Dive** (Execution Flow, Components, Agent Work Contract)  
✅ **Connectivity Deep Dive** (Four Connection Paths, Connectivity Layer)  
✅ **Workbench Experience** (Surface, Projection Engine, Interaction Model, Context Delivery)  

**Next:** [Level 5: Implementation Details](./05_IMPLEMENTATION_DETAILS.md)
