# Sequence Flow & Data Flow Diagram

> **Purpose:** Single reference for end-to-end **sequence** (who calls whom) and **data flow** (where data comes from and goes). For approval and alignment with [SPINE_END_TO_END_FLOW_DIAGRAM.md](SPINE_END_TO_END_FLOW_DIAGRAM.md), [HARDENING_AND_WIRING.md](HARDENING_AND_WIRING.md), [CONNECTOR_CATALOG_PLAN.md](CONNECTOR_CATALOG_PLAN.md).

---

## 1. Sequence flow: Onboarding → Schema Router → Sync → Spine

End-to-end sequence from user onboarding through tenant config, connector sync, and read path. All traffic goes through **Gateway**; BFF = workflow service.

```mermaid
sequenceDiagram
    autonumber
    participant User
    participant Frontend as Frontend (apps/web)
    participant Gateway
    participant BFF as BFF (workflow)
    participant Supabase
    participant Connector as CONNECTOR
    participant Queue as PIPELINE_QUEUE
    participant Loader
    participant Normalizer
    participant Spine as Spine (Supabase)

    Note over User,Spine: PHASE 1 — Onboarding & tenant config
    User->>Frontend: Complete onboarding (industry, departments, tools)
    Frontend->>Gateway: POST /api/v1/workspace/initialize
    Gateway->>BFF: forward
    BFF->>Supabase: upsert tenant_spine_config (domains, industry, connected_connectors)
    BFF-->>Frontend: 200
    Frontend->>Gateway: initializeSpine (optional seed)
    Gateway->>BFF: forward
    BFF->>Supabase: record_spine_field_observation (baseline seed)
    BFF-->>Frontend: 200

    Note over User,Spine: PHASE 2 — Connector sync (Flow A)
    Frontend->>Gateway: OAuth / sync trigger
    Gateway->>Connector: sync
    Connector->>Queue: enqueue (tenant_id, provider, entities)
    Connector-->>Frontend: sync status
    Queue->>Loader: consume
    Loader->>BFF: getTenantSpineConfig (allowed domains)
    BFF->>Supabase: read tenant_spine_config
    Supabase-->>BFF: domains, industry
    BFF-->>Loader: allowed domains
    Loader->>Loader: 8 stages (S3 Filter by domain)
    Loader->>Normalizer: sectorize / write plan
    Normalizer->>BFF: getTenantAllowedEntityTypes (or equivalent)
    BFF->>Supabase: tenant_spine_config + spine_schema_registry
    Supabase-->>BFF: baseline + tenant-grown
    BFF-->>Normalizer: allowed entity types
    Normalizer->>Spine: write entities (tenant-scoped)
    Normalizer->>Supabase: record_spine_field_observation
    Supabase->>Supabase: spine_schema_registry updated

    Note over User,Spine: PHASE 3 — Read path (Schema Router)
    User->>Frontend: Open dashboard / readiness
    Frontend->>Gateway: GET /api/v1/workspace/tenant-config, dashboard, readiness
    Gateway->>BFF: forward
    BFF->>Supabase: getTenantSpineConfigJson
    Supabase-->>BFF: domains, industry
    BFF->>Supabase: spine_schema_registry (tenant_id)
    Supabase-->>BFF: tenant-grown entity types/fields
    BFF->>BFF: Schema Router: baseline ∪ tenant-grown → allowed entity types
    BFF->>Spine: GET entities (filter by allowed types)
    Spine-->>BFF: entities
    BFF-->>Frontend: dashboard / readiness / projection
    Frontend-->>User: UI
```

**Summary:** Onboarding writes **tenant_spine_config** (schema selector = industry + departments). Sync path uses that config to filter domains and entity types; pipeline writes to **Spine** and **spine_schema_registry**. Read path uses **Schema Router** (baseline from config ∪ tenant-grown from registry) to resolve allowed entity types and return scoped data.

---

## 2. Data flow: Sources → Router → Sinks

Where data comes from and where it goes. Schema Router sits between tenant config + registry and all consumers (dashboard, readiness, Entity 360, pipeline filter).

```mermaid
flowchart LR
    subgraph Inputs["Inputs (sources)"]
        SS[Schema Selector<br/>Onboarding Step 1+2]
        CAT[Connector Catalog<br/>50 connectors]
        SYNC[Connector Sync<br/>Flow A]
    end

    subgraph Persistence["Persistence"]
        TSC[(tenant_spine_config)]
        REG[(spine_schema_registry)]
        SPINE[(Spine tables)]
    end

    subgraph Router["Schema Router (BFF)"]
        BASE[Baseline<br/>getSpineConfig(industry, domain)]
        GROWN[Tenant-grown<br/>from spine_schema_registry]
        MERGE[Allowed types = Baseline ∪ Grown]
    end

    subgraph Consumers["Consumers"]
        DASH[Dashboard]
        READ[Readiness]
        E360[Entity 360]
        PIPE[Pipeline S3 Filter]
        NORM[Normalizer entity filter]
    end

    SS -->|industry, domains| TSC
    CAT -->|provider list, filter by dept| SYNC
    SYNC -->|entities| PIPE
    PIPE -->|allowed domains from TSC| NORM
    NORM -->|writes + observations| SPINE
    NORM --> REG
    TSC --> BASE
    REG --> GROWN
    BASE --> MERGE
    GROWN --> MERGE
    MERGE --> DASH
    MERGE --> READ
    MERGE --> E360
    MERGE --> PIPE
    MERGE --> NORM
    SPINE --> E360
```

**Legend:**

- **Schema Selector** → `tenant_spine_config` (industry, domains).
- **Connector sync** → Pipeline (domain-filtered) → Normalizer → **Spine** + **spine_schema_registry**.
- **Schema Router** = baseline (from TSC + getSpineConfig) ∪ tenant-grown (from registry). Output feeds dashboard, readiness, Entity 360, pipeline filter, normalizer filter.

---

## 3. Simplified sequence: One loop (Flow A)

Condensed sequence for a single “connector → Spine → user sees it” cycle.

```mermaid
sequenceDiagram
    participant User
    participant App as Frontend
    participant GW as Gateway
    participant BFF
    participant Conn as CONNECTOR
    participant Pipe as Loader + Normalizer
    participant DB as Supabase (Spine + registry)

    User->>App: Connect tool & sync
    App->>GW: sync request
    GW->>Conn: sync
    Conn->>Pipe: PIPELINE_QUEUE
    Pipe->>BFF: tenant config (domains)
    BFF->>DB: tenant_spine_config
    DB-->>BFF: domains, industry
    Pipe->>Pipe: 8 stages, S3 filter by domains
    Pipe->>BFF: allowed entity types (Schema Router)
    BFF->>DB: config + spine_schema_registry
    DB-->>BFF: baseline ∪ grown
    Pipe->>DB: write Spine + record_spine_field_observation
    User->>App: Open dashboard
    App->>GW: getTenantConfig, getDashboard
    GW->>BFF: forward
    BFF->>DB: config + registry
    BFF->>BFF: Schema Router → allowed types
    BFF->>DB: read entities (filtered)
    DB-->>BFF: entities
    BFF-->>App: dashboard
    App-->>User: UI
```

---

## 4. Flow A / B / C — data flow summary

| Flow       | Trigger                  | Data path                                                                                                                                             | Writes                       |
| ---------- | ------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------- |
| **Flow A** | Connector sync, webhooks | Catalog → CONNECTOR → PIPELINE_QUEUE → Loader (S3 filter by tenant domains) → Normalizer (entity type filter) → **Spine** + **spine_schema_registry** | Spine, spine_schema_registry |
| **Flow B** | Doc/email ingest         | KNOWLEDGE → entity link → Spine link; Normalizer → Knowledge + Spine                                                                                  | Spine (links), Knowledge     |
| **Flow C** | AI chat / MCP            | MCP → session memory, capture_session                                                                                                                 | Knowledge only (no Spine)    |

Schema Router uses **tenant_spine_config** (from schema selector) and **spine_schema_registry** (grown by Flow A/B sync). It does not apply to Flow C direct writes because Flow C is a knowledge-first path with no direct Spine truth writes.

---

## 5. References

- **Spine end-to-end:** [SPINE_END_TO_END_FLOW_DIAGRAM.md](SPINE_END_TO_END_FLOW_DIAGRAM.md)
- **Wiring:** [HARDENING_AND_WIRING.md](HARDENING_AND_WIRING.md)
- **Schema Router & schema selector:** [CONNECTOR_CATALOG_PLAN.md](CONNECTOR_CATALOG_PLAN.md) §5a–5b, [SPINE_SCHEMA_GROWTH_AND_ROUTER.md](SPINE_SCHEMA_GROWTH_AND_ROUTER.md)
- **Flows A/B/C:** [HARDENING_AND_WIRING.md](HARDENING_AND_WIRING.md) § Flow table
