# 🛠️ LEVEL 5: IMPLEMENTATION DETAILS (Code-Level View)

> **Purpose:** Map the architecture to actual code, services, and infrastructure
> **Audience:** Engineers, DevOps, Implementation Teams
> **Scope:** Service boundaries, data schemas, API contracts, execution paths

---

## 5.0 The Implementation Stack (From Existing Code)

### 5.0.1 Monorepo Structure (Actual)

```mermaid
flowchart TB
    subgraph MONOREPO["integratewise-live/"]
        subgraph APPS[apps/]
            WEB[web/
            Next.js SPA (Pages)
            React, TypeScript, Tailwind]
            GATEWAY[gateway/
            Cloudflare Worker
            API Router, Auth, Routing]
            MARKETING[marketing/
            Marketing site]
        end
        
        subgraph SERVICES[services/]
            AUTH[auth/
            JWT, session, tenant context
            Service: Cloudflare Worker]
            WORKSPACE[workspace/
            Profile, projection, context assembly
            Service: Cloudflare Worker]
            CONNECTOR_SYNC[connector-sync/
            Nango, MCP, hydration scheduler
            Service: Cloudflare Worker]
            PIPELINE[pipeline/
            8-stage normalizer, sectorize
            Service: Cloudflare Worker]
            TWIN[twin/
            AI SDK, MCP router, context retrieval
            Service: Cloudflare Worker + Durable Objects]
            MEMORY[memory/
            Promotion scoring, continuity scope
            Service: Cloudflare Worker]
            GOVERN[govern/
            Proposals, HITL, policies, audit
            Service: Cloudflare Worker]
            EXEC[execution/
            Playbook handoff, run, audit
            Service: Cloudflare Worker]
            CONTINUITY[continuity/
            Ephemeral conversational memory
            Service: Cloudflare Worker + CouchDB]
            INTELLIGENCE[intelligence/
            Think, govern, memory, action-loop
            Service: Cloudflare Worker]
        end
        
        subgraph PACKAGES[packages/]
            SPINE_SCHEMA[spine-schema/
            Canonical entities, domain routing
            TypeScript, JSON Schema]
            PROJECTION_MODEL[projection-model/
            Context assembly, 6 dimensions]
            SHARED_TYPES[shared-types/
            Cross-service TypeScript contracts]
            SPINE_ENTITIES[spine-entities/
            Entity definitions]
            SDK[sdk/
            Client SDK for platform operations]
            DESIGN_TOKENS[design-tokens/
            Design system tokens]
        end
        
        subgraph INFRA[infra/]
            WRANGLER[wrangler/
            Per-service wrangler.toml configs]
            MIGRATIONS[migrations/
            D1 schema migrations]
            SEEDS[seeds/
            Development seed data]
        end
        
        DOCS[docs/
        Architecture, specs, runbooks]
    end
    
    style APPS fill:#9f9,stroke:#333
    style SERVICES fill:#9f9,stroke:#333
    style PACKAGES fill:#bbf,stroke:#333
    style INFRA fill:#ff9,stroke:#333
    style DOCS fill:#f96,stroke:#333
```

---

## 5.1 Service Boundaries and Responsibilities

### 5.1.1 Gateway Service (From END_TO_END_ARCHITECTURE.md)

```mermaid
flowchart TB
    subgraph GATEWAY["Gateway Service"]
        GR[Gateway Router
        Single entry point for all requests]
        
        subgraph ROUTES["API Routes"]
            AUTH_LOGIN[POST /api/v1/auth/login]
            AUTH_REFRESH[POST /api/v1/auth/refresh]
            WS_PROFILE[GET /api/v1/workspace/profile]
            WS_INIT[POST /api/v1/workspace/initialize]
            WS_HYDRATE[POST /api/v1/workspace/hydrate-connectors]
            WS_ENG[GET /api/v1/workspace/engineering]
            WS_SALES[GET /api/v1/workspace/sales]
            TWIN_CHAT[POST /api/v1/twin/chat]
            TWIN_BRIEF[POST /api/v1/twin/brief]
            TWIN_REASON[POST /api/v1/twin/reason]
            PROPOSALS_GET[GET /api/v1/proposals]
            PROPOSALS_APPROVE[POST /api/v1/proposals/:id/approve]
            PROPOSALS_REJECT[POST /api/v1/proposals/:id/reject]
            EXECUTIONS_GET[GET /api/v1/executions]
            MEMORY_GET[GET /api/v1/memory]
            CONTINUITY_GET[GET /api/v1/continuity]
        end
        
        GR --> AUTH_SERVICE[Auth Service]
        GR --> WORKSPACE_SERVICE[Workspace Service]
        GR --> TWIN_SERVICE[Twin Service]
        GR --> GOVERN_SERVICE[Governance Service]
        GR --> EXEC_SERVICE[Execution Service]
        GR --> MEMORY_SERVICE[Memory Service]
    end
    
    subgraph RULES["Gateway Rules"]
        R1[UI never consumes raw API responses]
        R2[UI components must not call raw databases]
        R3[UI components must not bypass Gateway for mutations]
        R4[Projections must be swappable by changing adapter, not component]
    end
    
    style GATEWAY fill:#9f9,stroke:#333
    style ROUTES fill:#bbf,stroke:#333
    style RULES fill:#f96,stroke:#333
```

### 5.1.2 Pipeline Service (From SPINE_MODEL.md)

```mermaid
flowchart TB
    subgraph PIPELINE["Pipeline Service"]
        PS[Pipeline Service
        The ONLY writer to canonical partitions]
        
        subgraph STAGES["8-Stage Normalizer"]
            S1[Stage 1: Analyze
            Inspect payload structure]
            S2[Stage 2: Extract
            Pull relevant data]
            S3[Stage 3: Classify
            Identify entity type]
            S4[Stage 4: Validate
            Check data quality]
            S5[Stage 5: Resolve
            Match to existing entities]
            S6[Stage 6: Transform
            Normalize to canonical schema]
            S7[Stage 7: Sectorize
            Route to correct partition]
            S8[Stage 8: Write
            Persist to D1]
        end
        
        PS --> S1 --> S2 --> S3 --> S4 --> S5 --> S6 --> S7 --> S8
        
        S8 --> D1[D1 Domain Partitions]
        D1 --> CACHE[KV Hot Cache]
        D1 --> AI_SEARCH[AI Search Index]
    end
    
    subgraph INPUTS["Inputs"]
        CONNECTORS[Connectors] --> PS
        WEBHOOKS[Webhooks] --> PS
        MCP[MCP Servers] --> PS
        APIS[External APIs] --> PS
    end
    
    style PIPELINE fill:#bbf,stroke:#333
    style STAGES fill:#9f9,stroke:#333
```

### 5.1.3 Twin Service (From TWIN_CONSTITUTION.md)

```mermaid
flowchart TB
    subgraph TWIN_SERVICE["Twin Service"]
        TS[Twin Service
        AI SDK, MCP Router, Context Retrieval]
        
        subgraph DO["Durable Objects"]
            TWIN_DO[Twin DO
            AI work partner state]
            USER_DO[User DO
            Identity, preferences, continuity]
            SESSION_DO[Session DO
            Chat state, tool calls, memory]
        end
        
        TS --> TWIN_DO
        TS --> USER_DO
        TS --> SESSION_DO
        
        subgraph CAPABILITIES["Twin Capabilities"]
            OBSERVE[Observe
            Ingest signals from connectors, Spine, events]
            ORIENT[Orient
            Build context from memory, playbooks, relationships]
            DECIDE[Decide
            Score confidence, risk, evidence]
            PROPOSE[Propose
            Emit proposal for approval]
        end
        
        TS --> OBSERVE & ORIENT & DECIDE & PROPOSE
    end
    
    subgraph INPUTS["Inputs"]
        CONNECTORS[Connectors] --> TS
        SPINE[Spine] --> TS
        EVENTS[Events] --> TS
        MEMORY[Memory] --> TS
    end
    
    subgraph OUTPUTS["Outputs"]
        PROPOSALS[Proposals] --> GOVERN[Governance Service]
        INSIGHTS[Insights] --> WORKBENCH[Workbench]
        RECOMMENDATIONS[Recommendations] --> WORKBENCH
    end
    
    style TWIN_SERVICE fill:#bbf,stroke:#333
    style DO fill:#f96,stroke:#333
    style CAPABILITIES fill:#9f9,stroke:#333
```

### 5.1.4 Governance Service

```mermaid
flowchart TB
    subgraph GOVERN_SERVICE["Governance Service"]
        GS[Governance Service
        Proposals, HITL, policies, audit]
        
        subgraph GATES["Two-Gate Model"]
            GATE1[Gate 1: Pre-Proposal Evaluation
            role/scopes/allowlists/denylists
            Output: ALLOW_PROCEED | DENY | REQUIRE_PRE_APPROVAL]
            
            GATE2[Gate 2: Post-Proposal Evaluation
            risk scoring, evidence linking, confidence floors
            Output: AUTO_APPROVE | REQUIRE_HUMAN_APPROVAL | DENY]
        end
        
        GS --> GATE1
        GATE1 --> TP[Twin Processing]
        TP --> GATE2
        GATE2 --> EXEC[Execution Service]
        
        subgraph QUEUES["Queues"]
            PROPOSAL_QUEUE[proposal-review
            Human approval → Execute/Reject]
            HITL_QUEUE[HITL Queue
            Human in the loop]
        end
        
        GS --> PROPOSAL_QUEUE
        GS --> HITL_QUEUE
    end
    
    subgraph INPUTS["Inputs"]
        PROPOSALS[Proposals from Twin] --> GS
        POLICIES[Policies] --> GS
        RISK_MODELS[Risk Models] --> GS
    end
    
    subgraph OUTPUTS["Outputs"]
        APPROVED[Approved Proposals] --> EXEC_SERVICE[Execution Service]
        REJECTED[Rejected Proposals] --> TWIN[Twin Service]
        AUDIT[Audit Logs] --> AUDIT_STORE[Audit Store]
    end
    
    style GOVERN_SERVICE fill:#f96,stroke:#333
    style GATES fill:#ff9,stroke:#333
    style QUEUES fill:#9f9,stroke:#333
```

### 5.1.5 Execution Service

```mermaid
flowchart TB
    subgraph EXEC_SERVICE["Execution Service"]
        ES[Execution Service
        Playbook handoff, run, audit]
        
        subgraph COMPONENTS["Components"]
            PLAYBOOKS[Playbooks
            Predefined execution sequences]
            HANDOFF[Handoff Engine
            Delegates to agents/capabilities]
            RUNNER[Runner
            Executes playbook steps]
            AUDITOR[Auditor
            Tracks execution outcomes]
        end
        
        ES --> PLAYBOOKS
        ES --> HANDOFF
        ES --> RUNNER
        ES --> AUDITOR
        
        subgraph QUEUES["Queues"]
            EXEC_QUEUE[execution-run
            Approved → Playbook run]
            OUTCOME_QUEUE[outcome-feedback
            Result → Memory update]
        end
        
        ES --> EXEC_QUEUE
        ES --> OUTCOME_QUEUE
    end
    
    subgraph INPUTS["Inputs"]
        APPROVED_PROPOSALS[Approved Proposals from Governance] --> ES
        PLAYBOOK_DEFS[Playbook Definitions] --> ES
    end
    
    subgraph OUTPUTS["Outputs"]
        RECEIPTS[Receipts] --> MEMORY[Memory Service]
        OUTCOMES[Outcomes] --> SPINE[Spine]
        AUDIT_LOGS[Audit Logs] --> AUDIT_STORE[Audit Store]
    end
    
    style EXEC_SERVICE fill:#9f9,stroke:#333
    style COMPONENTS fill:#bbf,stroke:#333
    style QUEUES fill:#ff9,stroke:#333
```

---

## 5.2 Data Schemas (From spine-schema Package)

### 5.2.1 Root Concepts (From entities.ts)

```mermaid
flowchart TB
    subgraph ROOT_CONCEPTS["Root Concepts"]
        direction TB
        ORG[Organization
        Legal entity owning the tenant
        prefix: org_]
        WSP[Workspace
        Bounded context inside Organization
        prefix: wsp_]
        PERSON[Person
        First-class human
        prefix: usr_]
        TEAM[Team
        Durable grouping of Persons
        prefix: team_]
        PROCESS[Process
        Repeatable set of capabilities
        prefix: proc_]
        PROJECT[Project
        Temporary initiative with timeline
        prefix: prj_]
        OBJECTIVE[Objective
        Measurable goal
        prefix: obj_]
        OUTCOME[Outcome
        Evidence-verified result
        prefix: out_]
        ASSET[Asset
        Durable resource
        prefix: ast_]
        OPPORTUNITY[Opportunity
        Commercial opportunity with durable lifecycle
        prefix: opp_]
    end
    
    subgraph ENTITY_ENVELOPE["Entity Envelope"]
        CE[canonical_id: string]
        ET[entity_type: RootConcept]
        TI[tenant_id: string]
        V[version: number]
        S[status: EntityStatus]
        SCOPE[scope: Record]
        DATA[data: Record]
        REL[relationships: RelationshipEdge[]]
        METADATA[metadata: Record]
        PROVENANCE[provenance: Record]
    end
    
    style ROOT_CONCEPTS fill:#f96,stroke:#333
    style ENTITY_ENVELOPE fill:#bbf,stroke:#333
```

### 5.2.2 Entity Status

```mermaid
flowchart TB
    subgraph ENTITY_STATUS["Entity Status"]
        DRAFT[draft]
        ACTIVE[active]
        ARCHIVED[archived]
        SUPPRESSED[suppressed]
    end
    
    style ENTITY_STATUS fill:#9f9,stroke:#333
```

### 5.2.3 Relationship Edge

```mermaid
flowchart TB
    subgraph RELATIONSHIP_EDGE["Relationship Edge"]
        SI[source_id: string]
        TI[target_id: string]
        RT[relationship_type: string]
        VF[valid_from?: string]
        VU[valid_until?: string]
        MD[metadata?: Record]
        CONF[confidence?: number]
    end
    
    style RELATIONSHIP_EDGE fill:#bbf,stroke:#333
```

---

## 5.3 Database Schema (D1 Partitions)

### 5.3.1 Physical Partitions (From SPINE_MODEL.md)

```mermaid
flowchart TB
    subgraph D1_PARTITIONS["D1 Physical Partitions"]
        direction TB
        
        TD[tenant_spine_config
        Tenant configuration, connectors, schema]
        
        DD[decide_data
        Strategy & Commitments
        okr, strategic_objective, business_context, kpi, decision, commitment]
        
        BD[build_data
        Work & Artifacts
        task, workflow, document, blocker, calendar_event]
        
        GD[grow_data
        Revenue & Customers
        account, contact, opportunity, ticket, renewal, risk]
        
        RD[run_data
        Operations
        ops_metric(s)]
        
        CD[cross_data
        Everything else
        signals, episodes, learnings, generated insights]
    end
    
    subgraph PARTITION_ROUTING["Partition Routing"]
        ER[Entity Resolution
        getDomainForType()
        Resolves logical domain → physical partition]
    end
    
    D1_PARTITIONS --> ER
    
    style D1_PARTITIONS fill:#f96,stroke:#333
    style PARTITION_ROUTING fill:#bbf,stroke:#333
```

### 5.3.2 Logical Domains (From SPINE_MODEL.md)

```mermaid
flowchart TB
    subgraph LOGICAL_DOMAINS["12 Department Domains"]
        direction TB
        CS[CUSTOMER_SUCCESS]
        REVOPS[REVOPS]
        SALES[SALES]
        MARKETING[MARKETING]
        PROD_ENG[PRODUCT_ENGINEERING]
        FINANCE[FINANCE]
        SERVICE[SERVICE]
        PROCUREMENT[PROCUREMENT]
        IT_ADMIN[IT_ADMIN]
        STUDENT_TEACHER[STUDENT_TEACHER]
        BIZOPS[BIZOPS]
        PERSONAL[PERSONAL]
    end
    
    subgraph DOMAIN_CONFIG["Domain Config"]
        DSC[DOMAIN_SPINE_CONFIG
        Defines entity sets and policies per domain]
        DTC[DEPARTMENT_TO_CONFIG_KEY
        Maps department → config]
        ISB[INDUSTRY_SPINE_BASE
        Cross-industry extras]
        CDT[CROSS_DOMAIN_ENTITY_TYPES
        Types that span domains]
    end
    
    LOGICAL_DOMAINS --> DOMAIN_CONFIG
    
    style LOGICAL_DOMAINS fill:#9f9,stroke:#333
    style DOMAIN_CONFIG fill:#bbf,stroke:#333
```

---

## 5.4 Queue Topology (From END_TO_END_ARCHITECTURE.md)

```mermaid
flowchart TB
    subgraph QUEUES["Queue Topology"]
        direction TB
        
        PP[pipeline-process
        Producer: Connector-Sync, Gateway
        Consumer: Pipeline Service
        Message: PipelineJob]
        
        MP[memory-promote
        Producer: Pipeline Service
        Consumer: Memory Service
        Message: PromotionCandidate]
        
        CS[connector-sync
        Producer: Gateway (hydration trigger)
        Consumer: Connector-Sync Service
        Message: HydrationRequest]
        
        PR[proposal-review
        Producer: Twin Service, Intelligence Service
        Consumer: Governance Service
        Message: Proposal]
        
        ER[execution-run
        Producer: Governance Service (approved)
        Consumer: Execution Service
        Message: ExecutionJob]
        
        OF[outcome-feedback
        Producer: Execution Service
        Consumer: Memory Service
        Message: OutcomeEvent]
    end
    
    subgraph MESSAGE_SCHEMAS["Message Schemas"]
        PJ[PipelineJob:
        job_id, tenant_id, connector_id, provider, payload, stage, attempt, created_at]
        
        PC[PromotionCandidate:
        candidate_id, tenant_id, entity_id, entity_type, domain, signals, composite_score, promotion_reason, created_at]
        
        HR[HydrationRequest:
        request_id, tenant_id, user_id, type, connector_ids, triggered_by, priority, created_at]
        
        PROP[Proposal:
        proposal_id, tenant_id, user_id, title, description, evidence, reasoning_chain, action, risk_level, auto_execute, status, created_at]
        
        EJ[ExecutionJob:
        job_id, tenant_id, proposal_id, playbook_id, action, parameters, approved_by, approved_at, status]
        
        OE[OutcomeEvent:
        event_id, tenant_id, execution_id, outcome, evidence, timestamp]
    end
    
    style QUEUES fill:#ff9,stroke:#333
    style MESSAGE_SCHEMAS fill:#bbf,stroke:#333
```

---

## 5.5 API Contracts (From END_TO_END_ARCHITECTURE.md)

### 5.5.1 Gateway API Contract

```mermaid
flowchart TB
    subgraph GATEWAY_API["Gateway API Contract"]
        direction TB
        
        subgraph AUTH[Auth]
            POST_LOGIN[POST /api/v1/auth/login]
            POST_REFRESH[POST /api/v1/auth/refresh]
        end
        
        subgraph WORKSPACE[Workspace]
            GET_PROFILE[GET /api/v1/workspace/profile]
            POST_INIT[POST /api/v1/workspace/initialize]
            POST_HYDRATE[POST /api/v1/workspace/hydrate-connectors]
            GET_ENG[GET /api/v1/workspace/engineering]
            GET_SALES[GET /api/v1/workspace/sales]
        end
        
        subgraph TWIN[Twin]
            POST_CHAT[POST /api/v1/twin/chat]
            POST_BRIEF[POST /api/v1/twin/brief]
            POST_REASON[POST /api/v1/twin/reason]
        end
        
        subgraph GOVERNANCE[Governance]
            GET_PROPOSALS[GET /api/v1/proposals]
            POST_APPROVE[POST /api/v1/proposals/:id/approve]
            POST_REJECT[POST /api/v1/proposals/:id/reject]
        end
        
        subgraph EXECUTION[Execution]
            GET_EXECUTIONS[GET /api/v1/executions]
        end
        
        subgraph MEMORY[Memory]
            GET_MEMORY[GET /api/v1/memory]
            GET_CONTINUITY[GET /api/v1/continuity]
        end
    end
    
    style GATEWAY_API fill:#9f9,stroke:#333
```

### 5.5.2 Inter-Service Communication

```mermaid
flowchart TB
    subgraph COMM_PATTERNS["Communication Patterns"]
        DIRECT[Direct calls
        Anti-pattern: Service A → HTTP → Service B]
        
        CORRECT[Correct pattern:
        Service A → Queue → Service B (async)
        Service A → D1 read → State (sync, read-only)]
    end
    
    subgraph PREFERRED["Preferred Order"]
        P1[1. In-process function call
        Same Worker/module]
        P2[2. Repository access
        D1/KV/R2/DO]
        P3[3. Service binding
        Another Worker]
        P4[4. Queue
        Background, retries, async]
        P5[5. External HTTP
        Browser → Gateway, SaaS APIs, webhooks]
    end
    
    style COMM_PATTERNS fill:#f96,stroke:#333
    style PREFERRED fill:#9f9,stroke:#333
```

---

## 5.6 Durable Objects (From END_TO_END_ARCHITECTURE.md)

```mermaid
flowchart TB
    subgraph DURABLE_OBJECTS["Durable Objects"]
        direction TB
        
        UD[User DO
        Identity
        Preferences
        Continuity]
        
        TD[Tenant DO
        Spine Config
        Connectors
        Schema]
        
        SD[Session DO
        Chat State
        Tool Calls
        Memory]
        
        WD[Workflow DO
        HITL State
        Proposal
        Progress]
    end
    
    subgraph USAGE["Usage"]
        AUTH_SERVICE[Auth Service] --> UD
        WORKSPACE_SERVICE[Workspace Service] --> TD
        TWIN_SERVICE[Twin Service] --> SD
        GOVERN_SERVICE[Governance Service] --> WD
    end
    
    style DURABLE_OBJECTS fill:#f96,stroke:#333
    style USAGE fill:#9f9,stroke:#333
```

---

## 5.7 Cloudflare Infrastructure

### 5.7.1 Infrastructure Stack

```mermaid
flowchart TB
    subgraph CLOUDFLARE["Cloudflare Infrastructure"]
        direction TB
        
        subgraph EDGE[Edge Layer]
            GW[Gateway
            Cloudflare Worker]
            PAGES[Pages
            Static hosting]
            KV[KV
            Key-value store]
            VECTORIZE[Vectorize
            Vector database]
        end
        
        subgraph WORKERS[Worker Services]
            AS[Auth Service]
            WS[Workspace Service]
            CS[Connector Service]
            PS[Pipeline Service]
            TS[Twin Service]
            MS[Memory Service]
            GS[Governance Service]
            ES[Execution Service]
        end
        
        subgraph DO[Durable Objects]
            UD[User DO]
            TD[Tenant DO]
            SD[Session DO]
            WD[Workflow DO]
        end
        
        subgraph QUEUES[Queues]
            PP[pipeline-process]
            MP[memory-promote]
            CS2[connector-sync]
            PR[proposal-review]
            ER[execution-run]
            OF[outcome-feedback]
        end
        
        subgraph D1[D1 Database]
            TD2[tenant_spine_config]
            DD[decide_data]
            BD[build_data]
            GD[grow_data]
            RD[run_data]
            CD[cross_data]
            
            SIGNAL_LOG[signal_log]
            MEMORY_DATA[memory_data]
            GOVERNANCE_DATA[governance_data]
        end
    end
    
    style CLOUDFLARE fill:#ff9,stroke:#333
```

### 5.7.2 The Fortress Rule (From SPINE_MODEL.md)

```mermaid
flowchart TB
    subgraph FORTRESS_RULE["The Fortress Rule (DECISION 22)"]
        RULE[The product plane is 100% Cloudflare.
        There is no Supabase and no second store —
        a single Cloudflare plane.]
        
        subgraph COMPONENTS["Components"]
            GW[Gateway]
            WORKERS[Workers]
            DO[Durable Objects]
            QUEUES[Queues]
            KV[KV]
            D1[D1]
            VECTORIZE[Vectorize]
            R2[R2]
        end
        
        RULE --> COMPONENTS
    end
    
    subgraph MIGRATION["Migration Note"]
        NOTE[Doctrine = Cloudflare-only
        Code still references Supabase in ~70 files
        Tracked in docs/migrations/DE_SUPABASE_MIGRATION.md
        Do not claim "Supabase removed" until code is migrated
        Do not add new Supabase usage]
    end
    
    style FORTRESS_RULE fill:#ff9,stroke:#333
    style COMPONENTS fill:#9f9,stroke:#333
    style MIGRATION fill:#f96,stroke:#333
```

---

## 5.8 The Complete Data Flow (End-to-End)

```mermaid
flowchart TB
    subgraph END_TO_END["Complete End-to-End Data Flow"]
        direction TB
        
        subgraph INGEST[Ingest]
            CONNECTOR[Connector] --> GW[Gateway]
            WEBHOOK[Webhook] --> GW
            MCP[MCP Server] --> GW
        end
        
        GW --> PIPELINE[Pipeline Service]
        PIPELINE --> |8-Stage Normalizer| D1[D1 Database]
        D1 --> |Event Bus| QUEUES[Queues]
        
        QUEUES --> |pipeline-process| PIPELINE
        QUEUES --> |memory-promote| MEMORY[Memory Service]
        QUEUES --> |connector-sync| CONNECTOR_SYNC[Connector Sync]
        QUEUES --> |proposal-review| GOVERN[Governance Service]
        QUEUES --> |execution-run| EXEC[Execution Service]
        QUEUES --> |outcome-feedback| MEMORY
        
        D1 --> |Projections| WORKSPACE[Workspace Service]
        WORKSPACE --> WEB[Web App]
        
        D1 --> |Context| TWIN[Twin Service]
        TWIN --> |Proposals| GOVERN
        GOVERN --> |Approved| EXEC
        EXEC --> |Receipts| MEMORY
        MEMORY --> |Outcomes| D1
        
        WEB --> |User Actions| GW
        GW --> |Mutations| GOVERN
    end
    
    style END_TO_END fill:#f96,stroke:#333
```

---

## Summary: Level 5 Deliverables

✅ **Monorepo Structure** (Apps, Services, Packages, Infra, Docs)  
✅ **Service Boundaries** (Gateway, Pipeline, Twin, Governance, Execution, Continuity)  
✅ **Data Schemas** (Root Concepts, Entity Envelope, Entity Status, Relationship Edge)  
✅ **Database Schema** (D1 Physical Partitions, Logical Domains, Partition Routing)  
✅ **Queue Topology** (6 Queues with Message Schemas)  
✅ **API Contracts** (Gateway API, Inter-Service Communication Patterns)  
✅ **Durable Objects** (User, Tenant, Session, Workflow DOs)  
✅ **Cloudflare Infrastructure** (Edge Layer, Workers, Durable Objects, Queues, D1)  
✅ **The Fortress Rule** (100% Cloudflare, No Supabase)  
✅ **Complete End-to-End Data Flow** (Ingest → Pipeline → D1 → Event Bus → Queues → Services → Web App → User Actions → Gateway → Mutations)  

**This completes the top-to-bottom, level-by-level breakdown of SpineWorkspace.**

---

## 🎯 FINAL DELIVERABLES SUMMARY

### All Levels Created:
1. **[Level 0: Top-Level View](./00_TOP_LEVEL_VIEW.md)** - Executive summary, big picture
2. **[Level 1: Product Architecture](./01_PRODUCT_ARCHITECTURE.md)** - What SpineWorkspace IS
3. **[Level 2: System Architecture](./02_SYSTEM_ARCHITECTURE.md)** - How it's built
4. **[Level 3: Data Flow Diagrams](./03_DATA_FLOW.md)** - How information moves
5. **[Level 4: Component Deep Dives](./04_COMPONENT_DEEP_DIVES.md)** - Detailed component breakdowns
6. **[Level 5: Implementation Details](./05_IMPLEMENTATION_DETAILS.md)** - Code-level view

### Key Characteristics:
- ✅ **Hierarchical**: Each level builds on the previous
- ✅ **Comprehensive**: Covers ontology, product, system, data flow, implementation
- ✅ **Accurate**: Aligned with your existing codebase and documentation
- ✅ **Actionable**: Can be used for development, onboarding, and decision-making
- ✅ **Modular**: Each level can be understood independently
- ✅ **Connected**: Clear links between levels

### Next Steps:
1. Review each level for accuracy
2. Identify any gaps or corrections needed
3. Use these diagrams for:
   - Team onboarding
   - Architecture discussions
   - Development guidance
   - Documentation
   - Presentations
4. Consider generating interactive versions or embedding in docs

**The framing is now complete. Your SpineWorkspace ontology is fully mapped from top-level vision to implementation details.**
