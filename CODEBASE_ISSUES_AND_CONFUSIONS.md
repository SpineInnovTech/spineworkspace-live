# Codebase Issues and Confusions

**Generated:** July 29, 2026  
**Based on:** Analysis against frozen architecture v1.1, Implementation Contract v1.1, Consolidated Contract v1.2

**IMPORTANT:** This analysis was conducted before the repository split was clarified. The IntegrateWise codebase is split across two repositories:

- **integratewise-live** - Marketing, Platform Services, Documentation
- **customerzero** - Product Application (actual IntegrateWise product)

See `REPO_STRUCTURE_CLARIFICATION.md` for details on the split.

---

## Critical Architectural Violations

### 1. L1/L2/L4/L7 Layer References in User-Facing Code

**Severity:** HIGH  
**Violation:** Frozen architecture states L1/L2/L4/L7 are internal engineering labels only and must never appear in user-facing UI.

**Evidence:**

- 464 matches across 132 files in `apps/web/src` containing L1/L2/L4/L7 references
- Key files with violations:
  - `apps/web/src/lib/l2-client.ts` (45 matches)
  - `apps/web/src/components/l2/cognitive/l2-drawer-animated.tsx` (22 matches)
  - `apps/web/src/hooks/use-l2.ts` (22 matches)
  - `apps/web/src/components/l1/domains/account-success/views/cs-today-view.tsx` (15 matches)
  - `apps/web/src/components/l2/spine/domain-data-registry.ts` (4 matches)
  - `apps/web/src/components/layers/l4-memory-hub.tsx` (5 matches)
  - `apps/web/src/components/layers/l7-governance-workbench.tsx` (4 matches)

**Architecture Reference:**

> "L1/L2/L4/L7 are internal engineering labels only — never user-facing. User sees 'Open Twin', 'Open Continuity', 'Open Governance' — never 'Open L2', 'Switch to L4'." — AGENTS.md

**Impact:**

- Violates single surface design principle
- Confuses users with engineering terminology
- Creates technical debt for future UI refactoring

**Recommendation:**

- Rename all L1/L2/L4/L7 references to user-friendly terms
- Use canonical names: "Workbench", "Continuity", "Governance", "Twin"
- Update file names, component names, and all string references

---

### 2. Twin Implemented as Sidebar Panel

**Severity:** HIGH  
**Violation:** Frozen architecture states Twin is a capability of the Workbench, not a panel, layer, or sidebar destination.

**Evidence:**

- `apps/web/src/components/shells/shared/TwinSidebar.tsx` exists
- Component implements a collapsible sidebar panel for Twin
- Has collapse/expand toggle with "Expand Twin" / "Collapse Twin" labels
- Renders AIChat component in a persistent sidebar

**Architecture Reference:**

> "Twin is a capability of the Workbench, not a panel, layer, or sidebar destination." — AGENTS.md
> "Twin observes the pipeline continuously and surfaces only when there is material value, or when the user explicitly engages via the Four Buttons." — TWIN_BEHAVIOR.md

**Impact:**

- Violates Twin silence law (Twin should be silent by default)
- Creates permanent UI surface for Twin (should be contextual)
- Contradicts Four Buttons interaction model

**Recommendation:**

- Remove TwinSidebar component
- Implement Twin as contextual surface triggered by Four Buttons
- Twin should appear inline where work is happening, not as persistent sidebar

---

### 3. Descope Auth Code in Gateway

**Severity:** MEDIUM  
**Violation:** Frozen architecture states Clerk is the canonical identity authority, but Descope auth code still exists.

**Evidence:**

- `services/gateway/src/descope-auth.ts` (104 lines)
- `services/gateway/src/descope-callback.ts` (19 matches)
- `services/gateway/src/descope-auth.test.ts` (8 matches)
- `services/gateway/src/index.ts` references Descope (15 matches)

**Architecture Reference:**

> "Primary Identity Authority: Clerk" — IMPLEMENTATION_CONTRACT_v1.1.md
> "Clerk for browser, Gateway for validation, OAuth for AI/MCP consumers" — CONSOLIDATED_PRODUCT_PLATFORM_CONTRACT_v1.2.md

**Impact:**

- Confusion about which auth system is canonical
- Maintenance burden for unused auth code
- Potential security risk if Descope endpoints are exposed

**Recommendation:**

- Remove all Descope-related code from gateway
- Consolidate on Clerk as sole identity authority
- Update any OAuth flows to use Clerk OAuth providers

---

### 4. Supabase References in Frontend

**Severity:** MEDIUM  
**Violation:** Frozen architecture states Supabase is not part of the product path.

**Evidence:**

- 41 matches across 19 files in `apps/web/src` containing "Supabase"
- Key files:
  - `apps/web/src/utils/spine/gateway-adapter.ts` (7 matches)
  - `apps/web/src/data/document-governance-registry.json` (5 matches)
  - `apps/web/src/hooks/use-action-realtime.ts` (4 matches)
  - `apps/web/src/AppShell.tsx` (3 matches)

**Architecture Reference:**

> "❌ References to Supabase, OpenWebUI, VPS in the product path → not part of the frozen architecture." — AGENTS.md

**Impact:**

- Confusion about data storage architecture
- Potential dependency on non-canonical systems
- Violates Spine as SSOT principle

**Recommendation:**

- Remove all Supabase references from frontend
- Ensure all data flows through Gateway → Spine
- Update any realtime subscriptions to use Gateway WebSockets

---

### 5. "IW Continuity Bridge" Product Name References

**Severity:** LOW  
**Violation:** Frozen architecture states product name is "IntegrateWise" (Workbench + Silent Twin), not "IW Continuity Bridge".

**Evidence:**

- `apps/web/src/components/l1/bridge/bridge-dashboard.tsx` (2 matches)
- `apps/web/src/lib/marketplace/catalog.server.ts` (1 match)

**Architecture Reference:**

> "❌ 'IW Continuity Bridge' as the product name → ✅ Product is IntegrateWise (Workbench + Silent Twin)." — AGENTS.md

**Impact:**

- Inconsistent product naming
- Confusion about product identity
- Marketing/branding misalignment

**Recommendation:**

- Replace "IW Continuity Bridge" with "IntegrateWise"
- Update component names and references
- Ensure consistent product naming across codebase

---

## Missing Implementations

### 6. Missing `/api/v1/workspace/discovery` Endpoint

**Severity:** MEDIUM  
**Issue:** Required endpoint for product discovery is not implemented.

**Evidence:**

- Architecture docs specify: `/api/v1/workspace/discovery` for "Discover Product"
- Docs state: "The route is a defined target and is not currently implemented"
- Gateway search shows no `workspace/discovery` route

**Architecture Reference:**

> "Discover Product → `/api/v1/workspace/discovery` → Gateway + Configuration + Activation + Projection" — CONSOLIDATED_PRODUCT_PLATFORM_CONTRACT_v1.2.md

**Impact:**

- No server-authoritative discovery mechanism
- Frontend relies on hardcoded configuration
- Violates required response law (contract version, freshness, state)

**Recommendation:**

- Implement `/api/v1/workspace/discovery` endpoint in Gateway
- Return: projection IDs, connector availability, capability availability, activation blockers
- Include contract version, request/trace identifier, tenant scope, freshness time

---

## Data Fallback and Error Handling Issues

### 7. Seed Data Fallback Violates Required Response Law

**Severity:** MEDIUM  
**Issue:** API client falls back to seed data without proper state signaling.

**Evidence:**

- `apps/web/src/lib/api-client.ts` lines 29-62 implement `trySpineSeedFallback`
- Returns seed data when gateway is unreachable
- No state signaling (ready/partial/degraded/pending)
- No provenance/confidence metadata in fallback path

**Architecture Reference:**

> "Every semantic response carries contract version, request/trace identifier, tenant and permission scope, generated/freshness time, provenance/evidence and one state: ready, partial, degraded or pending. Live failure never silently becomes seed/demo data." — CONSOLIDATED_PRODUCT_PLATFORM_CONTRACT_v1.2.md

**Impact:**

- Silent failure becomes seed data (violates architecture)
- User sees realistic data but doesn't know it's fallback
- No way to distinguish real vs seed data
- Violates "fail open with realistic data" principle (should surface state)

**Recommendation:**

- Add state signaling to all API responses
- Include provenance metadata (source: "seed" vs "spine")
- UI should display degradation state when using fallback
- Never silently substitute seed data without user awareness

---

### 8. Fail-Open Behavior in use-spine-entities

**Severity:** MEDIUM  
**Issue:** Hook falls back to seed entities on error without state signaling.

**Evidence:**

- `apps/web/src/hooks/use-spine-entities.ts` lines 87-96
- Comment: "Fail-open: render canonical seed entities so views are never empty"
- No error state propagation to UI
- No indication that data is fallback

**Architecture Reference:**

> "UI consumption rule: UI consumes projection contracts, fails open with realistic data, never surfaces raw errors." — CONSOLIDATED_PRODUCT_PLATFORM_CONTRACT_v1.2.md

**Impact:**

- Similar to issue #7, silent fallback
- Violates required response law
- No degradation state visible to user

**Recommendation:**

- Add `isFallback` boolean to hook return
- Include provenance metadata
- UI should show "Using demo data" banner when fallback active
- Match required response law with state signaling

---

## Legacy and Deprecated Code

### 9. Extensive Deprecated Code Directory

**Severity:** LOW  
**Issue:** Large `_deprecated` directory with old layer-based components.

**Evidence:**

- `apps/web/src/components/_deprecated/` contains multiple subdirectories:
  - `l1-views/` - Old layer 1 views
  - `l2-components/` - Old layer 2 components
  - `l2-removed/` - Removed layer 2 components
  - `domain-shells/` - Old domain shell implementations
  - `other/` - Other deprecated components

**Impact:**

- Codebase bloat
- Confusion about which components to use
- Potential accidental imports of deprecated code
- Maintenance burden

**Recommendation:**

- Delete all deprecated code that has been superseded
- If needed for reference, move to separate archive repository
- Ensure no active imports from deprecated directories
- Update documentation to reference current implementations

---

### 10. Demo Data System Confusion

**Severity:** LOW  
**Issue:** Multiple demo/seed data systems with unclear purpose.

**Evidence:**

- `apps/web/src/hooks/use-demo-data.ts` - Demo data management hook
- `apps/web/src/lib/spine/department-seed.ts` - Department seed data
- `apps/web/src/components/l1/workspace/demo-data-banner.tsx` - Demo data banner
- SQL migration: `sql-migrations/078_demo_data_system.sql`
- 30 matches for "demo data|seed data|mock data" across 20 files

**Impact:**

- Confusion about when to use which system
- Potential data inconsistency
- Unclear separation between development demo and production seed

**Recommendation:**

- Clarify purpose of each data system:
  - Demo data: For development/testing only
  - Seed data: For fail-open fallback (with state signaling)
  - Mock data: For unit tests only
- Document when each system should be used
- Ensure demo data never reaches production

---

## Inconsistencies Between Architecture and Implementation

### 11. Onboarding Spine Init Timing

**Severity:** LOW  
**Issue:** Onboarding comments suggest spine init happens in profile step, but actual init happens in goals step.

**Evidence:**

- `apps/web/src/OnboardingShell.tsx` line 275-285 comment: "Configuration always precedes integration and Spine hydration. This callback is retained for the legacy step component, but only records the configuration transition; activation performs the real write."
- Actual spine init happens in `handleGoalsComplete` (line 337-342)
- Profile step has `onSpineInit` callback that only records state, not actual init

**Impact:**

- Confusing code comments
- Misleading function names
- Potential misunderstanding of onboarding flow

**Recommendation:**

- Update comments to reflect actual behavior
- Remove or rename `onSpineInit` to `recordConfiguration`
- Clarify that spine init happens during activation (goals step)

---

### 12. Connector API Inconsistency

**Severity:** LOW  
**Issue:** Multiple connector API patterns with inconsistent implementations.

**Evidence:**

- `apps/web/src/lib/api-client.ts` has `connector` object with mixed implementations:
  - Some use `apiFetch` (authorize, disconnect, status)
  - Some use direct `fetch` (nangoSession, nangoDisconnect, register, catalog, list)
- Inconsistent error handling
- Inconsistent return types

**Impact:**

- Inconsistent behavior across connector operations
- Harder to maintain
- Potential bugs from inconsistent patterns

**Recommendation:**

- Standardize all connector API calls to use `apiFetch`
- Ensure consistent error handling
- Standardize return types
- Add TypeScript interfaces for all connector responses

---

## Summary of Issues

| #   | Issue                                      | Severity | Type                    |
| --- | ------------------------------------------ | -------- | ----------------------- |
| 1   | L1/L2/L4/L7 layer references in UI         | HIGH     | Architectural Violation |
| 2   | Twin implemented as sidebar panel          | HIGH     | Architectural Violation |
| 3   | Descope auth code in gateway               | MEDIUM   | Stale Code              |
| 4   | Supabase references in frontend            | MEDIUM   | Architectural Violation |
| 5   | "IW Continuity Bridge" naming              | LOW      | Naming Inconsistency    |
| 6   | Missing workspace/discovery endpoint       | MEDIUM   | Missing Implementation  |
| 7   | Seed data fallback without state signaling | MEDIUM   | Data Handling           |
| 8   | Fail-open in use-spine-entities            | MEDIUM   | Data Handling           |
| 9   | Extensive deprecated code                  | LOW      | Code Cleanup            |
| 10  | Demo data system confusion                 | LOW      | Documentation           |
| 11  | Onboarding spine init timing               | LOW      | Code Comments           |
| 12  | Connector API inconsistency                | LOW      | Code Quality            |

---

## Recommended Action Plan

### Priority 1 (Critical - Architectural Compliance)

1. Remove all L1/L2/L4/L7 references from user-facing code
2. Remove TwinSidebar component, implement contextual Twin surface
3. Remove all Descope auth code from gateway
4. Remove all Supabase references from frontend

### Priority 2 (High - Missing Implementations)

5. Implement `/api/v1/workspace/discovery` endpoint with proper state signaling
6. Add state signaling to seed data fallback (api-client)
7. Add `isFallback` and provenance to use-spine-entities hook

### Priority 3 (Medium - Code Quality)

8. Standardize connector API implementations
9. Update onboarding comments to reflect actual behavior
10. Clarify demo/seed/mock data system purposes

### Priority 4 (Low - Cleanup)

11. Delete all deprecated code from `_deprecated` directory
12. Replace "IW Continuity Bridge" with "IntegrateWise" naming

---

## Architecture Compliance Checklist

Based on frozen architecture docs, the following principles need enforcement:

- [x] **Spine is SSOT** - Memory informs truth; memory is not truth
- [ ] **Governance is Hard Gate** - No approval token = no execution (needs verification)
- [ ] **Twin Never Acts Without Approval** - User always has control (TwinSidebar violates)
- [ ] **Workbench is One Surface** - No L1/L2/L4/L7 in UI (currently violated)
- [ ] **Four Buttons Only OODA Grammar** - Store, Ask, Assign, Approve (needs verification)
- [ ] **Pipeline is Sole Writer** - Only Pipeline promotion writes Neon (needs verification)
- [ ] **Context Law** - Human never explains already-known work context (needs verification)
- [ ] **Silence Law** - Twin prefers silence over low-value commentary (TwinSidebar violates)
- [ ] **Capability Law** - Workbench projects tools, doesn't duplicate (needs verification)
- [ ] **Bridge Law** - One platform, one boundary, different projections (needs verification)
