---
name: spine-bridge-architecture-2026-08-26
description: Spine Bridge architecture lives in spineworkspace-live/services/* —
  not iw-spine-network-mcp
metadata:
  node_type: memory
  type: project
  originSessionId: sess_0518fae4-04f7-488d-9fda-6704d9532600
---

# Spine Bridge Architecture — Reality in spineworkspace-live

**Captured:** 2026-08-26
**Source:** Perplexity deep-scan session + `services/*` inspection in spineworkspace-live

## Core finding

The Spine Bridge is **not** a future build-out. It is **already implemented** as a multi-service monorepo in `/Users/nirmal/Github/spineworkspace-live`. The earlier hypothesis that `iw-spine-network-mcp` is a stub that needs the bridge built was wrong. The real architecture lives in the spineworkspace-live monorepo.

## Service map (all in spineworkspace-live/services/)

| Service                    | Role                                                                                                                                   | Status   |
| -------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- | -------- |
| `services/spine`           | Canonical Spine (D1 + Neon hybrid) — entity/relationship/timeline store                                                                | ✅ Built |
| `services/webhook-ingress` | Bridge webhooks (HubSpot, Salesforce, Stripe, GitHub, Slack, Nango, Vercel)                                                            | ✅ Built |
| `services/normalizer`      | 6-stage normalization (NA0-NA5: SchemaDetector → CanonicalTransformer → SSOTBinder → LineageManager → RelationBinder → SpinePublisher) | ✅ Built |
| `services/connector`       | Compatibility router forwarding to loader/mcp-connector/store via service bindings                                                     | ✅ Built |
| `services/pipeline`        | 8-stage queue-driven pipeline                                                                                                          | ✅ Built |
| `services/loader`          | OAuth, manual uploads, sync                                                                                                            | ✅ Built |
| `services/capability`      | Governed capability resolution (Hermes reaches providers only through here)                                                            | ✅ Built |
| `services/mcp-pool`        | MCP tool routing pool                                                                                                                  | ✅ Built |

## Key architectural decisions

1. **Hybrid Spine**: D1 (hot, append-only) + Neon (typed entities) — see `035_canonical_spine_schema_fortress.sql` and `037_pure_entity_spine_tables.sql` migrations.
2. **Spine is single writer**: `services/pipeline` is the sole writer to spine. All other services read.
3. **Tenant resolution chain**: webhook → signature verify → portal/installation/customerId → `CONNECTOR_STATUS` KV lookup → tenantId → `PIPELINE_QUEUE.send` → 8-stage → spine.
4. **Deduplication at ingress**: `WEBHOOK_LOG` KV keys with 7-day TTL reserve deliveries.
5. **Capability-bound execution**: `services/connector` rejects ungoverned `/execute` unless `x-service-secret` matches (Hono router).
6. **Profile + Tenant + Membership** as 3 identity anchors (profile = Supabase auth, tenant = D1 `tenant_spine_config`, membership = Neon `spine_memberships`).

## Domain → Resource type map (authoritative in `workspace-spine.ts`)

- CUSTOMER_SUCCESS → account, person, engagement, task, signal, document, event
- SALES → account, person, deal, task, signal, event, document
- PRODUCT_ENGINEERING → project, task, person, incident, signal, document, event
- FINANCE → account, invoice, person, signal, document, event, task
- SERVICE → account, person, ticket, signal, event, document, task
- MARKETING → account, person, campaign, signal, event, document, task
- BIZOPS → account, person, project, task, signal, document, event

## Why iw-spine-network-mcp was the wrong target

It is a Next.js workbench UI with stubbed `spine-client.ts` returning hardcoded mock data (`Arya Kapoor`, 4 fake connected apps). The real Spine API lives in `services/spine/src/neon-workbench.ts` and `services/spine/src/canonical-store.ts`. The workbench should consume those, not re-implement them.

## Action taken

- Confirmed consolidation target: `spineworkspace-live` (not `iw-spine-network-mcp`)
- Branch cleanup: 33 stale remote branches deleted across 4 repos
- Worktree pruning: `customer-zero` and `iw-one-auth-ecosystem` (conductor)
- Dead clone removed: `/Users/nirmal/Documents/spineworkspace-live` (no remote)
- Remote refs pruned across 16 repos

## Open questions for next session

- Should iw-spine-network-mcp be archived, or kept as a thin UI layer that consumes spineworkspace-live's `services/spine`?
- Are the unmerged branches (port/, feat/, codex/, devin/) intentionally divergent, or stale?
- v0-spineworkspace-core-engine has 535 Dependabot vulnerabilities — needs triage.

**Why:** Avoids rebuilding what already exists; aligns consolidation with the actual codebase.
**How to apply:** When planning Spine work, start from `spineworkspace-live/services/*` not the workbench repo. Use `services/spine` as the canonical reference for entity models and routes.

Related: [[session-log-2026-08-26]], [[mac-workspace-state-2026-08-26]]
