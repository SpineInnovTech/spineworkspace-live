# IntegrateWise Data Flow Architecture

## Overview

Complete data flow from connector ingestion to UI rendering, including continuous sync and webhooks.

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                              DATA FLOW PIPELINE                                   │
├─────────────────────────────────────────────────────────────────────────────────┤
│                                                                                   │
│  EXTERNAL SYSTEMS          BACKEND SERVICES                    FRONTEND           │
│  ────────────────          ───────────────                    ─────────           │
│                                                                                   │
│  ┌──────────┐             ┌──────────┐    8-STAGE           ┌──────────┐        │
│  │ Salesforce│────────────▶│  LOADER  │───PIPELINE──────────▶│   SPINE  │───────┐│
│  └──────────┘             └──────────┘                      └──────────┘       ││
│       │                        │                               │                ││
│       │ OAuth                  │ Extract                       │ Write          ││
│       │                        │                               │                ││
│  ┌──────────┐             ┌──────────┐                      ┌──────────┐       ││
│  │  HubSpot │────────────▶│NORMALIZER│──analyze────────────▶│  Think   │◀──────┘│
│  └──────────┘             └──────────┘  classify                              │
│       │                        │        filter                                 │
│       │                        │        refine                                 │
│       │                   ┌────┴────┐   extract                                 │
│       │                   │ STAGE 8 │───validate───────────────────────────────┘
│       │                   │sectorize│   sanity
│       │                   └────┬────┘   sectorize
│       │                        │           │
│       │                        │    ┌──────┴──────┐
│       │                        │    │  Spine SSOT │
│       │                        │    └──────┬──────┘
│       │                        │           │
│       │                   ┌────┴───────────┴────┐
│       │                   │   CONTINUOUS SYNC   │
│       │                   │   (Every 6 hours)   │
│       │                   └─────────┬───────────┘
│       │                             │
│       │  Webhooks                   │  Poll/WS
│       │  (Real-time)                │
│       │                             ▼
│  ┌──────────┐               ┌──────────┐       ┌──────────┐
│  │  Slack   │──────────────▶│ WEBHOOK  │──────▶│   L2     │
│  │ Webhook  │               │ INGRESS  │       │ COGNITIVE│
│  └──────────┘               └──────────┘       └────┬─────┘
│                                                     │
│                                                     │ Signals
│                                                     │ Insights
│                                                     ▼
│                                               ┌──────────┐
│                                               │    UI    │
│                                               │ Workspace│
│                                               └──────────┘
└─────────────────────────────────────────────────────────────────────────────────┘
```

---

## L0 → L1 → L2 → L3 Architecture

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ LAYER STACK                                                                  │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│ L0: ONBOARDING (Foundation)                                                  │
│ ┌─────────────────────────────────────────────────────────────────────────┐ │
│ │ Step 1: Welcome (Use Case)                                               │ │
│ │ Step 2: Profile (Industry/Dept/Size)                                     │ │
│ │ Step 3: Goals (Workspace setup)                                          │ │
│ │ Step 4: Connectors (Flow A/B selection)                                  │ │
│ │                                                                          │ │
│ │ Output: tenant_spine_config, connector_auth, schema_seed                 │ │
│ └─────────────────────────────────────────────────────────────────────────┘ │
│                                    │                                        │
│                                    ▼                                        │
│ L1: WORKSPACE (Data + Views)                                                │
│ ┌─────────────────────────────────────────────────────────────────────────┐ │
│ │ ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐                  │ │
│ │ │  Spine   │  │ Knowledge│  │  Views   │  │  Router  │                  │ │
│ │ │  Data    │  │  Base    │  │ (L1)     │  │(Content) │                  │ │
│ │ └────┬─────┘  └────┬─────┘  └────┬─────┘  └────┬─────┘                  │ │
│ │      │             │             │             │                         │ │
│ │      └─────────────┴─────────────┴─────────────┘                         │ │
│ │                    │                                                      │ │
│ │              Hydration Fabric                                             │ │
│ │         (Provider-agnostic data layer)                                    │ │
│ └────────────────────┬────────────────────────────────────────────────────┘ │
│                      │                                                      │
│                      ▼                                                      │
│ L2: COGNITIVE (Intelligence)                                                │
│ ┌─────────────────────────────────────────────────────────────────────────┐ │
│ │ ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐                  │ │
│ │ │  Think   │  │  Govern  │  │   Act    │  │ Signals  │                  │ │
│ │ │(Analysis)│  │(Approval)│  │(Execute) │  │ (Stream) │                  │ │
│ │ └────┬─────┘  └────┬─────┘  └────┬─────┘  └────┬─────┘                  │ │
│ │      │             │             │             │                         │ │
│ │      └─────────────┴─────────────┴─────────────┘                         │ │
│ │                    │                                                      │ │
│ │              Event-Driven (⌘J Cognitive Drawer)                          │ │
│ └────────────────────┬────────────────────────────────────────────────────┘ │
│                      │                                                      │
│                      ▼                                                      │
│ L3: BACKEND (Infrastructure)                                                │
│ ┌─────────────────────────────────────────────────────────────────────────┐ │
│ │ Gateway → Workers (6 services) → Queues → Spine SSOT                    │ │
│ │                                                                          │ │
│ │ Services: connector, pipeline, intelligence, knowledge, workflow, l2    │ │
│ └─────────────────────────────────────────────────────────────────────────┘ │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 8-Stage Normalizer Pipeline

The **Normalizer** processes all data through 8 stages before writing to Spine:

```
┌─────────┐    ┌─────────┐    ┌─────────┐    ┌─────────┐    ┌─────────┐    ┌─────────┐    ┌─────────┐    ┌─────────┐
│  STAGE  │───▶│  STAGE  │───▶│  STAGE  │───▶│  STAGE  │───▶│  STAGE  │───▶│  STAGE  │───▶│  STAGE  │───▶│  STAGE  │
│    1    │    │    2    │    │    3    │    │    4    │    │    5    │    │    6    │    │    7    │    │    8    │
│ analyze │    │ classify│    │ filter  │    │ refine  │    │ extract │    │validate │    │ sanity  │    │sectorize│
└─────────┘    └─────────┘    └─────────┘    └─────────┘    └─────────┘    └─────────┘    └─────────┘    └─────────┘
     │              │              │              │              │              │              │              │
     ▼              ▼              ▼              ▼              ▼              ▼              ▼              ▼
┌───────────────────────────────────────────────────────────────────────────────────────────────────────────────────┐
│ Description                                                                                                        │
├───────────────────────────────────────────────────────────────────────────────────────────────────────────────────┤
│ S1: ANALYZE  - Parse raw payload, detect data format, extract metadata                                            │
│ S2: CLASSIFY - Determine entity type using adaptive schema (account, contact, etc.)                               │
│ S3: FILTER   - Remove irrelevant records using tenant schema filters                                              │
│ S4: REFINE   - Normalize field names, apply transforms, standardize formats                                       │
│ S5: EXTRACT  - Pull out nested entities, flatten structures, create entity graph                                  │
│ S6: VALIDATE - Check against schema, verify required fields, type checking                                        │
│ S7: SANITY   - Business logic checks, duplicate detection, anomaly flagging                                       │
│ S8: SECTORIZE- Write to Spine SSOT, queue signals, update search index                                            │
└───────────────────────────────────────────────────────────────────────────────────────────────────────────────────┘
```

### Stage Transitions

```typescript
// Each stage advances via PIPELINE_QUEUE
const STAGES: Stage[] = [
  "analyze",   // S1
  "classify",  // S2
  "filter",    // S3
  "refine",    // S4
  "extract",   // S5
  "validate",  // S6
  "sanity",    // S7
  "sectorize", // S8 (writes to Spine)
];

// Stage 3 (filter) can drop records
if (stage === "filter" && !matchesSchema(record)) {
  msg.ack(); // Drop filtered record
  continue;
}

// Stage 8 (sectorize) writes to Spine and triggers L2
if (stage === "sectorize") {
  await writeToSpine(record);
  await queueSignal(record); // Triggers Think
}
```

---

## Sync Phases (Creamy → Full → Delta)

```
┌─────────────────────────────────────────────────────────────────────────────────────────────┐
│                              SYNC LIFECYCLE                                                  │
├─────────────────────────────────────────────────────────────────────────────────────────────┤
│                                                                                              │
│  OAuth Complete                                                                              │
│       │                                                                                      │
│       ▼                                                                                      │
│  ┌─────────┐     Immediate      ┌─────────┐     ~10 records     ┌─────────┐                │
│  │  CREAMY │────────────────────▶│  LOADER │────────────────────▶│NORMALIZER│               │
│  │  LAYER  │                     │  SYNC   │                    │ (8-stage)│               │
│  └─────────┘                     └─────────┘                    └────┬────┘               │
│       │                                                              │                      │
│       │          User sees workspace in ~30 seconds                  │ Write to Spine       │
│       │                                                              │                      │
│       │                    3 days later                              ▼                      │
│       │                                                              │                      │
│       │                         ┌─────────┐     All records     ┌─────────┐               │
│       └────────────────────────▶│   FULL  │────────────────────▶│NORMALIZER│               │
│                                 │  SYNC   │                    │ (8-stage)│               │
│                                 └─────────┘                    └────┬────┘               │
│                                                                      │                      │
│                    Every 6 hours                                     │                      │
│                         │                                            ▼                      │
│                         │                                       ┌─────────┐               │
│                         └──────────────────────────────────────▶│  DELTA  │               │
│                                                                 │  SYNC   │               │
│                                                                 └─────────┘               │
│                                                                                              │
└─────────────────────────────────────────────────────────────────────────────────────────────┘
```

---

## Intelligence Layer (L2) Data Flow

```
┌─────────────────────────────────────────────────────────────────────────────────────────────┐
│                           L2 COGNITIVE LAYER                                                 │
├─────────────────────────────────────────────────────────────────────────────────────────────┤
│                                                                                              │
│  SPINE WRITE                                                                                 │
│       │                                                                                      │
│       ▼                                                                                      │
│  ┌─────────┐     Triggers      ┌─────────┐     Analyzes      ┌─────────┐                   │
│  │  Spine  │──────────────────▶│  Think  │──────────────────▶│ Knowledge│                  │
│  │  SSOT   │     (S8 event)    │ Service │     patterns      │   Base   │                  │
│  └─────────┘                   └────┬────┘                  └─────────┘                   │
│                                     │                                                        │
│                     ┌───────────────┼───────────────┐                                       │
│                     ▼               ▼               ▼                                       │
│               ┌─────────┐     ┌─────────┐     ┌─────────┐                                  │
│               │ Insights│     │ Signals │     │ Actions │                                  │
│               │(L2_Data)│     │(Events) │     │(Govern) │                                  │
│               └────┬────┘     └────┬────┘     └────┬────┘                                  │
│                    │               │               │                                        │
│                    ▼               ▼               ▼                                        │
│               ┌─────────────────────────────────────────┐                                   │
│               │              UI LAYER                    │                                   │
│               │  ┌─────────┐ ┌─────────┐ ┌─────────┐   │                                   │
│               │  │Insights │ │ Signal  │ │ Action  │   │                                   │
│               │  │ Panel   │ │  Strip  │ │  Queue  │   │                                   │
│               │  └─────────┘ └─────────┘ └─────────┘   │                                   │
│               └─────────────────────────────────────────┘                                   │
│                                                                                              │
└─────────────────────────────────────────────────────────────────────────────────────────────┘
```

### L2 Components

| Component | Purpose | Trigger |
|-----------|---------|---------|
| **Think** | Pattern analysis, insight generation | Spine write (S8) |
| **Signals** | Real-time events, notifications | Entity changes |
| **Govern** | Approval workflows | High-risk actions |
| **Act** | Executed actions | Approved signals |

---

## New Connector Addition Flow

```
┌─────────────────────────────────────────────────────────────────────────────────────────────┐
│                        ADDING NEW CONNECTOR (Post-Onboarding)                               │
├─────────────────────────────────────────────────────────────────────────────────────────────┤
│                                                                                              │
│  USER ACTION                                                                                 │
│       │                                                                                      │
│       ▼                                                                                      │
│  ┌─────────┐     Opens        ┌─────────┐     OAuth flow      ┌─────────┐                  │
│  │ Settings│─────────────────▶│ Connector│───────────────────▶│  OAuth  │                  │
│  │  → Add  │                  │ Catalog  │                   │  Popup  │                  │
│  └─────────┘                  └─────────┘                   └────┬────┘                  │
│                                                                   │                         │
│                                                                   │ Auth success            │
│                                                                   ▼                         │
│  ┌─────────┐     Classify       ┌─────────┐     Immediate     ┌─────────┐                 │
│  │  Flow   │───────────────────▶│  CREAMY │──────────────────▶│   UI    │                 │
│  │ Type    │     (A/B/C)        │  SYNC   │     (~30s)        │ Refresh │                 │
│  └─────────┘                    └─────────┘                   └────┬────┘                 │
│       │                                                            │                        │
│       │                    Flow A: Shows AI Loader                 │                        │
│       │                    Flow B: Shows "Indexing..."             │                        │
│       │                    Flow C: Shows "Connected"               │                        │
│       │                                                            │                        │
│       │ 3 days later                                               │                        │
│       ▼                                                            ▼                        │
│  ┌─────────┐     All records    ┌─────────┐     Background      ┌─────────┐                │
│  │   FULL  │───────────────────▶│NORMALIZER│───────────────────▶│  Spine  │                │
│  │  SYNC   │                    │(8-stage) │                   │  SSOT   │                │
│  └─────────┘                    └─────────┘                   └─────────┘                │
│                                                                                              │
└─────────────────────────────────────────────────────────────────────────────────────────────┘
```

---

## Webhook Real-Time Sync

```
┌─────────────────────────────────────────────────────────────────────────────────────────────┐
│                              WEBHOOK FLOW                                                    │
├─────────────────────────────────────────────────────────────────────────────────────────────┤
│                                                                                              │
│  EXTERNAL SYSTEM                                                                             │
│  ┌─────────┐                                                                                 │
│  │Salesforce│─── Event: "Account Updated" ──────────────────────────────────────────────┐   │
│  └────┬────┘                                                                            │   │
│       │ Webhook POST                                                                     │   │
│       ▼                                                                                  │   │
│  ┌─────────┐     Validates      ┌─────────┐     Priority      ┌─────────┐               │   │
│  │ WEBHOOK │────────────────────▶│  QUEUE  │──────────────────▶│NORMALIZER│              │   │
│  │ INGRESS │     signature       │(High P) │                  │ (8-stage)│              │   │
│  └─────────┘                     └─────────┘                  └────┬────┘              │   │
│                                                                     │                     │   │
│                                                                     │ S8: Write           │   │
│                                                                     ▼                     │   │
│                                                                ┌─────────┐                │   │
│                                                                │  Spine  │────────────────┘   │
│                                                                │  SSOT   │   Triggers UI      │
│                                                                └────┬────┘   refresh          │
│                                                                     │                        │
│                                                                     │ WebSocket/SSE          │
│                                                                     ▼                        │
│                                                                ┌─────────┐                   │
│                                                                │    UI   │                   │
│                                                                │  Real-  │                   │
│                                                                │  time   │                   │
│                                                                └─────────┘                   │
│                                                                                              │
└─────────────────────────────────────────────────────────────────────────────────────────────┘
```

### Webhook vs Polling

| Method | Latency | Use Case |
|--------|---------|----------|
| **Webhook** | ~1-5 seconds | Real-time updates (Slack, Salesforce) |
| **Polling** | ~6 hours | Background sync, catch-up |
| **Delta Sync** | ~6 hours | Incremental changes |

---

## UI Hydration Flow

```
┌─────────────────────────────────────────────────────────────────────────────────────────────┐
│                              UI HYDRATION (L1)                                              │
├─────────────────────────────────────────────────────────────────────────────────────────────┤
│                                                                                              │
│  Workspace Mount                                                                             │
│       │                                                                                      │
│       ▼                                                                                      │
│  ┌─────────┐     Fetches      ┌─────────┐     Resolves      ┌─────────┐                   │
│  │Hydration│─────────────────▶│  BFF    │──────────────────▶│  Spine  │                   │
│  │ Fabric  │     manifest     │(Workflow)│    entities       │  SSOT   │                   │
│  └────┬────┘                  └─────────┘                  └─────────┘                   │
│       │                                                                                      │
│       │  Returns hydrated data                                                               │
│       ▼                                                                                      │
│  ┌─────────┐     Renders       ┌─────────┐     Lazy          ┌─────────┐                  │
│  │  Views  │──────────────────▶│Components│─────────────────▶│  Content│                  │
│  │  (L1)   │                   │          │                 │  Router │                  │
│  └─────────┘                   └─────────┘                 └─────────┘                  │
│                                                                                              │
│  Hydration Phases:                                                                           │
│  1. CONFIG    - Resolve provider binding                                                     │
│  2. SKELETON  - Fetch in progress (show skeleton)                                           │
│  3. PARTIAL   - Stale cache served, background refresh                                      │
│  4. COMPLETE  - Fully hydrated                                                             │
│  5. STALE     - Past TTL, serving old data                                                 │
│                                                                                              │
└─────────────────────────────────────────────────────────────────────────────────────────────┘
```

---

## Data Flow Summary Table

| Stage | From | To | Action | Trigger |
|-------|------|-----|--------|---------|
| **OAuth** | User | Connector | Auth grant | Click "Connect" |
| **Creamy** | Connector | Loader | ~10 records | OAuth success |
| **Normalizer S1-S7** | Loader | Pipeline | Transform/validate | Queue message |
| **Normalizer S8** | Pipeline | Spine | Write to SSOT | Stage 7 complete |
| **L2 Think** | Spine | Intelligence | Analyze patterns | Spine write event |
| **UI Hydrate** | Spine | Workspace | Render views | User navigation |
| **Full Sync** | Connector | Loader | All records | 3 days after Creamy |
| **Delta Sync** | Connector | Loader | Changes | Every 6 hours |
| **Webhook** | Connector | Webhook Ingress | Real-time event | External trigger |

---

## Key Architectural Principles

1. **Spine as SSOT**: All data flows TO Spine, UI reads FROM Spine
2. **8-Stage Pipeline**: Every record passes through all normalizer stages
3. **Event-Driven L2**: Intelligence layer reacts to Spine writes
4. **Progressive Sync**: Creamy (fast) → Full (complete) → Delta (continuous)
5. **Webhook Priority**: Real-time events skip queue priority
6. **Provider-Agnostic Hydration**: UI doesn't know data source

---

## File Locations

| Component | Path |
|-----------|------|
| **Normalizer** | `services/normalizer/src/index.ts` |
| **Pipeline** | `services/pipeline/src/index.ts` |
| **Loader** | `services/connector/src/index.ts` |
| **Spine** | `services/spine-v2/src/index.ts` |
| **Think (L2)** | `services/intelligence/src/think.ts` |
| **Hydration Fabric** | `apps/web/src/components/hydration/` |
| **Content Router** | `apps/web/src/components/workspace/content-router.tsx` |
| **Webhook Ingress** | `services/webhook-ingress/src/index.ts` |
