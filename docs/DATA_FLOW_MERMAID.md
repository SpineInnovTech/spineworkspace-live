# Data Flow Mermaid Diagrams

Write-checked against the current code paths in:

- `services/gateway`
- `services/workflow`
- `services/connector`
- `services/loader`
- `services/tenants`
- `services/connector-sync`

## Current-State Notes

These diagrams reflect the repo as it exists now, not the idealized target architecture.

- `initialize-spine` currently kicks off Creamy jobs only for **Flow A** connectors.
- Creamy progress is tracked through `GET /api/v1/loader/creamy/:jobId` and the loader's in-memory job store.
- Workspace progress is **JSON polling by default** via `GET /api/v1/workspace/progress`; SSE is optional only when the client explicitly requests `text/event-stream`.
- `complete-onboarding` currently **creates Stage 2 `sync_jobs` rows but does not dispatch them to a queue yet**.
- Connector OAuth and post-connect initial sync are currently driven through the **tenants service + connector-sync**, not through the BFF.
- Flow C D1 initialization is still a **TODO / placeholder**, not a completed end-to-end runtime path.

## 1. Complete Onboarding-to-Workplace Flow (Current Implementation)

```mermaid
flowchart TB
    subgraph Frontend["Frontend (React SPA)"]
        Landing[Landing Page]
        Auth[Signup / Auth]
        Onboarding["6-Step Onboarding"]
        SchemaSelector[Schema Selector]
        AILoader[AI Loader UI]
        WorkplaceLoading[Workplace Loading]
        WorkplaceL1[Workplace L1]
    end

    subgraph Cloudflare["Cloudflare Workers"]
        Gateway[Gateway Worker]
        BFF[BFF / Workflow Worker]
        Connector[Connector Worker]
        Loader[Embedded Loader Module]
        Pipeline[Pipeline Worker]
    end

    subgraph Supabase["Supabase PostgreSQL"]
        OnboardingState[(tenant_onboarding_state)]
        SchemaConfig[(tenant_schema_configs)]
        SyncJobs[(sync_jobs)]
        TenantProfiles[(tenant_profiles)]
        Spine[(Spine / canonical entities)]
        AuditLog[(audit_log)]
    end

    subgraph Runtime["Runtime State"]
        JobStore[(Loader in-memory creamy jobs)]
        PipelineQueue[PIPELINE_QUEUE]
    end

    Landing --> Auth
    Auth --> Onboarding
    Onboarding --> SchemaSelector
    SchemaSelector -->|POST /api/v1/workspace/initialize-spine| Gateway
    Gateway -->|Service Binding| BFF

    BFF -->|POST /internal/initialize-spine| Connector
    Connector -->|UPSERT| SchemaConfig
    Connector -->|UPSERT| OnboardingState

    BFF -->|POST /api/v1/loader/creamy<br/>Flow A only| Connector
    Connector -->|Rewrite to /internal/creamy| Loader
    Loader -->|create job| JobStore
    Loader -->|UPDATE creamy_job_id| OnboardingState

    BFF -->|INSERT| AuditLog
    BFF -->|{ tenantConfig, syncJobs }| Gateway
    Gateway -->|response| SchemaSelector
    SchemaSelector --> AILoader

    AILoader -.->|GET /api/v1/loader/creamy/:jobId| Gateway
    Gateway -.->|Service Binding| Connector
    Connector -.->|Rewrite to /internal/creamy/:jobId| Loader
    Loader -.->|read status| JobStore

    Loader -->|on completion| PipelineQueue
    PipelineQueue --> Pipeline
    Pipeline -->|canonical writes| Spine

    AILoader -->|Creamy jobs complete| WorkplaceLoading

    WorkplaceLoading -.->|GET /api/v1/workspace/progress<br/>JSON poll by default| Gateway
    Gateway -.->|Service Binding| BFF
    BFF -.->|SELECT snapshot| SyncJobs

    WorkplaceLoading -->|POST /api/v1/workspace/complete-onboarding| Gateway
    Gateway -->|Service Binding| BFF
    BFF -->|UPDATE completed state| OnboardingState
    BFF -->|UPDATE onboarding_completed| TenantProfiles
    BFF -->|INSERT Stage 2 rows| SyncJobs

    BFF -->|{ success, redirectUrl, backgroundJobs }| Gateway
    Gateway --> WorkplaceL1

    Gap["Current gap:<br/>Stage 2 jobs are recorded,<br/>but not dispatched from complete-onboarding yet"]
    SyncJobs -.-> Gap
```

## 2. Initialize-Spine Sequence (Current Implementation)

```mermaid
sequenceDiagram
    actor User
    participant Frontend as Frontend / SchemaSelector
    participant GW as Gateway
    participant BFF as Workflow / BFF
    participant Conn as Connector
    participant Loader as Embedded Loader
    participant Jobs as In-memory Job Store
    participant DB as Supabase

    User->>Frontend: Select domain + connectors
    Frontend->>GW: POST /api/v1/workspace/initialize-spine
    GW->>BFF: Service binding fetch()

    par Schema setup
        BFF->>Conn: POST /internal/initialize-spine
        Conn->>DB: UPSERT tenant_schema_configs
        Conn->>DB: UPSERT tenant_onboarding_state
        Conn-->>BFF: { config }
    and Creamy kickoff
        loop For each Flow A connector only
            BFF->>Conn: POST /api/v1/loader/creamy
            Conn->>Loader: Rewrite to /internal/creamy
            Loader->>Jobs: Create creamy job
            Loader->>DB: UPDATE tenant_onboarding_state.creamy_job_id
            Loader-->>Conn: { jobId, status }
            Conn-->>BFF: { jobId, status }
        end
    end

    BFF->>DB: INSERT audit_log
    BFF-->>GW: { tenantConfig, syncJobs, success }
    GW-->>Frontend: response

    loop Creamy progress polling
        Frontend->>GW: GET /api/v1/loader/creamy/:jobId
        GW->>Conn: Service binding
        Conn->>Loader: Rewrite to /internal/creamy/:jobId
        Loader->>Jobs: Read current progress
        Loader-->>Conn: { jobId, status, progress }
        Conn-->>GW: progress payload
        GW-->>Frontend: progress payload
    end

    Note over Loader,DB: Creamy jobs are not tracked in sync_jobs today
    Loader->>GW: no direct push channel
```

## 3. Creamy-to-Pipeline Flow (Current Implementation)

```mermaid
sequenceDiagram
    participant UI as AI Loader UI
    participant Loader as Embedded Loader
    participant Jobs as In-memory Job Store
    participant Queue as PIPELINE_QUEUE
    participant Pipeline as Pipeline Worker
    participant DB as Supabase / Spine

    loop During bounded extraction
        Loader->>Loader: Extract mock / bounded batch
        Loader->>Jobs: Update processed + percentage
        UI->>Loader: Poll via GET /internal/creamy/:jobId
        Loader-->>UI: { status, progress, extractedCount }
    end

    Loader->>Queue: Send creamy payload after extraction completes
    Queue->>Pipeline: Consume message

    Pipeline->>Pipeline: Stage 1 Analyze
    Pipeline->>Pipeline: Stage 2 Classify
    Pipeline->>Pipeline: Stage 3 Filter
    Pipeline->>Pipeline: Stage 4 Refine
    Pipeline->>Pipeline: Stage 5 Extract
    Pipeline->>Pipeline: Stage 6 Validate
    Pipeline->>Pipeline: Stage 7 Sanity
    Pipeline->>Pipeline: Stage 8 Sectorize

    Pipeline->>DB: Write canonical entities to Spine

    opt Optional downstream routing
        Pipeline->>Pipeline: Route knowledge / signals depending on payload + pipeline logic
    end

    Note over UI,Pipeline: No direct pipeline-to-UI SSE path is wired in this onboarding slice
```

## 4. Connector Addition and Daily Sync (Current Implementation)

```mermaid
sequenceDiagram
    actor User
    participant UI as Workplace / Integrations UI
    participant GW as Gateway
    participant Tenants as Tenants Service (internal)
    participant OAuth as OAuth Provider
    participant Sync as Connector Sync Worker
    participant Q as SYNC_QUEUE
    participant Conn as Connector Worker
    participant PQ as PIPELINE_QUEUE

    User->>UI: Click Connect
    UI->>GW: GET /api/v1/connectors/:provider/authorize
    GW->>Tenants: Route authorize request
    Tenants-->>UI: authorize URL / redirect metadata
    UI->>OAuth: Redirect user to provider

    OAuth-->>UI: /oauth/callback/:provider?code=...&state=...
    UI->>GW: GET /api/v1/connectors/:provider/callback
    GW->>Tenants: Route callback request
    Tenants->>Tenants: Exchange code, store connector record

    alt Flow A or Flow B
        Tenants->>Sync: POST /api/sync/:tenantId { provider, phase: creamy }
        Sync->>Q: Enqueue sync job
        Q->>Sync: Consume sync job
        Sync->>Conn: Fetch provider data through connector service
        Sync->>PQ: Send payload to pipeline queue
    else Flow C
        Tenants->>Tenants: initializeD1Buffer()
        Note over Tenants: Flow C D1 initialization is currently TODO / placeholder
    end

    Note over Sync: Cron-driven daily sync also runs here via connector-sync
```

## 5. Three Flows Architecture (Current Write-Checked View)

```mermaid
flowchart LR
    subgraph Entry["Entry Points"]
        Onboard[Onboarding initialize-spine]
        OAuth[Connector OAuth callback]
        AI[AI / Flow C source]
    end

    subgraph A["Flow A — Structured truth"]
        CreamyA[Creamy kickoff]
        PipelineA[8-stage pipeline]
        SpineA[(Spine truth)]
    end

    subgraph B["Flow B — Unstructured context"]
        SyncB[connector-sync creamy/full]
        PipelineB[8-stage pipeline]
        SpineB[(Spine refs)]
        Knowledge[(Knowledge)]
    end

    subgraph C["Flow C — AI-originated content"]
        D1[D1 buffer init]
        Triage[Triage]
        Compound[Compounding / library]
    end

    Onboard -->|Flow A connectors only today| CreamyA
    CreamyA --> PipelineA
    PipelineA --> SpineA

    OAuth -->|Flow A| SyncB
    OAuth -->|Flow B| SyncB
    SyncB --> PipelineB
    PipelineB --> SpineB
    PipelineB --> Knowledge

    AI --> D1
    D1 --> Triage
    Triage --> Compound

    GapC["Current gap:<br/>Flow C D1 path is not fully implemented"]
    D1 -.-> GapC
```

## 6. Service Binding Architecture (Current Implementation)

```mermaid
flowchart TB
    Client[Client Browser] -->|HTTPS| Gateway

    subgraph GatewayLayer["Gateway Worker"]
        Gateway[Gateway]
        Tenants[Internal Tenants Routes]
    end

    subgraph Workers["Bound Workers"]
        BFF[BFF / Workflow]
        Connector[Connector]
        Pipeline[Pipeline]
        Intelligence[Intelligence]
        Knowledge[Knowledge]
        ConnectorSync[connector-sync]
    end

    subgraph Storage["Storage"]
        Supabase[(Supabase)]
        R2[(R2)]
        D1[(D1)]
        KV[(KV)]
        SyncQueue[SYNC_QUEUE]
        PipelineQueue[PIPELINE_QUEUE]
    end

    Gateway -->|env.BFF.fetch()| BFF
    Gateway -->|env.CONNECTOR.fetch()| Connector
    Gateway -->|env.PIPELINE.fetch()| Pipeline
    Gateway -->|env.INTELLIGENCE.fetch()| Intelligence
    Gateway -->|env.KNOWLEDGE.fetch()| Knowledge
    Gateway -->|/oauth and authorize/callback| Tenants
    Gateway -.->|env.CONNECTOR_SYNC.fetch()<br/>status path only| ConnectorSync

    BFF -->|env.CONNECTOR.fetch()| Connector
    BFF -->|env.SPINE.fetch()| Pipeline
    BFF -->|env.KNOWLEDGE.fetch()| Knowledge
    BFF -->|env.THINK.fetch()| Intelligence

    Tenants -->|env.CONNECTOR_SYNC.fetch()| ConnectorSync

    Connector -->|PIPELINE_QUEUE producer| PipelineQueue
    Connector --> Supabase
    Connector --> R2
    Connector --> D1
    Connector --> KV

    ConnectorSync -->|SYNC_QUEUE producer / consumer| SyncQueue
    ConnectorSync -->|env.CONNECTOR.fetch()| Connector
    ConnectorSync -->|PIPELINE_QUEUE producer| PipelineQueue
    ConnectorSync --> KV

    BFF --> Supabase
    Pipeline --> Supabase
    Intelligence --> Supabase
```

## 7. Progress Tracking (Current Implementation)

```mermaid
sequenceDiagram
    participant UI as Frontend
    participant GW as Gateway
    participant BFF as Workflow / BFF
    participant Conn as Connector
    participant Loader as Embedded Loader
    participant Jobs as In-memory Job Store
    participant DB as Supabase sync_jobs

    Note over UI,Loader: Path A — Creamy progress during onboarding
    UI->>GW: GET /api/v1/loader/creamy/:jobId
    GW->>Conn: Service binding
    Conn->>Loader: Rewrite to /internal/creamy/:jobId
    Loader->>Jobs: Read current job
    Loader-->>UI: { status, progress, extractedCount }

    Note over UI,DB: Path B — Workspace progress after onboarding
    loop Every 2 seconds by default
        UI->>GW: GET /api/v1/workspace/progress
        GW->>BFF: Service binding
        BFF->>DB: SELECT sync_jobs snapshot
        DB-->>BFF: jobs
        BFF-->>UI: { type: "sync_progress", jobs }
    end

    opt If client explicitly requests text/event-stream
        UI->>GW: GET /api/v1/workspace/progress with Accept: text/event-stream
        GW->>BFF: Service binding
        BFF-->>UI: SSE stream
    end
```

## 8. Complete System Overview (Current Implementation + Honest Gaps)

```mermaid
flowchart TB
    subgraph L0["L0 — Onboarding"]
        Identity[Identity / Auth]
        Schema[Schema + Spine setup]
        Creamy[Creamy loader]
        Activate[Complete onboarding]
    end

    subgraph L1["L1 — Workplace"]
        Workspace[Workspace shell]
        Integrations[Connector page]
        Views[Department views]
    end

    subgraph L2["L2 — Cognitive"]
        Signals[Signals]
        Think[Think]
        Govern[Govern / HITL]
        Act[Act]
    end

    subgraph Infra["Infra / Services"]
        Gateway[Gateway]
        BFF[BFF]
        Tenants[Tenants]
        Connector[Connector]
        ConnectorSync[connector-sync]
        Pipeline[Pipeline]
        Knowledge[Knowledge]
        DB[(Supabase)]
        PQ[PIPELINE_QUEUE]
        SQ[SYNC_QUEUE]
    end

    Identity --> Schema
    Schema --> Gateway
    Gateway --> BFF
    BFF --> Connector
    Connector --> DB
    Connector --> Creamy
    Creamy --> PQ
    PQ --> Pipeline
    Pipeline --> DB
    Activate --> Workspace

    Workspace --> Views
    Workspace --> Integrations
    Integrations --> Gateway
    Gateway --> Tenants
    Tenants --> ConnectorSync
    ConnectorSync --> SQ
    SQ --> ConnectorSync
    ConnectorSync --> Connector
    ConnectorSync --> PQ

    Pipeline --> Signals
    Signals --> Think
    Think --> Govern
    Govern --> Act
    Act --> Connector

    GapStage2["Gap: complete-onboarding does not dispatch Stage 2 jobs yet"]
    Activate -.-> GapStage2

    GapFlowC["Gap: Flow C D1 / triage path is still partial"]
    Tenants -.-> GapFlowC
```

---

Generated and corrected for current IntegrateWise implementation state.
