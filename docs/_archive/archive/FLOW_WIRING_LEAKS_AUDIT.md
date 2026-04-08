# Flow Wiring Leaks Audit

## Date: 2024-05-11
## Auditor: Kimi Code

---

## LEAKS FOUND

### 🔴 CRITICAL: Python Intelligence Not Wired

**Location**: `services/intelligence/src/index.ts` (queue consumer)

**Issue**: Signal queue consumer doesn't call Python Intelligence for B5-B7 bucket analysis.

**Current Code**:
```typescript
// Lines 148-288: processes signals but never calls Python service
// Only uses cached entity and basic govern checks
```

**Impact**: No AI-generated signals, no churn risk detection, no health analysis.

**Fix**: Add Python Intelligence call in signal processing.

---

### 🟠 HIGH: Knowledge Queue Fire-and-Forget

**Location**: `services/normalizer/src/index.ts` (extract stage)

**Issue**: Knowledge queue send is wrapped in `.catch()` but errors are only logged. Flow B content could be lost.

**Current Code** (lines 222-243):
```typescript
env.KNOWLEDGE_QUEUE.send({...}).catch((err) =>
  console.warn(`[Normalizer:extract] Knowledge queue send failed (non-fatal): ${err?.message}`)
);
```

**Impact**: Documents uploaded may not get chunked/embedded.

**Fix**: Add retry logic and DLQ for Knowledge queue failures.

---

### 🟠 HIGH: No Real-Time Broadcast Triggers

**Location**: `services/pipeline/src/index.ts` (after Spine write)

**Issue**: After successful Spine write, no event is broadcast to WebSocket/SSE for real-time UI updates.

**Current Code**: Sectorize completes but doesn't notify BFF/stream gateway.

**Impact**: UI doesn't auto-refresh when new data arrives.

**Fix**: Add broadcast call to BFF after Spine write.

---

### 🟡 MEDIUM: Flow C D1 Buffer → Triage Gap

**Location**: `services/knowledge/src/iq-hub.ts`

**Issue**: IQ Hub has session endpoints but no clear D1 buffer landing zone for Flow C content.

**Current Code**: Sessions go directly to Supabase, skipping the D1 buffer → Triage flow.

**Impact**: No 7-day memory, no triage bot evaluation before storage.

**Fix**: Add D1 buffer table and Triage Bot consumer.

---

### 🟡 MEDIUM: Incomplete Triage Approval Flow

**Location**: `services/knowledge/src/memory-consolidator.ts`

**Issue**: Consolidator expects `approval_status = 'approved'` but no API endpoint updates this field.

**Current Code** (lines 561-601):
```typescript
// Fetches from triage_results with approval_status filter
// But where is the PATCH endpoint to set approval_status?
```

**Impact**: Approved items never get promoted to compounding space.

**Fix**: Add PATCH `/api/v1/knowledge/triage/:id` endpoint.

---

### 🟢 LOW: Missing Circuit Breaker for Python

**Location**: `services/workflow/src/index.ts` (proxyPythonAnalyze)

**Issue**: Direct proxy to Python without circuit breaker pattern.

**Impact**: Python downtime could cascade to workflow service.

**Fix**: Add circuit breaker wrapper.

---

## WIRING STATUS SUMMARY

| Flow Component | Status | Notes |
|----------------|--------|-------|
| **Flow A** | | |
| Connector → Pipeline Queue | ✅ | Wired via loader |
| Pipeline 8-Stage | ✅ | Implemented |
| Spine Write | ✅ | Working |
| Signal Queue Emit | ✅ | Configured |
| **Flow B** | | |
| Document Upload → R2 | ✅ | Implemented |
| Pipeline → Spine (metadata) | ✅ | Working |
| Pipeline → Knowledge Queue | ⚠️ | Fire-and-forget |
| Knowledge Consumer | ✅ | Implemented |
| Embedding Generation | ⚠️ | Needs verification |
| **Flow C** | | |
| D1 Buffer Landing | ❌ | Not implemented |
| Triage Bot | ⚠️ | Partial |
| User Approval API | ❌ | Missing PATCH endpoint |
| Memory Consolidator | ✅ | Implemented |
| **Cognitive Loop** | | |
| Signal Queue Consumer | ✅ | Working |
| Python Intelligence | ❌ | Not called |
| Think → Govern | ✅ | Wired |
| Govern → HITL | ✅ | Working |
| HITL → Act | ✅ | Working |
| **Real-Time** | | |
| WebSocket Durable Object | ✅ | Implemented |
| Broadcast Triggers | ❌ | Not wired |
| HITL Notifications | ⚠️ | Partial |

---

## FIX PRIORITY ORDER

1. **Wire Python Intelligence** - Critical for AI features
2. **Add Real-Time Broadcasts** - Critical for UX
3. **Fix Knowledge Queue Reliability** - High for Flow B
4. **Complete Flow C Triage API** - Medium
5. **Add D1 Buffer for Flow C** - Medium
6. **Add Circuit Breakers** - Low (hardening)

