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
