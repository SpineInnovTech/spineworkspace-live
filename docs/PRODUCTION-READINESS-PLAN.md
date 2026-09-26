# SpineWorkspace Production Readiness Plan
## 2026-09-26

**Final goal:** A real customer completes the full journey — identity → activation → context → work → execution → verification → administration.

**Promise:** Context you own. AI you rent. Approval in between.

---

## Current State Summary

| Step | Customer Journey | Services | Status | Blocker |
|------|-----------------|----------|--------|---------|
| 1 | Enter through One Access | gateway (54 files), one-access app | 🔴 Mock auth in one-access, divergent session contracts |
| 2 | Activate workspace | activation app, connector app | 🟡 Fixture data, no real discovery |
| 3 | Bring context into Spine | pipeline (60 files), loader (33), normalizer (2) | 🟡 Substantial code, unverified end-to-end |
| 4 | Work with AI across hosts | twin-orchestrator (12), intelligence (70) | 🟡 Substantial code, unverified cross-host |
| 5 | Execute through governed capabilities | hermes (8), govern (3), capability pkg | 🟡 Execution plan + hash exist, governance minimal |
| 6 | Verify outcome | packages/capability, reconciliation | 🟡 Reconciliation logic exists, no live proof |
| 7 | Administer environment | platform (24 pages), web admin | 🟡 UI exists, some fixture data |

**Typecheck:** 0 errors across all packages (verified today)

---

## Phase 1: Authenticated Entry (Steps 1–2)

**Goal:** A real Descope user reaches a real workspace projection.

### 1.1 Fix One Access auth endpoint
- **File:** `apps/one-access/src/app/api/v1/auth/route.ts`
- **Problem:** Returns `mock_jwt_token` instead of real Descope validation
- **Fix:** Wire to Descope SDK, return real validated session
- **Verify:** `curl` returns real user ID, not mock

### 1.2 Unify session contracts
- **Problem:** Web uses Descope JWT → `iw_session` cookie. Platform uses HMAC session. One Access returns mock.
- **Files:**
  - `apps/web/app/api/auth/session/route.ts` (Descope JWT → cookie)
  - `apps/platform/lib/server/session.ts` (HMAC session)
  - `apps/one-access/src/app/api/v1/auth/route.ts` (mock)
- **Fix:** One Access becomes the single session authority. Web and Platform consume its session.
- **Verify:** Same `iw_session` cookie works across web and platform

### 1.3 Fix onboarding identity resolution
- **File:** `apps/web/app/onboarding/[step]/page.tsx`
- **Problem:** Calls `getAuthenticatedUser()` without forwarding session headers, falls back to demo IDs
- **Fix:** Forward `iw_session` cookie to internal API calls
- **Verify:** Onboarding shows real user email, not demo

### 1.4 Fix projection authorization (the 403)
- **Problem:** Gateway returns 403 on `/api/workbench-projection`
- **Files:**
  - `services/gateway/src/index.ts` (auth chain — now Descope-first ✅)
  - `services/gateway/src/descope-auth.ts` (no more tenant fabrication ✅)
  - `services/one-access/src/index.ts` (no more wildcard fields ✅)
- **Remaining:** Verify the Descope principal resolves to a real tenant/workspace/membership in D1
- **Verify:** `GET /api/workbench-projection` returns 200 with real data

---

## Phase 2: Workspace Activation (Step 2)

**Goal:** User discovers and authorizes existing connections.

### 2.1 Wire activation to real host discovery
- **File:** `apps/web/components/onboarding/discover-onboarding.tsx`
- **Problem:** Host discovery API returns empty/fixture data
- **Fix:** Connect `/api/onboarding/host-discovery` to real host scanning
- **Verify:** Shows actual hosts (Cursor, ChatGPT, etc.) if present

### 2.2 Persist connector state
- **File:** `apps/platform/app/api/v1/connections/route.ts`
- **Problem:** POST handler records `status: "connected"` without verification, uses in-memory store
- **Fix:** Persist to D1, verify provider authorization before marking connected
- **Verify:** Connection status reflects actual provider state

### 2.3 Wire connector catalog to packages
- **File:** `apps/connector/app/marketplace/page.tsx`
- **Problem:** All fixture data
- **Fix:** Load from `packages/connectors/` manifests
- **Verify:** Shows real available integrations

---

## Phase 3: Spine Ingestion (Step 3)

**Goal:** Data from connected tools flows into Spine as canonical entities.

### 3.1 Verify loader → normalizer → pipeline chain
- **Services:** `services/loader/` (33 files), `services/pipeline/` (60 files)
- **Status:** Substantial implementation exists
- **Verify:** Feed a real observation through the chain, check Neon for canonical entity

### 3.2 Verify canonical writer
- **File:** `services/pipeline/src/canonical/canonical-writer.ts`
- **Status:** Implemented (Neon primary, D1 secondary)
- **Verify:** `neon_written = true`, `canonical_id != null`, timeline event exists

### 3.3 Wire projection engine to real Spine data
- **File:** `services/projection/src/index.ts` (2 files — minimal)
- **Problem:** Projection engine is minimal
- **Fix:** Ensure projection routes read from real Spine data, not fixtures
- **Verify:** Projection shows real entities from connected tools

---

## Phase 4: AI Across Hosts (Step 4)

**Goal:** Twin and agents access the same authorized Work context.

### 4.1 Verify twin-orchestrator context assembly
- **File:** `services/twin-orchestrator/src/context.ts`
- **Status:** Exists
- **Verify:** Twin receives real Work context, not mock

### 4.2 Verify host handoff
- **Status:** Host handoff routes exist in `services/hermes/`
- **Verify:** Two different hosts can access the same Work with their own identity

---

## Phase 5: Governed Execution (Step 5)

**Goal:** Actions execute through approved, immutable plans.

### 5.1 Verify execution plan creation
- **File:** `services/hermes/src/authority.ts`
- **Status:** `ExecutionPlan` with `planHash` exists
- **Verify:** Plan is created, hash is recomputed before execution

### 5.2 Verify governance decision
- **File:** `services/govern/src/runtime.ts` (3 files — minimal)
- **Status:** Decision logic exists (allowed/denied/approval_required)
- **Verify:** Governance produces a real decision bound to plan hash

---

## Phase 6: Verification (Step 6)

**Goal:** Outcome is verified against source, not just provider receipt.

### 6.1 Verify reconciliation
- **File:** `packages/capability/src/contracts.ts`
- **Status:** Reconciliation logic exists (reconciled/partial/failed)
- **Verify:** Source readback matches expected effects → `MATCHED`

### 6.2 Verify Spine update after reconciliation
- **Verify:** Canonical entity version increments, evidence links execution

---

## Phase 7: Administration (Step 7)

**Goal:** Admin consoles show real operational state.

### 7.1 Wire platform admin to real data
- **Files:** `apps/platform/app/(shell)/admin/` (5 pages)
- **Problem:** Some fixture data
- **Fix:** Connect to real service health, tenant data, capability registry
- **Verify:** Shows real agents, capabilities, tenants

### 7.2 Wire web admin to real data
- **Files:** `apps/web/app/admin/` (2 pages)
- **Fix:** Connect to real admin APIs
- **Verify:** Shows real workspace state

---

## Execution Order

```
Phase 1 (Auth) → Phase 2 (Activation) → Phase 3 (Ingestion) → Phase 5 (Execution) → Phase 6 (Verification) → Phase 4 (Cross-host) → Phase 7 (Admin)
```

Phase 1 is the critical path. Everything else depends on authenticated entry.

---

## Evidence Requirements

Every phase completion needs:
1. **Typecheck:** 0 errors (already achieved)
2. **Runtime:** Real API call returns expected result
3. **Screenshot:** UI shows real data, not fixtures
4. **Log trace:** Request flows through the expected services

---

## What We Built Today

| Change | Impact |
|--------|--------|
| 25/25 entry pages working | Every domain has a landing page |
| Landing page editorial rewrite | Spine as data store, not biological |
| Domain-aware login | "Sign in to Sales" preserves context |
| Honest onboarding | No premature "ready" when nothing found |
| 4 stop-ship auth fixes | Deny-by-default, no tenant fabrication |
| Gateway auth reordered | Descope → Clerk → legacy |
| 150 → 0 typecheck errors | Clean compile across all packages |
| Architecture audit | Every app understood, every component mapped |