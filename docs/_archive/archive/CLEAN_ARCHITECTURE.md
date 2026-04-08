# Clean Architecture: Two Paths, Three Flows

## Overview

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                           TWO ENTRY POINTS                                       │
├─────────────────────────────────────────────────────────────────────────────────┤
│                                                                                  │
│  PATH 1: ONBOARDING (First-Time User)                                           │
│  ═════════════════════════════════════                                           │
│                                                                                  │
│  Landing → Onboarding Flow → Auth → Connectors → Schema Selector                │
│                                                              ↓                   │
│                                                    ┌─────────────────┐          │
│                                                    │  AI LOADER      │          │
│                                                    │  (Creamy Layer) │          │
│                                                    │  • Phase 1 only │          │
│                                                    │  • ~60 seconds  │          │
│                                                    └────────┬────────┘          │
│                                                             ↓                    │
│                                                    ┌─────────────────┐          │
│                                                    │  NORMALIZER     │          │
│                                                    │  (8 Stages)     │          │
│                                                    │  • Creamy only  │          │
│                                                    └────────┬────────┘          │
│                                                             ↓                    │
│                                                    ┌─────────────────┐          │
│                                                    │ WORKPLACE       │          │
│                                                    │ LOADING SCREEN  │          │
│                                                    │ (User sees      │          │
│                                                    │  progress)      │          │
│                                                    └────────┬────────┘          │
│                                                             ↓                    │
│                                              ┌──────────────┴────────┐          │
│                                              │                        │          │
│                                              ▼                        ▼          │
│                                    ┌─────────────────┐    ┌─────────────────┐   │
│                                    │ USER SEES       │    │ BACKGROUND      │   │
│                                    │ WORKPLACE L1    │    │ JOB CREATED     │   │
│                                    │ (Ready to use)  │    │                 │   │
│                                    │                 │    │ Loader Stage 2  │   │
│                                    │ • Dashboard     │    │ Normalizer St 2 │   │
│                                    │ • Accounts      │    │ Continue in     │   │
│                                    │ • etc.          │    │ queue           │   │
│                                    └─────────────────┘    └─────────────────┘   │
│                                                                                  │
│  PATH 2: WORKPLACE (Existing User - Add Connector)                              │
│  ═════════════════════════════════════════════════                               │
│                                                                                  │
│  Workplace L1 → Connector Page → Click Integration → Auth Flow                  │
│                                                              ↓                   │
│                                                    ┌─────────────────┐          │
│                                                    │ SCHEMA UPDATOR  │          │
│                                                    │ (Add new entity │          │
│                                                    │  types to config)│          │
│                                                    └────────┬────────┘          │
│                                                             ↓                    │
│                                                    ┌─────────────────┐          │
│                                                    │ FLOW ROUTER     │          │
│                                                    │ (A/B/C decision)│          │
│                                                    └─────┬───┬───┬────┘          │
│                                                          │   │   │               │
│                                    ┌─────────────────────┘   │   └─────────────┐│
│                                    │                         │                  ││
│                                    ▼                         ▼                  ▼│
│                              ┌──────────┐            ┌──────────┐        ┌──────────┐
│                              │ FLOW A   │            │ FLOW B   │        │ FLOW C   │
│                              │ (Start   │            │ (Start   │        │ (Start   │
│                              │  sync)   │            │  sync)   │        │  ingest) │
│                              └──────────┘            └──────────┘        └──────────┘
│                                                                                  │
└─────────────────────────────────────────────────────────────────────────────────┘
```

---

## Three Flows Detail

### FLOW A: Structured (CRM/Support Systems)

```
Connector Auth Complete
        ↓
┌─────────────────┐
│   FLOW ROUTER   │
│   classifies: A │
└────────┬────────┘
         ↓
┌─────────────────┐
│   LOADER        │
│   handleSync()  │
│                 │
│   • Phase:      │
│     "creamy"    │
│   • Bounded     │
│     extract     │
│   • Enqueue to  │
│     PIPELINE    │
└────────┬────────┘
         ↓
┌─────────────────┐
│  PIPELINE_QUEUE │
│  (8 Stages)     │
│                 │
│  1. Analyze     │
│  2. Classify    │
│  3. Filter      │
│  4. Refine      │
│  5. Extract     │
│  6. Validate    │
│  7. Sanity      │
│  8. Sectorize   │
└────────┬────────┘
         ↓
┌─────────────────┐
│  SPINE WRITE    │
│  (SSOT)         │
│                 │
│  • entity_type  │
│  • source       │
│  • source_id    │
│  • data {}      │
└────────┬────────┘
         ↓
    ┌────┴────┐
    │         │
    ▼         ▼
┌────────┐ ┌────────┐
│SIGNAL  │ │BROADCAST│
│QUEUE   │ │TO UI    │
│(B5-B7) │ │         │
└────────┘ └────────┘
```

**Examples**: Zoho CRM, Zendesk, Freshdesk, Salesforce, HubSpot

---

### FLOW B: Unstructured (Communication/Document Systems)

```
Connector Auth Complete
        ↓
┌─────────────────┐
│   FLOW ROUTER   │
│   classifies: B │
└────────┬────────┘
         ↓
┌─────────────────┐
│   LOADER        │
│   handleSync()  │
│                 │
│   • Extract     │
│     documents   │
│   • Files to R2 │
│   • Metadata to │
│     PIPELINE    │
└────────┬────────┘
         ↓
┌─────────────────┐
│  PIPELINE_QUEUE │
│  (8 Stages)     │
│                 │
│  • Text extract │
│  • NLP enrich   │
│  • Dual write   │
└────────┬────────┘
         ↓
    ┌────┴────┐
    │         │
    ▼         ▼
┌────────┐ ┌────────┐
│ SPINE  │ │KNOWLEDGE│
│ (refs) │ │QUEUE    │
│        │ │         │
│• files │ │• chunk  │
│• extr. │ │• embed  │
└────────┘ └────────┘
                ↓
           ┌────────┐
           │pgVector│
           │(search)│
           └────────┘
```

**Examples**: Gmail, Outlook, Slack, Teams, Notion, Drive

---

### FLOW C: AI/Knowledge (AI Systems)

```
AI Source (MCP/Slack/AI)
        ↓
┌─────────────────┐
│   D1 BUFFER     │
│   (Edge ingest) │
│                 │
│  • Short-term   │
│  • 7-day TTL    │
└────────┬────────┘
         ↓
┌─────────────────┐
│  TRIAGE BOT     │
│                 │
│  • Value-add    │
│    scoring      │
│  • Duplicate    │
│    detection    │
│  • Write to     │
│    Triage Space │
└────────┬────────┘
         ↓
┌─────────────────┐
│  TRIAGE SPACE   │
│  (Supabase)     │
│                 │
│  • Pending      │
│  • Awaiting     │
│    user review  │
└────────┬────────┘
         ↓
┌─────────────────┐
│  USER ACTION    │
│                 │
│  • Approve →    │
│    Compounding  │
│  • Discard →    │
│    Archive      │
│  • Defer →      │
│    Keep pending │
└─────────────────┘
```

**Examples**: AI Chat, MCP, Custom AI, Triage Bot

---

## Onboarding Flow: Detailed Sequence

### Phase 1: User-Facing (Blocking)

```typescript
// User clicks "Connect" during onboarding
async function onboardingConnectorFlow(connectorId: string) {
  
  // 1. OAuth flow
  const authResult = await connectorService.authenticate(connectorId);
  
  // 2. Schema Selector - what entity types to sync
  const selectedEntities = await schemaSelector.show({
    connector: connectorId,
    availableTypes: ['contact', 'account', 'deal', 'activity'],
    recommended: ['contact', 'account'], // Based on domain
  });
  
  // 3. Update tenant schema config
  await api.post('/workspace/initialize-spine', {
    connector: connectorId,
    entityTypes: selectedEntities,
  });
  
  // 4. TRIGGER CREAMY LAYER (AI Loader)
  const loaderJob = await loaderService.startCreamyLayer({
    connector: connectorId,
    entityTypes: selectedEntities,
    phase: 'creamy', // Phase 1 only
    limit: 100, // Bounded
  });
  
  // 5. Show AI Loader UI with progress
  showLoaderUI({
    title: 'AI is analyzing your data...',
    progress: loaderJob.progress, // Real-time updates
    eta: '60 seconds',
  });
  
  // 6. Wait for Creamy completion (blocking)
  await loaderJob.waitForCompletion();
  
  // 7. TRIGGER NORMALIZER (8 stages on Creamy data)
  const normalizerJob = await normalizerService.processCreamy({
    jobId: loaderJob.id,
  });
  
  // 8. Show Workplace Loading screen
  showWorkplaceLoading({
    message: 'Preparing your workspace...',
    progress: normalizerJob.progress,
  });
  
  // 9. Wait for Normalizer completion
  await normalizerJob.waitForCompletion();
  
  // 10. Mark onboarding complete, redirect to Workplace
  await api.post('/workspace/complete-onboarding');
  
  // 11. BACKGROUND: Create Stage 2 job for remaining data
  await queueService.createBackgroundJob({
    type: 'CONTINUOUS_SYNC',
    connector: connectorId,
    phases: ['needed', 'delta'],
    startAfter: 'immediate',
  });
  
  // User sees Workplace L1 immediately
  navigate('/app');
}
```

### Phase 2: Background (Non-blocking)

```typescript
// After user is in Workplace, continue sync
async function backgroundSyncJob(job: SyncJob) {
  
  // 1. Loader Stage 2 - Needed phase
  const neededData = await loaderService.syncPhase({
    connector: job.connector,
    phase: 'needed',
    // More comprehensive than Creamy
  });
  
  // 2. Enqueue to Normalizer Stage 2
  await pipelineQueue.send({
    stage: 'analyze',
    payload: neededData,
    priority: 'low', // Don't block user
  });
  
  // 3. Set up Delta sync (continuous)
  await loaderService.scheduleDeltaSync({
    connector: job.connector,
    interval: '5m',
  });
}
```

---

## Workplace Flow: Add Connector

```typescript
// User in Workplace L1 clicks "Add Integration"
async function workplaceAddConnector(connectorId: string) {
  
  // 1. OAuth (same as onboarding)
  const authResult = await connectorService.authenticate(connectorId);
  
  // 2. Schema Updator - add new types to existing schema
  const newEntityTypes = await schemaUpdator.show({
    connector: connectorId,
    existingTypes: currentSchema.types,
    newTypes: connectorSchema.types,
  });
  
  // 3. Update schema (additive only)
  await api.patch('/workspace/schema', {
    addTypes: newEntityTypes,
  });
  
  // 4. FLOW ROUTER - classify A/B/C
  const flowType = flowClassifier.classify(connectorId);
  // Returns: 'A' | 'B' | 'C'
  
  // 5. Route to appropriate flow
  switch (flowType) {
    case 'A':
      await startFlowA({ connector: connectorId });
      break;
    case 'B':
      await startFlowB({ connector: connectorId });
      break;
    case 'C':
      await startFlowC({ connector: connectorId });
      break;
  }
  
  // 6. Show notification (non-blocking)
  showNotification({
    type: 'info',
    message: `${connectorId} connected. Sync in progress...`,
  });
  
  // User stays in Workplace, sync happens in background
}
```

---

## API Contracts

### Initialize Spine (Onboarding)

```typescript
// POST /api/v1/workspace/initialize-spine
interface InitializeSpineRequest {
  domain: 'CS' | 'SALES' | 'REVOPS' | ...;
  industry?: string;
  department?: string;
  connectors: Array<{
    provider: string;
    entityTypes: string[];
    flowType: 'A' | 'B' | 'C';
  }>;
}

interface InitializeSpineResponse {
  tenantConfig: {
    id: string;
    domain: string;
    allowedEntityTypes: string[];
    depthMatrix: Record<string, any>;
  };
  syncJobs: Array<{
    jobId: string;
    connector: string;
    status: 'pending' | 'running' | 'completed';
    phase: 'creamy' | 'needed' | 'delta';
    progress: number;
  }>;
}
```

### AI Loader (Creamy Layer)

```typescript
// POST /api/v1/loader/creamy
interface CreamyLoaderRequest {
  connector: string;
  entityTypes: string[];
  options?: {
    limit?: number; // default: 100
    since?: string; // date filter
  };
}

interface CreamyLoaderResponse {
  jobId: string;
  status: 'running' | 'completed' | 'failed';
  progress: {
    total: number;
    processed: number;
    percentage: number;
  };
  extractedCount: number;
  pipelineQueueSize: number;
}
```

### Normalizer (8-Stage Pipeline)

```typescript
// POST /api/v1/pipeline/process
interface PipelineProcessRequest {
  jobId: string;
  stage: 'analyze' | 'classify' | 'filter' | 'refine' | 'extract' | 'validate' | 'sanity' | 'sectorize';
  payload: PipelinePayload;
}

interface PipelineProcessResponse {
  nextStage: string | null;
  result: {
    entityType: string;
    spineId?: string;
    status: 'created' | 'updated' | 'filtered';
  };
}
```

### Complete Onboarding

```typescript
// POST /api/v1/workspace/complete-onboarding
interface CompleteOnboardingRequest {
  onboardingData: {
    domain: string;
    connectors: string[];
    preferences: Record<string, any>;
  };
}

interface CompleteOnboardingResponse {
  success: boolean;
  redirectUrl: '/app';
  backgroundJobs: Array<{
    jobId: string;
    type: 'CONTINUOUS_SYNC';
    status: 'queued';
  }>;
}
```

---

## Frontend Response Contracts

### Loader Progress (WebSocket/SSE)

```typescript
interface LoaderProgressEvent {
  type: 'loader_progress';
  jobId: string;
  data: {
    phase: 'creamy' | 'needed' | 'delta';
    status: 'running' | 'completed';
    progress: {
      total: number;
      processed: number;
      percentage: number;
    };
    currentAction: string; // "Extracting contacts from HubSpot..."
    eta: number; // seconds remaining
  };
}
```

### Normalizer Progress

```typescript
interface NormalizerProgressEvent {
  type: 'normalizer_progress';
  jobId: string;
  data: {
    stage: string;
    status: 'running' | 'completed';
    entitiesProcessed: number;
    entitiesWritten: number;
    currentEntity?: string;
  };
}
```

### Workplace Ready

```typescript
interface WorkplaceReadyEvent {
  type: 'workplace_ready';
  data: {
    tenantId: string;
    domain: string;
    entityCounts: Record<string, number>;
    hydrationBucket: 'B3' | 'B4' | 'B5'; // Initial bucket after Creamy
  };
}
```

---

## Database Schema

### Onboarding State

```sql
-- tenant_onboarding_state
create table tenant_onboarding_state (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid references auth.users(id),
  status text check (status in ('in_progress', 'completed')),
  current_step text,
  completed_steps text[],
  connectors_config jsonb, -- { provider, entityTypes, flowType }
  creamy_job_id text,
  normalizer_job_id text,
  created_at timestamptz default now(),
  completed_at timestamptz
);

-- sync_jobs (for background processing)
create table sync_jobs (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid references auth.users(id),
  connector text not null,
  flow_type text check (flow_type in ('A', 'B', 'C')),
  phase text check (phase in ('creamy', 'needed', 'delta')),
  status text check (status in ('pending', 'running', 'completed', 'failed')),
  progress jsonb default '{}',
  payload jsonb,
  created_at timestamptz default now(),
  started_at timestamptz,
  completed_at timestamptz
);
```

---

## Implementation Checklist

### Backend

- [ ] `POST /workspace/initialize-spine` - Schema setup
- [ ] `POST /loader/creamy` - Bounded initial sync
- [ ] Pipeline 8-stage consumer with progress events
- [ ] `POST /workspace/complete-onboarding` - Mark complete + background jobs
- [ ] Background job processor for Stage 2
- [ ] Flow classifier (A/B/C routing)
- [ ] WebSocket/SSE for real-time progress

### Frontend

- [ ] Onboarding flow with 6 steps
- [ ] Schema Selector component
- [ ] AI Loader UI with progress bar
- [ ] Workplace Loading screen
- [ ] Connector Page (L1)
- [ ] Flow router integration
- [ ] Real-time progress subscription

### Integration

- [ ] Landing → Onboarding routing
- [ ] Auth integration in onboarding
- [ ] Connector OAuth during onboarding
- [ ] Workplace L1 after onboarding
- [ ] L2 (Intelligence) from Workplace

---

**Status**: Clean architecture defined, ready for implementation ✅
