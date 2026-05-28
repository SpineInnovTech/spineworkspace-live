# Kimi Spine Memory Reference

> This file contains ONLY references to the Spine. No duplication. No standalone knowledge.
> If a fact is not in the Spine, it does not exist here.

---

## Doctrine Reference (The Trilogy)

| Doctrine | File | Governs |
|----------|------|---------|
| **Workbench & Projection** | `docs/tech/workbench-projection-doctrine.md` | How relevance is computed and rendered |
| **Workbench Builder** | `docs/tech/workbench-builder-doctrine.md` | How the surface must be built |
| **Tool Absorption** | `docs/tech/tool-absorption-doctrine.md` | How external capabilities are internalized |
| **Master Plan** | `docs/tech/workbench-master-plan.md` | 7-phase execution sequence linking all three |

Legacy docs:
- ADRs: `docs/tech/ARCHITECTURE_DECISIONS.md`
- Action completion architecture: `docs/tech/ACTION_COMPLETION_ARCHITECTURE.md`
- Flow C spec: `docs/tech/FLOW_C_AI_MEMORY_AND_TRIAGE.md`
- Agent guidelines: `AGENTS.md` (root)

---

## Schema Reference

| Concept | Migration File |
|---------|---------------|
| Adaptive Spine (12x11) | `supabase/migrations/20260312200000_adaptive_spine_12x11_full.sql` |
| Continuity Objects | `supabase/migrations/20260510100000_continuity_objects.sql` |
| Entities (Architecture B) | `supabase/migrations/20260411200000_create_entities_table.sql` |
| Product Catalog | `supabase/migrations/20260410100000_adaptive_product_schema.sql` |
| Tenant Spine Config | `supabase/migrations/20260312100000_tenant_spine_config.sql` |
| Schema Registry | `supabase/migrations/20260316000000_spine_schema_registry_tenant_text.sql` |
| CS Account Success | `supabase/migrations/20260313100000_cs_mulesoft_account_success_spine.sql` |
| Triage Bot | `supabase/migrations/20260313150000_create_triage_bot_schema.sql` |
| Auth + Profiles | `supabase/migrations/20260410150000_ensure_get_tenant_id.sql` |
| Demo Data | `supabase/migrations/20260412200000_demo_data_system.sql` |

---

## Type Definitions

- Domain config + normalizer types: `packages/types/src/schema.ts`
- Frontend RBAC: `apps/web/src/lib/rbac/roles.ts`
- API client: `apps/web/src/lib/api-client.ts`

---

## NEW — Projection Engine

- `apps/web/src/lib/projection/use-projection.ts` — canonical `useProjection()` hook
- `apps/web/src/lib/projection/module-resolver.ts` — dynamic module + view resolution
- `apps/web/src/lib/projection/field-policy.ts` — field visibility / editable / ai_readable enforcement
- `apps/web/src/lib/projection/rbac-projection.ts` — canonical role/capability/entitlement projection adapter
- `apps/web/src/lib/projection/nav-builder.ts` — projection-native sidebar nav builder (Three Doors)
- `apps/web/src/lib/projection/index.ts` — barrel exports

---

## NEW — Workbench Primitives (8)

- `apps/web/src/components/workbench/primitives/metric-tile.tsx`
- `apps/web/src/components/workbench/primitives/entity-card.tsx`
- `apps/web/src/components/workbench/primitives/insight-block.tsx`
- `apps/web/src/components/workbench/primitives/timeline-stream.tsx`
- `apps/web/src/components/workbench/primitives/governance-panel.tsx`
- `apps/web/src/components/workbench/primitives/action-tile.tsx`
- `apps/web/src/components/workbench/primitives/health-ring.tsx`
- `apps/web/src/components/workbench/primitives/operational-canvas.tsx`
- `apps/web/src/components/workbench/primitives/index.ts` — barrel exports

---

## NEW — Canonical Workbench

- `apps/web/src/components/workbench/bizops-workbench.tsx` — reference implementation
- `apps/web/src/components/activation/onboarding/role-domain/bizops/modules.ts` — wired as `dashboard`

---

## NEW — Governance Hook

- `apps/web/src/hooks/use-governance-queue.ts` — `useGovernanceQueue` wired to real HITL backend

---

## NEW — At-Risk Brief (Track 1)

- `apps/web/src/hooks/use-proposals.ts` — React Query hook for D1 governance queue
- `apps/web/src/lib/proposals-api.ts` — API client for /api/v1/intelligence/proposals
- `apps/web/src/components/l1/domains/account-success/views/at-risk-view.tsx` — Wired to real signals + proposals
- Backend: Gateway rewrite + Intelligence Worker routing + Govern D1 binding (all deployed)

---

## MCP Doctrine (D2026-05-27-001)

**MCP is the universal protocol layer. Any tool. Any source. Same protocol.**

```
External tool (any) speaks MCP
     │
     ▼
MCP Server (universal bridge — services/mcp-connector)
     │
     ▼
Loader (fetches, source-agnostic — services/connector)
     │
     ▼
Normalizer (8 stages, identity erased — services/pipeline)
     │
     ▼
Spine (canonical entities, no tool identity)
```

**What MCP is NOT:**
- NOT a HubSpot connector
- NOT a Jira connector
- NOT a Figma connector
- NOT tied to any specific tool

**Current violation in codebase:**
- `services/mcp-connector/src/mcp-server.ts` hardcodes `kb.*` and `figma.*` tools
- `packages/connectors/src/registry.ts` has `MCP_TOOLS` with tool-specific entries
- The 30+ connectors in `packages/connectors/` are NOT exposed through MCP

**Correct model:**
- MCP server exposes tools dynamically from connector catalog
- Each connector registers its capabilities as MCP tool schemas
- The protocol is universal; the tool surface is generated, not hardcoded
- Source identity dies at Normalizer. Spine never knows which tool produced the data.

---

## Legacy Code Reference

| Component | Path |
|-----------|------|
| Workspace Shell | `apps/web/src/components/l1/workspace/workspace-shell-new.tsx` |
| Content Router | `apps/web/src/components/l1/workspace/content-router.tsx` |
| Domain Configs | `apps/web/src/components/l1/domains/domain-types.ts` |
| Projection Types | `apps/web/src/components/l1/domains/spine-projection.ts` |
| Hydrate Projection | `apps/web/src/components/core/hydration/use-hydrate-projection.ts` |
| Entity Hooks | `apps/web/src/hooks/use-workspace-entities.ts` |
| AI Chat | `apps/web/src/components/l2/ai-chat.tsx` |
| Command Palette | `apps/web/src/components/l1/command-palette/index.tsx` |
| AppShell | `apps/web/src/AppShell.tsx` |

---

## Deprecated v0 Patterns (Reference Only)

- Working memory tiles: `apps/web/src/components/_deprecated/os-home-view-wired.tsx`
- Strategic hub: `apps/web/src/components/_deprecated/strategic-hub-view.tsx`
- Domain shells: `apps/web/src/components/_deprecated/*-shell.tsx`

---

## Service Workers

| Service | Entry | Status |
|---------|-------|--------|
| Gateway | `services/gateway/src/index.ts` | Active |
| Intelligence | `services/intelligence/src/index.ts` | Active (consolidated) |
| Connector | `services/connector/src/index.ts` | Active (consolidated) |
| Pipeline | `services/pipeline/src/index.ts` | Active (consolidated) |
| Knowledge | `services/knowledge/src/index.ts` | Active |
| Workflow/BFF | `services/workflow/src/index.ts` | Active |
| Webhook Ingress | `services/webhook-ingress/src/index.ts` | Active |

---

## Active Decisions (From Spine)

- Rebuild order: Projection Engine -> BizOps Workbench -> Org/Personal -> Governance -> Config extension
- 8 primitives, not 132 views
- Single stack, no multiple environments
- Business Ops Workbench = canonical exemplar
- No Python policy active
- OpenClaw triage required for all PRs
- **MCP is universal protocol, NOT tool-specific connector** (D2026-05-27-001)
  - Tool identity is erased at the Normalizer. Spine is canonical and tool-agnostic.
  - Correct loop: Any tool speaks MCP → MCP Server → Loader → Normalizer → Spine.
  - NOT "MCP re-reads HubSpot." It is "MCP re-reads. Period."
  - Tagline: **Normalize Once, Render Anywhere.**
- **At-Risk Brief deployed** (D2026-05-27-002)
  - Gateway + Intelligence Worker routing /api/v1/intelligence/proposals → D1 governance queue
  - Frontend CSAtRiskView wired to real proposals with approve/reject

---

## Gaps to Resolve (From Spine Audit)

| # | Gap | Status |
|---|-----|--------|
| 1 | RBAC role mismatch: DB `practitioner`/`readonly` vs FE `member`/`viewer` | **RESOLVED** — Formal projection mapping in `lib/projection/rbac-projection.ts`. DB enums preserved. Workbench consumes only projected roles. |
| 2 | Missing unified `useProjection()` hook | **RESOLVED** — `lib/projection/use-projection.ts` |
| 3 | Hardcoded `DOMAIN_CONTENT_MAP` — needs dynamic resolver | **RESOLVED** — `module-guard.ts` + `nav-builder.ts` + `module-resolver.ts`. Sidebar fully projection-native. |
| 4 | Field policies in schema but not enforced in UI | Partial — `field-policy.ts` exists, `allowedFields` used in workbench entity cards |
| 8 | Org View placeholder | **RESOLVED** — `components/workbench/views/org-view.tsx` |
| 9 | Personal View placeholder | **RESOLVED** — `components/workbench/views/personal-view.tsx` |
| 10 | Generic Department Workbench | **RESOLVED** — `components/workbench/department-workbench.tsx` (configuration-driven)
| 5 | Marketing/Sales/Finance deep views are placeholder | **RESOLVED** — All use useHydrateProjection with real data, empty-array fallbacks |
| 6 | Python intelligence service exists (policy violation) | **RESOLVED** — signal-analyzer.ts replaces python-client.ts, zero Python dependencies |
| 7 | Vector DB not provisioned | Open |
| 11 | Account Success views had hardcoded/mock data | **RESOLVED** — at-risk, account-health, api-portfolio, tasks-cards-view all use real data |
| 12 | Personal Hub had hardcoded metrics | **RESOLVED** — uses useWorkspaceEntitiesBatch. founder-projects-view no longer uses mockApprovals |
| 13 | RevOps had fake retention metrics | **RESOLVED** — removed Math.random() and hardcoded values |
| 14 | AI Insights needed L1 popup layer | **RESOLVED** — ai-insight-popup.tsx + provider + hook built |
| 15 | Math.random() used for fallback IDs across 4 domains | **RESOLVED** — replaced with crypto.randomUUID() |
| 16 | Hermes worker not deployed | **RESOLVED** — ExecutionEngineDO built, KV namespace created, deployed to production |
| 17 | MCP connector hardcodes kb.* / figma.* tools | **OPEN** — Violates universal protocol doctrine. Needs dynamic tool registration from connector catalog. |
| 18 | At-Risk Brief not wired to live proposals | **RESOLVED** — useProposals hook + proposals-api.ts + CSAtRiskView wired. Deployed. |

---

## Owner Context (From Continuity)

- Nirmal, Founder, IntegrateWise
- Dept: Business Ops | Industry: SaaS + PS | Role: Owner
- Three doors: BizOps / Org / Personal
- v0: 3-day build (Jan 2026) | v1: architecture (Mar-May 2026)
- Feb 2026: ICU, 20 days — architecture shifted to continuity

---

*This file is a pointer layer. All truth lives in the Spine.*
*Last updated: 2026-05-26 — Phase 2.5 complete. Hermes DEPLOYED. 5 more views cleaned of mock/random data. Twin Memory populated with policies, architecture, Company OS (21 files, ~9,500 lines). Memory repo 3,470 changes committed. Sidebar nav locked. AI Insight popup system built.*
