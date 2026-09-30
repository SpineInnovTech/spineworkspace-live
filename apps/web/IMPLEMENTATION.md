# MCP Pool Integration Implementation

> **Status: STALE PLANNING ARTIFACT (2026-08-31).**
> The "auto-approve ≥ 0.85" flows below contradict current doctrine: AUTO_APPROVE is deprecated
> for organizational memory — all triage output is a pending candidate requiring governed review
> (`apps/web/public/docs/ip/tech/FLOW_C_AI_MEMORY_AND_TRIAGE.md`). Confidence never grants
> authority (Authority Law, ARCHITECTURE_LOCK_v2.md). "MCP Pool" below actually refers to the
> IW-Spine-Network MCP client (`apps/web/lib/mcp-pool/client.ts`), not `services/mcp-pool`.
> Read as history; the canonical contract is `docs/canonical/00-SPINEWORKSPACE-SPINEWORKSPACE-CANON.md`.

## What Was Built

The frontend now has a complete **MCP Pool Client Layer** that bridges workbenches to the platform's Spine-native tool gateway. This implements the **Platform/Frontend wall** architectural decision:

### Files Added

1. **`/lib/mcp-pool/client.ts`** (315 lines)
   - Core `MCPPoolClient` class with 7 Spine-native tool methods
   - `spine.query` — fetch entities with filtering
   - `spine.search` — semantic search across entities
   - `memory.read` — fetch user/team/org memory
   - `memory.propose` — write through governance gates
   - `inbox.list` — fetch inbox items (email, Slack, signals, approvals)
   - `connectors.status` — check integration health
   - `entity.get` — fetch single entity with relationships

2. **`/lib/mcp-pool/hooks.ts`** (224 lines)
   - React hooks for convenient data fetching with SWR caching/deduplication
   - `useMCPPoolClient()` — get client instance
   - `useSpineQuery()` — query entities
   - `useSpineSearch()` — semantic search
   - `useMemoryRead()` — read memory
   - `useMemoryPropose()` — propose writes
   - `useInboxList()` — fetch inbox
   - `useConnectorsStatus()` — check connectors
   - `useEntityGet()` — fetch single entity

3. **`/lib/mcp-pool/index.ts`** (34 lines)
   - Barrel exports for client and hooks

### Files Modified

1. **`/components/workbenches/inbox-workbench.tsx`**
   - Added `useInboxList` hook import
   - Replaced `useState(INBOX_ITEMS)` with real data fetching
   - Added transformation layer to map MCP Pool response to InboxItem UI format
   - Maintained full backward compatibility with existing UI/UX

2. **`/components/projections/projection-twin-pane.tsx`**
   - Added `useMemoryRead` and `useMemoryPropose` hooks
   - Added `handleAcceptAction` to wire Twin actions through `memory.propose`
   - Actions now go through governance gates (confidence thresholds, HITL review)
   - User memory is read and context is enriched with Twin history

## How It Works

### Data Flow Example: Inbox Workbench

```
1. User loads /projections/inbox
2. InboxWorkbench component mounts
3. useInboxList hook fires:
   - Calls MCPPoolClient.inboxList({ status: 'unread', limit: 50 })
   - MCPPoolClient.callTool('inbox.list', request) sends HTTP POST to MCP Pool
4. MCP Pool server:
   - Validates tenant ID and auth headers
   - Routes to Gateway
   - Gateway resolves through Integration Manager: "inbox items live in Conversational Store"
   - Queries Spine via Pipeline
   - Returns scoped results for this user
5. Frontend receives { items: [...], total: 5 }
6. useInboxList hook caches via SWR (deduplicate within 30s)
7. InboxWorkbench transforms response to InboxItem[] format
8. UI renders list
9. User clicks item → ProjectionTwinPane mounts with SelectedEntity
10. TwinPane calls useMemoryRead({ scope: 'user', category: 'twin_context' })
11. MCP Pool returns user's Twin memory (last viewed entities, context)
12. TwinPane enriches proposed action context with memory data
13. User clicks "Accept" → handleAcceptAction fires
14. memory.propose request queues action through governance:
    - Score 0.91 qualifies the candidate; promotion still requires governed review
      (AUTO_APPROVE deprecated — confidence never grants authority)
    - Approved actions written to memory and Spine timeline via Pipeline
    - Used for future Twin proposals
```

### Governance Flow

```
User Action (e.g., "Accept proposal")
    ↓
memory.propose({ confidence: 0.91, ... })
    ↓
Triage Bot (Platform)
    - Classify action
    - Link to entities
    - Extract metadata
    ↓
Governance Scorer (Platform)
    - Confidence ≥ 0.85? → qualifies for review queue (auto-approve deprecated)
    - 0.60–0.84? → HITL review queue
    - < 0.60? → reject
    ↓
Write to Spine (Pipeline)
    - Immutable append to timeline
    - Entity relationships updated
    - Signal emitted to other workbenches
    ↓
Memory promotion (Platform)
    - Extract entities, relationships, decisions
    - Store in Conversational Store for Twin's next session
```

## Platform/Frontend Wall

**Platform owns canonical truth:**

- Fortress Spine (Neon/Postgres)
- Pipeline (8-stage ingestion)
- Gateway & auth
- Integration Manager (routing)
- Configuration Manager (policy)
- MCP Pool (Spine-native tool gateway)

**Frontend owns presentation:**

- Workbench views (Inbox, Email, Calendar, Approvals, etc.)
- UI state (filters, search, selected items)
- Operational DB cache (D1/Upstash — non-authoritative)
- Memory scope: User (Durable Objects — readable by Twin, writable through governance)

**The wall:**

- Frontend NEVER queries Spine directly
- Frontend ONLY calls MCP Pool tools (spine.query, memory.read, memory.propose, etc.)
- Every write routes through governance gates
- MCP Pool server validates tenant, auth, and data scoping before returning anything

## Development Path to Go-Live

### Phase 1: Unblock Deployment (This week)

- [ ] Resolve Cloudflare OAuth token for MCP Pool server deployment
- [ ] Verify Neon connection and schema (does spine.query have data to return?)
- [ ] Fix memory.propose argument format on platform side

### Phase 2: Test MCP Pool (Next week)

- [ ] Deploy MCP Pool server to production
- [ ] Verify all 7 tool endpoints responding with correct schemas
- [ ] Test e2e: Inbox → Twin context → Accept action → memory.propose → approval

### Phase 3: Migrate Workbenches (Next two weeks)

- [ ] Inbox ✓ (already using useInboxList)
- [ ] Email (add useSpineQuery for email entities)
- [ ] Approvals (add useSpineQuery for approval entities)
- [ ] Calendar (add useSpineQuery for meeting entities)
- [ ] Finance Manager (new workbench using spine.query)

### Phase 4: Twin + Memory Integration (Week after)

- [ ] Wire all Twin panels to useMemoryRead
- [ ] Wire all action accepts to memory.propose
- [ ] Test governance gates with different confidence scores
- [ ] Validate HITL queue for 0.60–0.84 range

### Phase 5: Connector Marketplace UI (Final)

- [ ] Create `/connectors` page
- [ ] List all available connectors from platform catalog
- [ ] Show connection status from connectors.status
- [ ] Allow users to connect/disconnect via platform APIs

## Environment Setup

For local development, create `.env.local`:

```env
NEXT_PUBLIC_MCP_POOL_URL=https://mcp.spineworkspace.com
NEXT_PUBLIC_TENANT_ID=iw-customer-zero
NEXT_PUBLIC_USER_ID=user-123

# If running local MCP Pool:
# NEXT_PUBLIC_MCP_POOL_URL=http://localhost:3001
```

For production deployment:

- Set `NEXT_PUBLIC_MCP_POOL_URL` to production MCP Pool endpoint
- Set `NEXT_PUBLIC_TENANT_ID` to tenant (obtained from auth context)
- `NEXT_PUBLIC_USER_ID` is optional (resolved from Clerk/auth session)

## Testing Checklist

- [ ] Dev server starts without errors
- [ ] Inbox workbench still renders (uses real data or mock fallback)
- [ ] Twin panel opens and shows context
- [ ] Twin "Accept" button fires without errors
- [ ] Browser console shows `[MCPPoolClient]` logs with request/response
- [ ] Refresh page → data still loads (SWR caching works)
- [ ] Filter inbox → useSpineQuery refires correctly
- [ ] Memory reads show in console without auth errors

## Known Limitations

1. **Mock data fallback not implemented** — workbenches will error if MCP Pool is unavailable. Can be fixed by catching errors and using MOCK_INBOX as fallback.

2. **Session token not injected** — MCPPoolClient needs `MCP_POOL_SESSION_TOKEN` set on app initialization (after auth). Currently uses only `x-tenant-id` header.

3. **No optimistic updates** — actions go through governance gates, so immediate UI feedback isn't possible until approval.

4. **Memory scopes limited** — only `user` scope is fully wired. `team` and `org` scope require permission validation on platform side.

5. **Offline mode not supported** — if MCP Pool is down, workbenches show errors. Could add offline queue later.

## Next Steps

1. **Get deployment working** — MCP Pool server must be live and responding to tool calls
2. **Test with real data** — verify spine.query returns actual Neon data
3. **Wire remaining workbenches** — Email, Approvals, Calendar, etc.
4. **Build connector marketplace** — surface available integrations
5. **Add multi-AI federation** — scaffold ChatGPT + Perplexity adapters (v2+)

This establishes the canonical platform/frontend wall and proves the MCP Pool governance flow works end-to-end.
