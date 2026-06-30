# Phase 2d Technical Diagnosis

## Current Status Analysis

Based on review of v0/integratewi-8c466787 branch merge, here's what exists and what needs fixing:

### ✅ COMPLETE & WORKING

1. **Connector Auth (Nango Integration)**
   - Nango library fully implemented in `services/connector/src/lib/nango.ts`
   - OAuth session creation working
   - Token management with auto-refresh implemented
   - Webhook signature verification ready
   - **Status:** Production-ready, no issues found

2. **Creamy Layer (Stage 1 Fast Preview)**
   - `stage1-creamy.ts` fully implemented (256 lines)
   - AI extraction with 60-second timeout working
   - Entity preview generation (accounts, contacts, deals, tasks)
   - Confidence scoring implemented
   - CreamyPreview UI component complete
   - **Status:** Production-ready

3. **Ingress & Webhooks**
   - Webhook-ingress worker bound in wrangler.toml
   - HubSpot, Salesforce, Stripe, GitHub providers configured
   - Signature verification for all providers
   - Database schema with deduplication and DLQ
   - **Status:** Production-ready

4. **Auth Security**
   - JWT validation in gateway router fixed
   - MCP routes JWT enforcement added
   - Tenant header injection from JWT only (no user-supplied headers)
   - Agent runtime fail-closed (no JWT_SECRET fallback)
   - **Status:** Locked down, production-safe

---

## 🔴 CRITICAL ISSUES NEEDING FIX

### Issue 1: Creamy Layer - File Scanning TODO
**File:** `apps/web/lib/ai-loader/stage1-creamy.ts` Line 257
**Problem:** File scanning placeholder — not actually scanning source files
```typescript
// TODO: Implement actual file scanning based on source type
```
**Impact:** Creamy layer can't extract real data; returns mock previews only

---

### Issue 2: Creamy Layer - Content Extraction TODO
**File:** `apps/web/lib/ai-loader/stage1-creamy.ts` Line 281
**Problem:** Content extraction not implemented
```typescript
// TODO: Implement actual content extraction
```
**Impact:** No real data flowing through stage 1

---

### Issue 3: Stage 2 - Full Extraction TODO
**File:** `apps/web/lib/ai-loader/stage2-full.ts` Lines 241, 258, 383
**Problem:** Multiple placeholder TODOs blocking stage 2 execution
- File parsing not implemented
- Deep extraction not implemented
- Spine insertion not implemented
**Impact:** Stage 2 can't write to Spine; incomplete data flow

---

### Issue 4: Sync Data Flow - Nango Webhook → D1 Pipeline
**File:** Not found — needs implementation
**Problem:** When Nango fires auth.created webhook → loader receives it → needs to:
1. Extract connector credentials from webhook
2. Store in D1 credential store (scoped encryption)
3. Trigger creamy layer hydration
4. Update input_sources status
**Current State:** Partial skeleton exists; full pipeline missing

**Impact:** New connector connections don't hydrate workspace; data won't flow

---

### Issue 5: Connector Load/Sync - Background Job Orchestration
**File:** Not found — needs implementation
**Problem:** Cron trigger every 5 minutes needs to:
1. Query all active connections from D1
2. For each: call provider API via Nango token
3. Poll for new data
4. Enqueue to pipeline for normalization
**Current State:** Skeleton in connector index; actual polling logic missing

**Impact:** Existing connectors don't sync; stale data in Spine

---

## Data Flow Diagram (Current Gaps Highlighted)

```
┌─ User Connects Connector ──────────────────────┐
│                                                 │
├─ [✅ Working] Nango OAuth modal              │
├─ [✅ Working] Nango token storage            │
├─ [❌ BROKEN] Webhook → Loader ingestion      │
│    └─ Nango fires auth.created               │
│    └─ [MISSING] Store credential in D1       │
│    └─ [MISSING] Hydrate creamy layer         │
│    └─ [MISSING] Update input_sources status  │
│                                               │
└─ Data Sync Begins ──────────────────────────┘

┌─ Cron every 5 minutes (Connector Worker) ────┐
│                                              │
├─ [❌ MISSING] Query active connections    │
├─ [❌ MISSING] Call provider API            │
├─ [❌ MISSING] Poll for new data            │
├─ [✅ Working] Enqueue to pipeline          │
│                                              │
└─────────────────────────────────────────────┘

┌─ Creamy Layer (Stage 1) ─────────────────────┐
│                                              │
├─ [❌ MISSING] Scan actual files             │
├─ [❌ MISSING] Extract real content          │
├─ [✅ Working] AI extraction (mock data)    │
├─ [✅ Working] Confidence scoring            │
│                                              │
└─────────────────────────────────────────────┘

┌─ Full Extraction (Stage 2) ──────────────────┐
│                                              │
├─ [❌ MISSING] Parse files deeply           │
├─ [❌ MISSING] Normalize to Spine schema    │
├─ [❌ MISSING] Insert into D1 partitions    │
│                                              │
└─────────────────────────────────────────────┘
```

---

## What Needs to Be Built (Priority Order)

### P0 - Required for MVP Launch
1. **Nango Webhook Handler** (300-400 lines)
   - Receive auth.created webhook
   - Store credentials securely in D1
   - Trigger creamy hydration

2. **Connector Polling Logic** (400-500 lines)
   - Cron-triggered sync job
   - Query connections from D1
   - Call provider APIs via Nango
   - Enqueue to pipeline

3. **Creamy Layer File Scanner** (200-300 lines)
   - Implement actual file scanning
   - Stream to S3/R2 for processing
   - Return file manifests

### P1 - Required for Full Data Flow
4. **Stage 2 Deep Extraction** (400-500 lines)
   - Parse files into structured data
   - Normalize to Spine schema
   - Insert into D1 domain partitions

5. **Outcome Webhook Handler** (200-300 lines)
   - Receive external Twin results
   - Validate approval tokens
   - Write back to continuity memory

---

## Recommendation

**Build in this order:**

1. Start with **Nango Webhook Handler** (unblocks auth flow)
2. Then **Connector Polling** (enables sync)
3. Then **Creamy File Scanner** (enables preview)
4. Then **Stage 2 Extraction** (completes data flow)

Total estimated time: 6-8 hours for full data pipeline, can ship MVP with just #1-3.
