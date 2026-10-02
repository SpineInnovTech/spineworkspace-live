---
name: spineworkspace-runtime-migration
description: "Renaming, deploying, consolidating, or retiring Spine Workspace infrastructure, Cloudflare Workers, stateful resources, queues, or scheduled tasks."
---

# Spine Workspace Runtime Migration

Runbook for safely renaming, deploying, consolidating, and retiring services, workers, and infrastructure in the `spineworkspace-live` ecosystem without traffic disruption or data loss.

## Core Migration Invariants

1. **No Blind Renames**: Never use repo-wide `sed` or bulk find-and-replace across live D1/KV/R2/queue/DO/secret identifiers.
2. **Single Queue / Cron Owner**: A queue or cron trigger must never be actively owned by both legacy and canonical workers concurrently.
3. **No Stateful Deletions Before Proof**: D1, KV, R2, and DO migrations are separate Phase-2 work. Existing data stores must be verified with row counts/checksums before repointing.
4. **No Capability Registration Without Evidence**: Do not register capabilities without confirmed live connection and health checks.
5. **Host-First Discovery**: Distinguish `platform.host_environment_inventory` (discovered) from `spine.connection_binding` (authorized/healthy).
6. **Live Verification Before Completion**: Wrangler config diffs are not deployment evidence. Live endpoints, bindings, and queues must be verified.

---

## Phased Migration Workflow

Follow this sequence for every worker or service rename:

```text
1. Inventory
   └── List current workers, bindings, crons, queues, domains, secrets, and routes.

2. Classify
   ├── Stateless Worker (Leaf / Dependency)
   ├── Ingress Gateway / Route Handler
   └── Stateful Resource (D1, KV, R2, Queue, DO)

3. Dependency Map
   └── Identify upstream callers, downstream bindings, and shared event queues.

4. Migration Plan
   └── Order leaf workers before ingress. Decouple worker rename from data store migration.

5. Deploy Canonical Replacement
   └── Deploy spineworkspace-* worker with initial bindings reusing existing resource IDs.

6. Bind Existing State & Secrets
   └── Attach existing D1/KV/R2 databases and Secrets Store to the new worker.

7. Live Proof
   └── Execute health checks and synthetic transactions against the new worker directly.

8. Repoint Callers & Ingress
   └── Update upstream service bindings and routing rules to target the new worker.

9. Cut Over Single-Owner Crons / Queues
   ├── Disable cron/queue on legacy worker.
   ├── Enable cron/queue on canonical worker.
   ├── Send canary job/event and confirm single execution.
   └── Monitor queue depth and error rates.

10. Drain Legacy Worker
    └── Observe analytics until traffic drops to zero over the required observation window.

11. Verify Zero Dependencies
    └── Confirm no active routes, no inbound bindings, no scheduled tasks, and no DO links.

12. Retire & Update Registry
    ├── Delete or archive legacy worker.
    └── Record migration status and updated bindings in docs/canonical/ and gap register.
```

---

## Verification Checklist

Before marking any migration task complete, produce proof for:
- [ ] New worker deployed and answering health checks (`curl -fsS https://.../health`).
- [ ] Upstream services successfully calling the new service binding.
- [ ] Queue consumers verified: exactly 1 active consumer running, zero message drops.
- [ ] Cron schedule verified: fires on schedule without duplicate execution.
- [ ] Secrets Store bindings confirmed active on new worker.
- [ ] Legacy worker drained and safely retired.
- [ ] Architecture and changelog updated with evidence.
