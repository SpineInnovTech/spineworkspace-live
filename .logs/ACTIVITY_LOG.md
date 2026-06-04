# IntegrateWise Activity Log

Track changes, decisions, and session handoffs here.

---

## April 10, 2026

### Phase 4 Task 3 — Product-Scoped Navigation (OpenCode session)

- **SQL migration 072** (~350 lines):
  - `tenant_products` table: tenant_id, product_id, surface, is_default (RLS tenant-scoped)
  - `product_nav_items` table: product_id, view_id, label, icon, section, sort_order, path (public read)
  - Backfill: every existing tenant gets `ops_core` (work) + `life_ops` (personal)
  - Seed: nav items for all 20 products (~170 rows), grouped by section
  - RPCs: `get_tenant_products()`, `get_product_nav_items(product_id)`
- **Frontend hook** (`use-tenant-products.ts`): `useTenantProducts` + `useProductNav` with graceful fallback
- **Workspace shell updated** (`workspace-shell-new.tsx`):
  - Product-based nav with domain fallback (if migration not yet run)
  - Dropdown shows "Personal" / "Workspace" (NOT product names — progressive sale and reveal model)
- **Orphaned file deleted**: `bizops/views/bizops-queue-view.tsx` (not routed anywhere)
- **Full stub audit**: all 12 domains audited — ~45 stubs, ~10 partials, ~80 wired files identified
- **Navigation chain verification**: content-router 20/20, module registry 20/20, sidebar nav now DB-driven
- Typecheck: 31/31 clean

### Phase 4 Task 2 — Adaptive Product Schema & 20-Product Catalog (OpenCode session)

- **SQL migration 071** (~490 lines):
  - `organizations` + `teams` tables with `tenant_id → org_id → team_id` hierarchy
  - Auto-backfill: default org/team created per existing tenant
  - `profiles` extended with `org_id` + `team_id` (NOT NULL, FK, backfilled)
  - `product_catalog` table: 20 products, 3 surfaces, 3 twin tiers, l2_components JSONB
  - `product_schema` table: product → entity types with cascade scope (NULL global → tenant → org → team)
  - RPCs: `get_user_context()`, `get_product_catalog()`, `get_product_schema()`, `get_product_entities()`
- **Frontend hook** (`use-product-entities.ts`): `useProductCatalog`, `useProductSchema`, `useProductEntities`
- **Generic ProductView** (`product-view.tsx`): auto-renders any product from DB schema — KPI strip, entity tables, insights panel
- **15 new product view wrappers**: DataSentinel, VaultGuard, ArchitectIQ, TemplateForge, DealDesk (account-success); ComplianceVault, VendorGuard, PartnerBridge, GrowthDesk, HirePilot, FinPulse (bizops); WealthPilot, WellnessCore, LearningDesk, RelationshipMap (personal)
- **Module registries + content-router** wired for all 15 new products
- Typecheck: 31/31 clean

### Codebase Cleanup — Empty File Deletion (OpenCode session)

- Deleted 71 zero-byte placeholder files across 9 domain directories (salesops, marketing, revops, finance, service, it-admin, procurement, student-teacher, bizops)
- Cleaned module registries: removed dead lazy imports from 8 modules.ts files
- Cleaned content-router: removed route entries pointing to deleted files
- Typecheck: 31/31 clean

### Phase 4 Task 1 — Direct Supabase Reads (OpenCode session)

- **SQL migration 070** (509 lines):
  - `entity_type_map` table seeded with 125 entity types (schema, table, pk)
  - `entity_type_aliases` table seeded with 70+ aliases
  - `get_workspace_entities()` SECURITY DEFINER RPC — tenant-scoped, paginated
  - `get_entity_count()` SECURITY DEFINER RPC
- **Frontend hooks** (`use-supabase-entities.ts`): `useSupabaseEntities`, `useSupabaseEntitiesBatch`, `useSupabaseEntityCounts`
- Rewrote `use-workspace-entities.ts` to delegate to Supabase RPC (all 49 consumers work unchanged)
- Eliminated 10 HTTP hops per view → 1 DB call per view

### Flow C Activation — Knowledge Triage + MCP (OpenCode session)

- Knowledge service: confidence-based triage routing + real consolidation
- MCP connector: `capture_session` triggers triage pipeline

### Phase 3 — Docs, Changelog & Dogfooding Surface (OpenCode session)

- Updated ACTIVITY_LOG.md with Phase 1 + Phase 2 changes
- Created CHANGELOG.md with structured release notes
- Rewired ReleasesView (Product Engineering domain) to fetch real data from Knowledge service
- Rewired Personal KnowledgeHubView to use full functional KnowledgeHub component
- Goal: Nirmal can live inside IntegrateWise as customer #0

### Phase 2 — Billing System End-to-End Wiring (OpenCode session)

Discovered 7 disconnected points in the billing system and fixed all of them:

1. **Plan ID unification** — Backend PLANS aligned to frontend: free/starter($29)/growth($79)/enterprise(custom)
2. **Dual-schema entitlement read** — `/v1/entitlements/:tenantId` now reads Schema A + Schema B with fallback
3. **SubscriptionsPage routed** — Added `billing` moduleId to all 12 domain content maps in content-router.tsx
4. **SubscriptionsPage rewritten** — Real data from TenantContext, invoices from BillingClient, Stripe checkout integration
5. **TenantProvider mounted** — Wrapped workspace stage in AppShell with `initialTenantId` from auth
6. **Free subscription on onboarding** — POST to `/v1/subscriptions` after `completeOnboarding()`
7. **UpgradePrompt fixed** — Replaced dead `/upgrade` link with `useNavigate()` to `/app/work/billing`

### Phase 2 — Loader Wiring (OpenCode session)

- Replaced mock data generation in `services/loader/src/index.ts`
- `processCreamyLayer()` and `processBackgroundSync()` now call real `universalSync()`
- Graceful fallback: if provider not in SYNC_REGISTRY, returns placeholder records
- Added token-refresh.ts to loader tsconfig includes

### Phase 2 — India/Dubai Market Connectors (OpenCode session)

- Added 6 new connectors for India/Dubai SMB market:
  - **Google Sheets** — full Sheets API v4 + Drive API v3, OAuth
  - **Tally ERP/Prime** — XML HTTP API (port 9000), Indian accounting standard
  - **Razorpay** — REST API with Basic auth, payments/settlements/customers
  - **Vyapar** — REST API connector for Indian SMB invoicing
  - **Khatabook** — REST API connector for Indian SMB bookkeeping
  - **Shiprocket** — Token-based auth with auto-reauthentication, logistics
- All 6 registered in catalog.ts, sync-adapters.ts (now 52 total), index.ts
- Google Sheets OAuth config added to tenants oauth-configs registry

---

## April 9, 2026

### Phase 1 — Code Audit & Critical Fixes (OpenCode session)

- Purged Figma access token and MCP tokens from source (secrets removal)
- Deleted root wrangler.toml (contained hardcoded credentials)
- Created OAuth token refresh module (`services/connector/src/token-refresh.ts`)
- Resolved v3.6 split-brain across 6 wrangler.toml files (gateway routing)
- Purged "IntegrateWise OS" terminology — replaced with "Knowledge Workspace" across codebase

### Identity Alignment (OpenCode session)

- Purged "IntegrateWise OS" terminology from all agent context files, source code, config, and public files
- Deleted 5 empty service directories (cognitive-brain, memory-consolidator, stream-gateway, views, iq-hub)
- Deleted legacy Bitbucket pipeline configs
- Deleted orphaned packages (os-ui, hub)
- Fixed Figma secrets in .env.example
- Created this activity log

## June 4, 2026 — Kiro Session (Architecture + Memory Loop Wiring)

### Commit: `bdfabca` feat(memory-loop): wire AI Search indexing + enable BulkCleanupSwarm

**Architecture decisions made:**

- D-001: No Hermes, no Claw. Twin is the only agent. Model-agnostic.
- D-002: No n8n. CF Workflows + CF Queues + DOs replace it.
- D-003: ADK = registry + cache only. Stateless.
- D-004: Insights live at Entity 360 only.
- D-005: Memory retrieved via AI Search (Vectorize) only. Not D1.
- D-006: Entity 360 is first-class left panel view.
- D-007: L2 slimmed to spine + context. Everything else moved out.
- D-008: Org memory ALWAYS formed from conversational memory. Never direct.
- D-009: Build memory loop FIRST. Everything else follows.
- D-010: Paywall = runtime feature flags. One codebase. One deploy.

**Code changes:**

1. `services/intelligence/src/workflows/triage-workflow.ts`
   - Added `index-to-ai-search` step after `promote-to-org-memory`
   - Approved proposals now indexed to Vectorize automatically
   - Memory loop: conversational → propose → govern → org_memory → AI Search
2. `services/intelligence/wrangler.toml`
   - Added `AGENT_COLONY` workflow binding (BulkCleanupSwarmWorkflow) in dev/test/prod
   - Swarm is now deployable (was dead code without binding)
3. `docs/tech/INTEGRATEWISE_PRODUCT_ARCHITECTURE.md`
   - Complete canonical architecture document (Sections A + B + C)
   - Systems, Product Requirements, Memory Loop — all in one file

**Next wires needed:**

- Memory-repo connector automation (scheduled trigger)
- Vectorize pipeline verification with real data
- /desk MorningContext wiring
- /entity360 first-class view build

### Commit: `405474d0` fix(memory-loop): align TriageWorkflow with DOC-09

**Changes:**

- TriageWorkflow now writes content to R2 (not Supabase) — DOC-09 Section 3 compliance
- Supabase org_memory holds metadata only (governance_state, entity_refs, lineage, r2_key)
- Vectorize metadata expanded: memory_id, entity_refs[], lineage_id, chunk_index, chunk_total
- R2 bucket binding (`FILES`) added to intelligence service (Env type + wrangler.toml)
- Atomic write: R2 (content) → Vectorize (index) → Supabase (metadata) → D1 (mirror)

**DOC-09 alignment verified:**

- ✅ Section 1 (Connected Graph): entity_refs in Vectorize metadata
- ✅ Section 3 (Governed Write): R2 + Vectorize + Supabase + D1 atomic
- ✅ Section 4.1 (Agent Retrieval): Vectorize only
- ✅ Section 5 (Vectorize Spec): full metadata per vector
- ✅ Section 8 (Hard Walls): Memory never writes to Spine, Spine never writes to Memory

**Remaining gaps vs DOC-09:**

- Chunking strategy for long entries (Section 5.1) — currently single-chunk only
- Query construction (Section 5.3) — Twin query builder not yet implemented
- R2 binding needs test/prod env entries in wrangler.toml
