# SharedWorkbench Contract — Changelog

## v1.0.0 — 2026-07-21 (FROZEN)

**Status:** FROZEN — no changes without version bump and ADR.

### Canonical Fields

| Field                | Type                    | Description                                                  |
| -------------------- | ----------------------- | ------------------------------------------------------------ |
| `workspace_id`       | `string`                | Workspace identifier                                         |
| `tenant_id`          | `string`                | Tenant identifier                                            |
| `department`         | `string`                | Department (CUSTOMER_SUCCESS, SALES, etc.)                   |
| `domain`             | `string`                | Domain identifier                                            |
| `user`               | `WorkbenchUser?`        | Authenticated user context                                   |
| `entities`           | `Map<string, Entity[]>` | Canonical Spine entities grouped by type                     |
| `relationships`      | `Relationship[]`        | Entity relationship graph                                    |
| `timeline`           | `TimelineEvent[]`       | Entity activity timeline                                     |
| `memory`             | `Memory[]`              | Derived memory (learnings, conversations)                    |
| `knowledge`          | `Knowledge`             | Derived knowledge context (topics, learnings, conversations) |
| `signals`            | `Signal[]`              | Intelligence signals                                         |
| `capabilities`       | `Capability[]`          | Available workspace capabilities                             |
| `governance`         | `GovernanceDecision[]`  | Policy gate decisions                                        |
| `actions`            | `Action[]`              | Executable operations                                        |
| `twinContext`        | `TwinContext`           | Twin-facing projection                                       |
| `readiness`          | `Readiness`             | Department operational readiness                             |
| `provenance`         | `Provenance`            | Data lineage and composition metadata                        |
| `composed_at`        | `string`                | ISO timestamp of composition                                 |
| `composed_by`        | `string`                | Always `"projection-engine"`                                 |
| `projection_version` | `string`                | Contract version                                             |

### Design Decisions

- `entities` uses `Map<string, Entity[]>` for efficient grouped access
- `memory` is derived, never canonical — written by Intelligence Agent
- `knowledge` comes from the derived-intelligence plane (topic summaries, learnings,
  conversations — see `apps/web/public/docs/adr/005-iq-hub-derived-intelligence-only.md`), never
  from canonical Spine reads directly; organizational knowledge reaches the Workbench through
  governed Spine promotion (KnowledgeRecord) and entity evidence, not through this field
- `provenance` is mandatory for audit trail
- `composed_by` is always `"projection-engine"` — no other producer allowed

### Prohibited Changes

Without a version bump:

- Removing any required field
- Changing field types
- Adding required fields that break existing consumers
- Changing the semantics of existing fields

### Consumers

- `services/gateway/src/projections.ts` — BFF endpoint composition
- `services/twin-orchestrator` — Twin reasoning context
- `apps/web` — Frontend rendering (via BFF JSON)
