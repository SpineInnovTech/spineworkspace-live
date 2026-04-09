# IntegrateWise Activity Log

Track changes, decisions, and session handoffs here.

---

## April 10, 2026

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

### Phase 2 — Loader Wiring (OpenCode session)

- Replaced mock data generation in `services/loader/src/index.ts`
- `processCreamyLayer()` and `processBackgroundSync()` now call real `universalSync()`
- Graceful fallback: if provider not in SYNC_REGISTRY, returns placeholder records
- Added token-refresh.ts to loader tsconfig includes

### Phase 2 — Billing System End-to-End Wiring (OpenCode session)

Discovered 7 disconnected points in the billing system and fixed all of them:

1. **Plan ID unification** — Backend PLANS aligned to frontend: free/starter($29)/growth($79)/enterprise(custom)
2. **Dual-schema entitlement read** — `/v1/entitlements/:tenantId` now reads Schema A + Schema B with fallback
3. **SubscriptionsPage routed** — Added `billing` moduleId to all 12 domain content maps in content-router.tsx
4. **SubscriptionsPage rewritten** — Real data from TenantContext, invoices from BillingClient, Stripe checkout integration
5. **TenantProvider mounted** — Wrapped workspace stage in AppShell with `initialTenantId` from auth
6. **Free subscription on onboarding** — POST to `/v1/subscriptions` after `completeOnboarding()`
7. **UpgradePrompt fixed** — Replaced dead `/upgrade` link with `useNavigate()` to `/app/work/billing`

### Phase 3 — Docs, Changelog & Dogfooding Surface (OpenCode session)

- Updated ACTIVITY_LOG.md with Phase 1 + Phase 2 changes (this file)
- Created CHANGELOG.md with structured release notes
- Rewired ReleasesView (Product Engineering domain) to fetch real data from Knowledge service
- Rewired Personal KnowledgeHubView to use full functional KnowledgeHub component
- Goal: Nirmal can live inside IntegrateWise as customer #0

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
