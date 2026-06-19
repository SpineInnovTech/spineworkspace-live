# Memory Architecture

## Storage Layer (Cloudflare-Native)

Per DECISION 22, the memory layer runs entirely on Cloudflare:

```
D1 (integratewise-spine-cache)
  + org_memory         — governed institutional knowledge
  + personal_memory    — user behavioral patterns
  + conversational_memory — session context
  + consolidated_memories — aggregated topic/user/account patterns

KV (CACHE)
  + Hot entity cache (TTL 60-300s)
  + Tenant class cache (TTL 60s)

Vectorize / AI Search
  + Semantic embeddings for retrieval-augmented reasoning
  + Continuity Ledger index

R2
  + Immutable raw events and artifacts
  + Long-term retention

Durable Objects
  + TwinAgent (per-user stateful memory via SQLite)
  + TenantBrainDO (per-tenant signals/approvals)
  + HandoffTimeoutDO (per-package alarm)
```

Supabase is NOT part of the memory layer. Migration completed June 19, 2026 (ratchet 2990→2909).

## Memory Types

| Type | Table | Scope | Governance |
|------|-------|-------|-----------|
| Conversational | `conversational_memory` | Per session | Ephemeral, TTL-based |
| Personal | `personal_memory` | Per user | User-controlled |
| Organizational | `org_memory` | Per tenant | governance_state: staging→approved |
| Consolidated | `consolidated_memories` | Per tenant | Auto-promoted from Memory Consolidator |

## Write Paths

### Governed Path (canonical)
```
User/Twin → memory.propose → proposals queue → Triage Bot → org_memory (staging)
                                                          → Human approval → approved
```

### Pipeline Promotion Path
```
Spine write → spine.written event → MEMORY_PROMOTE queue
    → scoreForPromotion() → governance gate → org_memory (D1)
```

### Continuity Assembly (read path)
```
assembleContinuity(db, {tenantId, userId, role, scopes})
    → org (approved, access_scope=org)
    → team (approved, access_scope=team)
    → role (approved, related_departments LIKE role)
    → personal (user-scoped)
    → Twin Continuity grounding
```

## Memory Consolidator

Scheduled worker aggregating session memories:
- Hourly: topic-based clustering
- Daily: user/account patterns + health signals
- Weekly: cross-account pattern extraction

All storage via D1 `consolidated_memories` table.

## Memory Writeback Hardening

The `/v1/execution-packages/:id/complete` endpoint:
- Structured JSON logging (event/status/handoff_id/memory_id)
- Retry with exponential backoff (3 attempts, 200ms/400ms/800ms)
- DLQ (`memory_writeback_dlq`) for persistent failures

## Key Invariants

1. No agent writes directly to org_memory without governance
2. All memory reads are tenant-isolated (WHERE tenant_id = ?)
3. Memory promotion requires scoring + human approval
4. The Twin reads Continuity (assembled governed memory), never raw data
5. Personal memory is hard-scoped to the owning user
