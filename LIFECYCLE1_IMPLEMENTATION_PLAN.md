# Life Cycle 1: Work Surface - Implementation Summary

## Current State

**✅ UI Components Built (apps/web):**
- `workspace-shell-new.tsx` — Container shell with Personal/Work view tabs
- `dashboard-view.tsx` — Overview with cards, metrics, goals, KPIs
- `content-router.tsx` — Routes content based on active context
- `animated-content-router.tsx` — Motion-enabled content transitions
- Design system: Radix UI + Tailwind + Figma tokens

**✅ Routing Established:**
- `/app` — Main entry point
- `/app/*` — Handled by AppShell component
- `/dev/unified/*` — Dev-only preview (NO AUTH)

**⚠️ What Exists but NOT Wired:**
- Workspace Overview UI renders but feeds from mock/local state
- No connection to Spine API for workspace summary
- No capability fabric actions wired to backend
- No integration manager displayed

## What Needs to Happen for LC1 Complete

### 1. Spine Summary API (Platform Service)
- `GET /api/spine/workspace/{workspaceId}/summary` → Returns:
  ```json
  {
    "workspace": { "id", "name", "createdAt" },
    "entities": [{ "id", "type", "name", "status" }],
    "signals": [{ "id", "type", "priority", "createdAt" }],
    "tasks": [{ "id", "title", "status", "assignee" }],
    "integrations": { "count", "active", "errors" }
  }
  ```

### 2. Capability Fabric Discovery API (Platform Service)
- `GET /api/capabilities/available` → Returns:
  ```json
  {
    "capabilities": [
      {
        "id": "capability_123",
        "name": "Qualify Lead",
        "description": "...",
        "inputs": ["entity:lead"],
        "outputs": ["entity:opportunity"]
      }
    ]
  }
  ```

### 3. Wiring in apps/web

**File: `/apps/web/src/lib/api-spine.ts`** (NEW)
```typescript
export async function getWorkspaceSummary(workspaceId: string) {
  return apiFetch(`/api/spine/workspace/${workspaceId}/summary`)
}

export async function getCapabilities() {
  return apiFetch(`/api/capabilities/available`)
}
```

**File: `/apps/web/src/hooks/use-workspace-summary.ts`** (NEW)
```typescript
export function useWorkspaceSummary(workspaceId: string) {
  return useQuery({
    queryKey: ['workspace-summary', workspaceId],
    queryFn: () => getWorkspaceSummary(workspaceId)
  })
}
```

**File: `/apps/web/src/components/l1/workspace/workspace-shell-new.tsx`** (UPDATE)
- Replace mock data with `useWorkspaceSummary` hook
- Load capabilities via `useQuery` from API
- Pass real data to `DashboardView` and `ContentRouter`

**File: `/apps/web/src/components/l1/workspace/dashboard-view.tsx`** (UPDATE)
- Replace hardcoded metrics with real projection data
- Render actual entity cards, task list, integrations status

### 4. Feature Flags / Demonstration Mode

Currently, `/dev/unified/*` is available without auth. Keep this for demonstration purposes until the real gateway auth is ready.

## Minimum Viable LC1 (What You Can Demo)

1. User lands on `/app` → Authenticated via Clerk (already wired)
2. User sees **Workspace Overview** with:
   - Workspace name + summary
   - List of 5-10 key entities (from Spine)
   - Active signals/tasks
   - Integration status card
   - "Connect Tools" button → Links to Integration Manager (not implemented yet)
3. Capability Fabric visible as **Actions Menu** (Cmd+K or Capabilities sidebar)
   - Shows available capabilities
   - Can invoke a capability (mock execution for now)

## Implementation Path (Days 1-3)

**Day 1: API Contracts**
- Define `Spine::WorkspaceSummary` response schema
- Define `CapabilityFabric::AvailableCapabilities` response schema
- Implement endpoints in platform services (spin-summary service)

**Day 2: Wiring in apps/web**
- Create React Query hooks
- Update workspace shell to fetch real data
- Update dashboard view to render projections

**Day 3: Capability Fabric Integration**
- Wire action menu to capability discovery API
- Implement mock capability invocation
- Test end-to-end flow

## After LC1: Navigate to LC2 & LC3

Once Workspace Overview works end-to-end:

**LC2 (Silent Partner - AI Memory & Learning):**
- Add memory sidebar (recent decisions, patterns)
- Show AI recommendations based on context
- Implement approval chain UI

**LC3 (Connected Fabric - Sync & Integration):**
- Add connector registry view
- Show sync status for each integration
- Allow manual/scheduled sync triggers

## Files to Create/Update

### Create (New Files):
- `/apps/web/src/lib/api-spine.ts` — Spine API client
- `/apps/web/src/hooks/use-workspace-summary.ts` — Data hook
- `/apps/web/src/types/workspace-summary.ts` — Type definitions
- `/platform/services/spine-summary/index.ts` — API endpoint

### Update (Existing Files):
- `/apps/web/src/components/l1/workspace/workspace-shell-new.tsx` — Wire real data
- `/apps/web/src/components/l1/workspace/dashboard-view.tsx` — Render projections
- `/apps/web/src/components/l1/workspace/content-router.tsx` — Add integration manager route

## Success Criteria

- [  ] User can load `/app/workspace` and see real data from Spine
- [  ] Dashboard shows actual entities, tasks, signals (not mocks)
- [  ] Integration status card shows real connector count
- [  ] Cmd+K opens capability menu with real capabilities from platform
- [  ] Navigation to Entity Details and Integration Manager pages works
- [  ] No console errors or missing API responses
- [  ] Can demo end-to-end flow to stakeholders

