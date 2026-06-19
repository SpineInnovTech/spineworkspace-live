# Memory Hub (L4)

The Memory Hub is the canonical memory surface. It provides search, propose-to-memory, governance status, and visibility controls.

## Purpose

Memory compounds intelligence. The Memory Hub is how users interact with organizational memory — searching, proposing new entries, monitoring governance status, and controlling visibility.

## Doctrine

No agent writes directly to org_memory. All memory writes go through `memory.propose` → governance gate → Triage Bot → promotion.

## Architecture

```
User / Twin
    ↓
Memory Hub (L4)
    ↓
  ┌─────────────┐
  │ Search      │ ← Hybrid search (org + personal + conversational)
  └─────────────┘
  ┌─────────────┐
  │ Propose     │ ← memory.propose → proposals queue
  └─────────────┘
  ┌─────────────┐
  │ Governance  │ ← staging → pending → approved/rejected
  │ Status      │
  └─────────────┘
  ┌─────────────┐
  │ Visibility  │ ← Domain scoping, share/unshare
  └─────────────┘
```

## Components

| Component | File | Purpose |
|-----------|------|---------|
| MemoryHub | `apps/web/src/components/l4/MemoryHub.tsx` | Shell with 5 tabs |
| MemorySearch | `MemorySearch.tsx` | Hybrid search across memory layers |
| MemoryProposeForm | `MemoryProposeForm.tsx` | Propose new memory entry |
| MemoryGovernanceStatus | `MemoryGovernanceStatus.tsx` | Governance state per item |
| MemoryVisibilityControls | `MemoryVisibilityControls.tsx` | Domain + sharing controls |

## Memory Types

- **Decision** — Architectural or strategic choices
- **Outcome** — Results from executed handoffs
- **Learning** — Patterns observed across sessions
- **Episode** — Significant operational events
- **Insight** — AI-extracted observations
- **Pattern** — Cross-account recurring themes

## Governance Lifecycle

```
Proposed → Staging → Pending Review → Approved → Published
                                    → Rejected
```

Memory items enter at `staging` governance state. The Triage Bot scores them. Items above threshold go to `pending` for human review. Approved items are promoted to governed org_memory.

## Search

Hybrid search across:
- `org_memory` — governed organizational knowledge
- `personal_memory` — per-user behavioral patterns
- `conversational_memory` — session context

Scoped to tenant + active domain. Source attribution shown per result.

## Visibility Controls

- **Domain filter** — show only memories in engineering/product/ops/etc.
- **Share/Unshare** — toggle cross-domain visibility
- **Flag for re-review** — send approved memory back to governance

## Data Flow

```
User submits → POST /api/v1/memory/propose (via gateway)
    ↓
memory.propose MCP tool → proposals D1 table
    ↓
Triage Bot scores → governance_state update
    ↓
Human approves in L7 → promoted to org_memory
    ↓
Available in L4 Search + Twin Continuity
```

Never writes directly to org_memory from the UI.
