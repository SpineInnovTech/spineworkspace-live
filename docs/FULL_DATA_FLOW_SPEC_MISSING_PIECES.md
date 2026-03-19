# FULL_DATA_FLOW_SPEC.md — Missing Pieces Analysis

## What's Actually Missing for Real Implementation

The spec document is comprehensive in describing **WHAT** should happen, but lacks critical details for **HOW** to implement it.

---

## 1. Real Service Integration Details

### Missing: Service-to-Service API Contracts

The spec describes flows but doesn't provide concrete API contracts between services:

```typescript
// MISSING: Actual request/response types for inter-service calls

// Example: Normalizer → Spine write
interface SpineWriteRequest {
  tenant_id: string;
  entity_type: string;
  entities: Array<{
    name: string;
    source: string;
    source_id: string;
    data: Record<string, unknown>;
  }>;
  trace_id: string;
  // MISSING: What does Spine return?
  // MISSING: Error response format?
  // MISSING: Retry/backoff strategy?
}

// Example: Think → Govern check
interface GovernCheckRequest {
  action_proposal: ActionProposal;
  tenant_id: string;
  user_id: string;
  // MISSING: What policies are checked?
  // MISSING: How is risk level calculated?
}
```

### Missing: Service Bindings Configuration

```toml
# The spec mentions Wrangler bindings but doesn't show:
# - How services actually bind to each other
# - Retry configurations
# - Timeout settings
# - Circuit breaker settings
```

---

## 2. Database Schema (Incomplete)

### Missing: Complete Table Schemas

The spec references tables but doesn't provide full schema:

```sql
-- Mentioned but not fully defined:
-- - spine_schema_registry (what columns?)
-- - actions table (what's the exact schema?)
-- - triage_items (comprehensive schema?)
-- - decision_memory (schema?)
-- - entity360_cache (D1 schema?)
```

### Missing: Migration Files Location

The spec says migrations exist but doesn't map them to the spec sections.

---

## 3. Real Data Transformation Examples

### Missing: Pipeline Stage Examples

The spec describes 8 stages but doesn't show **real data transformations**:

```javascript
// MISSING: Real example of data through pipeline

// Input (from HubSpot webhook):
{
  "objectType": "CONTACT",
  "properties": {
    "firstname": "John",
    "lastname": "Doe",
    "email": "john@example.com",
    "hs_object_id": "12345"
  }
}

// MISSING: What does each stage produce?
// S1 (Analyzer): ???
// S2 (Classifier): ???
// S3 (Filter): ???
// S4 (Refiner): ???
// S5 (Extractor): ???
// S6 (Validator): ???
// S7 (Router): ???
// S8 (Writers): Output to Spine

// Output (to Spine):
{
  "entity_type": "contact",
  "name": "John Doe",
  "source": "hubspot",
  "source_id": "12345",
  "data": {
    "first_name": "John",
    "last_name": "Doe",
    "email": "john@example.com"
  }
}
```

---

## 4. Error Handling & Edge Cases

### Missing: Error Scenarios

The spec covers happy path extensively but misses:

```typescript
// MISSING: What happens when...

// 1. Normalizer filter drops a record (is it logged? where?)
// 2. Spine write fails (retry? DLQ?)
// 3. Think proposal generation fails
// 4. Govern check times out
// 5. HITL approval expires
// 6. Act execution fails (partial writes? compensation?)
// 7. Connector sync fails mid-batch
// 8. Schema Router returns empty allowed types
```

### Missing: DLQ Handling

```typescript
// Spec mentions DLQ but doesn't specify:
// - Who consumes DLQ?
// - What happens to DLQ messages?
// - Alerting/monitoring for DLQ?
// - Retry from DLQ possible?
```

---

## 5. Real-Time Updates (Missing)

### Missing: WebSocket/SSE Implementation

```typescript
// Spec mentions "real-time" but doesn't show:

// How does UI get notified when:
// - New entity created in Spine
// - Think generates proposal
// - HITL task created
// - Action executed

// WebSocket events format:
interface RealtimeEvent {
  type: "entity_created" | "proposal_ready" | "hitl_task" | "action_complete";
  tenant_id: string;
  payload: ???; // MISSING: Real payload shapes
  timestamp: string;
}
```

---

## 6. Hydration Bucket Implementation

### Missing: Bucket Promotion Logic

```typescript
// Spec defines B0-B7 but doesn't show:

// How does an entity move from B3 → B4 → B5?
// What triggers promotion?
// Who calculates bucket?
// Where is bucket stored?

interface HydrationBucket {
  entity_id: string;
  current_bucket: "B3" | "B4" | "B5" | "B6" | "B7";
  promotion_criteria: {
    // MISSING: Exact rules for promotion
  };
}
```

---

## 7. Flow C Implementation Details

### Missing: Triage Center Bot Logic

```typescript
// Spec describes Triage Bot but doesn't show:

interface TriageBotLogic {
  // How does bot evaluate "value-add"?
  relevance_score: ???;  // Algorithm?
  quality_threshold: ???; // Configurable?
  deduplication: ???;    // How implemented?
  
  // 7-day memory implementation
  memory_store: ???;     // D1 table schema?
  memory_retrieval: ???; // Query pattern?
}
```

---

## 8. Python Intelligence Integration

### Missing: Actual Python Service Wiring

```typescript
// Spec mentions Python service but doesn't show:

// How is Python service deployed?
// How do Workers call Python?
// What happens when Python is down?

interface PythonIntelligenceConfig {
  url: string;
  timeout: number;      // ???
  retry_policy: ???;    // ???
  fallback_behavior: ???; // When Python unavailable
}
```

---

## 9. Testing Strategy (Missing)

### Missing: How to Test Flows

```typescript
// No guidance on:
// - Unit testing each stage
// - Integration testing full flow
// - Mocking external connectors
// - Testing error scenarios
// - Load testing pipeline
```

---

## 10. Monitoring & Observability Gaps

### Missing: Metrics & Alerting

```typescript
// Spec mentions correlation_id but doesn't define:

interface Metrics {
  // Pipeline
  pipeline_stage_latency: ???;  // Prometheus? Datadog?
  pipeline_error_rate: ???;
  dlq_depth: ???;
  
  // Cognitive loop
  think_proposal_latency: ???;
  hitl_queue_depth: ???;
  action_execution_latency: ???;
  
  // Business
  entities_synced_per_hour: ???;
  creamy_completion_time: ???;
}
```

---

## 11. Security Implementation Details

### Missing: Authorization Details

```typescript
// Spec mentions RBAC but doesn't show:

// Who can approve what actions?
// Role hierarchy?
// Permission inheritance?

interface Authorization {
  roles: ["admin", "manager", "user"]; // What about CSM-specific roles?
  permissions: {
    approve_high_risk: ???;
    approve_medium_risk: ???;
    view_audit_logs: ???;
  };
}
```

---

## 12. Configuration Management

### Missing: Environment-Specific Configs

```yaml
# Spec mentions env vars but doesn't map them:

# Development:
PYTHON_INTELLIGENCE_URL: ???
ENABLE_PYTHON_ANALYSIS: ???
ENABLE_SIGNALS: ???
SIGNAL_READY_BUCKETS: "B5,B6,B7"

# Production:
# Different values? How managed?
```

---

## Summary Table

| Component | Spec Coverage | Implementation Detail | Priority |
|-----------|--------------|----------------------|----------|
| Flow A/B/C concepts | ✅ Comprehensive | - | - |
| Service API contracts | 🟡 Mentioned | ❌ Missing | P0 |
| Database schemas | 🟡 Partial | ❌ Incomplete | P0 |
| Data transformations | 🟡 Conceptual | ❌ No examples | P0 |
| Error handling | 🟡 Mentioned | ❌ Not detailed | P0 |
| Real-time updates | 🟡 Mentioned | ❌ No implementation | P1 |
| Hydration buckets | 🟡 Defined | ❌ Promotion logic missing | P1 |
| Flow C triage bot | 🟡 Described | ❌ Algorithm missing | P1 |
| Python integration | 🟡 Mentioned | ❌ Wiring details | P1 |
| Testing strategy | ❌ Not covered | ❌ Missing | P1 |
| Monitoring | 🟡 Partial | ❌ Metrics undefined | P2 |
| Security details | 🟡 Mentioned | ❌ RBAC specifics | P2 |
| Configuration | 🟡 Mentioned | ❌ Env mapping | P2 |

---

## Recommendation

The spec needs companion documents:

1. **API_CONTRACTS.md** — Request/response types for all inter-service calls
2. **DATABASE_SCHEMA.md** — Complete table schemas with migrations
3. **DATA_TRANSFORMATION_EXAMPLES.md** — Real examples through pipeline
4. **ERROR_HANDLING.md** — Error scenarios and recovery procedures
5. **REALTIME_WIRING.md** — WebSocket/SSE implementation
6. **DEPLOYMENT_GUIDE.md** — Service bindings, env vars, infrastructure

Or, the spec needs to be updated to include these implementation details inline.
