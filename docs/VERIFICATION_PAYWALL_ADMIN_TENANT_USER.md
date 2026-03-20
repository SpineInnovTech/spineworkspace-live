# Verification: Paywall Gates, Admin, Tenant, User Creation & Auto-Assignment

**Purpose:** Detail verification of **paywall/entitlement gates**, **Admin**, **Tenant**, and **user creation / auto-assignment** for full end-to-end completion. Covers **integratewise-live** (source of truth) and what to verify in **integratewise-ai-workspace-temp** and **integratewise-brainstroming** (old repos).

---

## 1. Paywall gates (integratewise-live)

### 1.1 Implemented

| Component                         | Location                              | What it does                                                                                                                                                                                                                                                                        |
| --------------------------------- | ------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Entitlement types**             | `services/billing/lib/types.ts`       | `ENTITLEMENT_KEYS`: max_workflows, max_integrations, rag_quota_tokens_month, analytics_level, support_sla, api_access, webhooks_enabled, team_collaboration, custom_integrations, white_label, on_premise, dedicated_manager. `Entitlement`, `EntitlementSource`, `EntitlementKey`. |
| **BillingService.hasEntitlement** | `services/billing/lib/service.ts`     | Returns whether org has access to an entitlement key (plan/promo/manual).                                                                                                                                                                                                           |
| **EntitlementEnforcement**        | `services/billing/lib/enforcement.ts` | `checkAccess(org_id, entitlementKey)`, `getValue()`, `checkLimit()`, **`requireEntitlement()`** (throws EntitlementError), **`requireWithinLimit()`**.                                                                                                                              |
| **Route middleware**              | `services/billing/lib/enforcement.ts` | **`withEntitlement(org_id, entitlementKey, handler)`** — calls requireEntitlement, returns 403 JSON on failure. **`withLimitCheck(org_id, entitlementKey, currentUsage, handler)`** — same for usage limits.                                                                        |
| **Entitlements API**              | `services/billing/src/index.ts`       | **GET /v1/entitlements/:tenantId** — plan, limits, usage, remaining (apiCallsPerMonth, aiQueriesPerMonth, users, integrations, storageGb), features. Source: Supabase `subscriptions`, `usage_records`, PLANS.                                                                      |
| **Plans API**                     | `services/billing/src/index.ts`       | GET /v1/billing/plans — active SKUs from Supabase. Checkout: POST /v1/billing/checkout (Stripe/Razorpay).                                                                                                                                                                           |
| **Default limits (free)**         | `services/billing/lib/enforcement.ts` | Fallback defaults when no subscription: max_workflows 5, max_integrations 3, rag_quota 1000, etc.                                                                                                                                                                                   |

### 1.2 Where gates are used today

- **Billing service:** Entitlements and limits are exposed via GET /v1/entitlements/:tenantId; no `withEntitlement` wrapper on other billing routes yet (checkout is open to any authenticated tenant).
- **Tenants service:** Invitation flow enforces **plan user limit** before creating an invite: `resolveTenantContext()` → `context.limits.users`; POST /v1/tenants/:tenantId/invitations returns 403 when at limit.
- **Downstream services (intelligence, pipeline, knowledge):** No explicit `withEntitlement` or `withLimitCheck` in gateway or downstream Workers yet. To complete end-to-end: add entitlement checks on high-value routes (e.g. brainstorm, accelerator, connector sync) using `x-tenant-id` and billing service or a shared enforcement helper.

### 1.3 Gaps for full end-to-end

- [ ] **Gate high-value API routes:** Use `withEntitlement` (or equivalent) in Gateway or BFF for e.g. `/api/v1/brainstorm`, `/api/v1/intelligence/accelerator/*`, `/api/v1/connector/sync/*` when org_id/tenant_id is available.
- [ ] **Client-side gates:** `apps/web/src.bak/lib/entitlements.ts` has `hasEntitlement()` (mock/legacy). Wire to GET /v1/entitlements/:tenantId and use in feature flags / upgrade prompts.
- [ ] **Usage recording:** Ensure usage_records are incremented for api_calls, ai_queries, storage so “remaining” is accurate and limits can be enforced.

---

## 2. Admin (integratewise-live)

### 2.1 Implemented

| Area                     | Location                      | What it does                                                                                                                                                                                                                                                                                                                                                                                                                             |
| ------------------------ | ----------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Auth**                 | `services/admin/src/index.ts` | Middleware on `/v1/*`: **x-admin-api-key** (static ADMIN_API_KEY) or **Bearer JWT**. JWT: HMAC-SHA256 verify, expiry check, **role in ['admin', 'super_admin', 'owner']** from app_metadata/user_metadata/role. 401 Unauthorized / 403 Insufficient permissions.                                                                                                                                                                         |
| **Tenant CRUD**          | `services/admin/src/index.ts` | **GET /v1/tenants** (list, pagination, status, plan, search). **GET /v1/tenants/:tenantId** (tenant + users + workspaces + usage). **POST /v1/tenants** (create: name, slug, plan, status, settings, owner_email, owner_name → creates tenant, default workspace, optional owner in tenant_users, subscription). **PATCH /v1/tenants/:tenantId**. **DELETE /v1/tenants/:tenantId** (soft: status=churned, or hard delete with cascades). |
| **User management**      | `services/admin/src/index.ts` | **GET /v1/tenants/:tenantId/users** (list, optional status filter). **POST /v1/tenants/:tenantId/users** (add user: email, name, role, status=invited). **PATCH /v1/tenants/:tenantId/users/:userId**. **DELETE /v1/tenants/:tenantId/users/:userId**.                                                                                                                                                                                   |
| **Workspace management** | `services/admin/src/index.ts` | GET/POST /v1/tenants/:tenantId/workspaces; same as tenant-scoped self-service but under admin.                                                                                                                                                                                                                                                                                                                                           |
| **Health**               | `services/admin/src/index.ts` | GET /, GET /health — service + database and optional downstream health.                                                                                                                                                                                                                                                                                                                                                                  |
| **Public (no auth)**     | `services/admin/src/index.ts` | POST /v1/newsletter/subscribe, POST /v1/contact-submissions.                                                                                                                                                                                                                                                                                                                                                                             |

### 2.2 Gateway routing

- **Admin** is internal to the Gateway: `routeAdminRequest()` rewrites path from `/admin` to `/` and passes to `adminApp.fetch()`. So **/admin** → Admin service (see `CLAUDE.md` / `docs/API_ROUTES.md`). Admin requires admin API key or admin-capable JWT.

### 2.3 Gaps for full end-to-end

- [ ] **Frontend:** Live has `apps/web/src.bak/components/admin/` (tenant-manager, user-management, rbac-manager, etc.). Restore or rewire to Admin API under `/admin` and protect routes by role.
- [ ] **RBAC:** Admin checks role from JWT; fine-grained actions (e.g. “delete tenant” only for super_admin) can be refined in Admin middleware or in a shared RBAC package.

---

## 3. Tenant (integratewise-live)

### 3.1 Implemented

| Area                           | Location                          | What it does                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| ------------------------------ | --------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Context resolver**           | `services/tenants/src/context.ts` | **extractTenantId(request):** x-tenant-id header, then subdomain (tenant.integratewise.ai), then (commented) JWT. **getPlanLimits(plan):** personal/team/org/enterprise → users, connectors, aiSessions, storageGb, retentionDays. **resolveTenantContext(request, env):** tenant + subscription + limits from DB.                                                                                                                                       |
| **Tenants API (self-service)** | `services/tenants/src/index.ts`   | **GET /context** (tenant context for request). **GET /v1/tenants/resolve/:slug** (slug → tenant_id). **GET /v1/tenants/:tenantId** (full tenant; x-tenant-id must match). **PATCH /v1/tenants/:tenantId** (self-service update). **GET/POST/DELETE /v1/tenants/:tenantId/workspaces**. **GET /v1/tenants/:tenantId/users**. **POST /v1/tenants/:tenantId/invitations**. **POST /v1/invitations/accept**. **DELETE /v1/tenants/:tenantId/users/:userId**. |
| **Connectors / OAuth**         | `services/tenants`                | Catalog, list, authorize, callback, disconnect, status (see CLAUDE.md).                                                                                                                                                                                                                                                                                                                                                                                  |
| **Gateway**                    | `services/gateway/src/index.ts`   | /api/v1/tenants/_ and /oauth/_ → routeTenantsRequest → tenantsApp.                                                                                                                                                                                                                                                                                                                                                                                       |

### 3.2 DB expectations

- Tenants service and Admin expect: **tenants**, **subscriptions**, **tenant_users**, **workspaces**, and (for Admin) **connectors**, **iq_sessions**, **newsletter_subscribers**. Migrations: e.g. `sql-migrations/flow-a/034_create_admin_dashboard_tables.sql`, `042_saas_tenant_schema.sql`; Supabase migrations in `supabase/migrations/`.

### 3.3 Gaps for full end-to-end

- [ ] **Tenant creation from app:** Onboarding or signup should create tenant (or use Admin POST /v1/tenants). Confirm BFF/onboarding calls Admin or Tenants to create tenant and first workspace.
- [ ] **Supabase Auth ↔ tenant_users:** When a user signs up (Supabase Auth), ensure they are linked to a tenant (e.g. tenant_users row with auth user id). Auto-assignment: see §4.

---

## 4. User creation & auto-assignment (integratewise-live)

### 4.1 Implemented

| Flow                         | Location                        | What it does                                                                                                                                                                                                                                                                                                                                                 |
| ---------------------------- | ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Invite user**              | `services/tenants/src/index.ts` | **POST /v1/tenants/:tenantId/invitations** — body: email, role, name. Checks **plan user limit** (resolveTenantContext().limits.users). Creates **tenant_users** row with status=**invited**, metadata.invitation_token, invitation_expires_at (7 days). Returns invitation id, email, role, status, expires_at, token (for testing). Email send is stubbed. |
| **Accept invitation**        | `services/tenants/src/index.ts` | **POST /v1/invitations/accept** — body: token, name. Finds tenant_users by invitation_token, checks expiry; sets status=**active**, clears token/expiry in metadata. Returns user id, tenant_id, email, status.                                                                                                                                              |
| **Admin add user**           | `services/admin/src/index.ts`   | **POST /v1/tenants/:tenantId/users** — email, name, role, status (default invited). Inserts tenant_users. No plan limit check in Admin (admin can overrides).                                                                                                                                                                                                |
| **Tenant create with owner** | `services/admin/src/index.ts`   | **POST /v1/tenants** — optional **owner_email**, **owner_name**. If provided, creates tenant_users row for owner with status=**active**, metadata.role=owner.                                                                                                                                                                                                |
| **List users**               | Both services                   | Tenants: GET /v1/tenants/:tenantId/users (self-service, x-tenant-id must match). Admin: GET /v1/tenants/:tenantId/users.                                                                                                                                                                                                                                     |
| **Update / remove user**     | Both services                   | PATCH/DELETE on users; Admin and Tenants both support.                                                                                                                                                                                                                                                                                                       |

### 4.2 Auto-assignment

- **New tenant:** Owner can be assigned at tenant creation (Admin POST /v1/tenants with owner_email/owner_name) → one user auto-assigned as owner.
- **New user (invite):** Invitation creates a **tenant_users** row; no Supabase Auth user yet. Accept flow only updates tenant_users to active; it does not create an Auth user. For full E2E:
  - Either: **Invitation email** contains link to app signup with token; on signup, backend creates/links Supabase Auth user and marks invitation accepted.
  - Or: **Accept** endpoint creates or links Supabase Auth user (e.g. by email) and then marks tenant_users active.
- **Plan-based cap:** Invitations are **gated by plan user limit** in Tenants (resolveTenantContext().limits.users). Admin add-user is not gated by plan.

### 4.3 Gaps for full end-to-end

- [ ] **Invitation email:** Implement send (e.g. Resend/SendGrid) in Tenants when creating invitation; include secure link with token.
- [ ] **Signup ↔ tenant_users:** When a user signs up via Supabase Auth (e.g. after invite link), create or update tenant_users and link auth id (e.g. user_id or auth.uid) so workspace can resolve current user and tenant.
- [ ] **Auto-assign to default workspace:** Ensure new users (invited or created by admin) are associated with tenant’s default workspace if your model uses workspace membership.
- [ ] **Role in metadata:** tenant_users.metadata.role is set (owner, member, etc.); ensure RBAC and UI read this and Admin JWT role check stays aligned.

---

## 5. Verification in old repos (checklist)

Use this checklist only as a historical cross-check for **integratewise-ai-workspace-temp** and **integratewise-brainstroming**. Code truth remains in **integratewise-live**; old repos are reference only and should not block current implementation decisions.

### 5.1 integratewise-ai-workspace-temp

- [ ] **Paywall / entitlements:** Search for entitlement, subscription, plan, feature gate, or billing checks in API routes or middleware (e.g. `lib/billing/`, `app/api/`, middleware). Compare with live’s ENTITLEMENT_KEYS and withEntitlement pattern; note any extra keys or UI patterns to port.
- [ ] **Admin:** Search for admin routes, dashboard, or tenant/user management (e.g. `app/admin/`, `api/admin/`). Note which actions exist (tenant CRUD, user list, etc.) and whether they use API key or JWT role.
- [ ] **Tenant:** Search for tenant context, resolve by slug, or tenant creation (e.g. `lib/tenant-settings.ts`, `lib/workspace.ts`, config). Note subdomain vs header vs JWT and any limits (users, connectors).
- [ ] **User creation / auto-assignment:** Search for invite, invitation, user creation, or “assign” (e.g. `api/`, `lib/`). Note if invitations are sent by email and how accept links to Auth.

### 5.2 integratewise-brainstroming

- [ ] **Paywall / entitlements:** Billing is referenced (IMPLEMENTATION_SUMMARY.md, payment_transactions, tenant_subscriptions, product_skus). Locate entitlement or plan checks in services (billing, gateway) and in apps/web (e.g. billing-client, upgrade prompts).
- [ ] **Admin:** Service list includes **admin** (same as live). Find admin Worker routes (tenant CRUD, user CRUD, health). Verify auth (API key or JWT admin role).
- [ ] **Tenant:** Service list includes **tenants**. Find tenant resolve, limits, workspaces, and invitations. Check sql-migrations for tenant_limits, tenant_usage_daily (009_spine_ssot), and any tenant_users/invitations tables.
- [ ] **User creation / auto-assignment:** Search for invitations, tenant_users, or user creation in tenants service and migrations. Note if there is an accept-invitation flow and how it ties to Auth.

### 5.3 Cross-repo summary

| Area          | Live                                                                                          | ai-workspace-temp (verify)                      | brainstorming (verify)                                        |
| ------------- | --------------------------------------------------------------------------------------------- | ----------------------------------------------- | ------------------------------------------------------------- |
| Paywall gates | EntitlementEnforcement, withEntitlement, GET /v1/entitlements/:tenantId; invite gated by plan | Entitlement/billing in lib/billing, examples.md | Billing + SKUs + subscriptions; entitlement checks in routes? |
| Admin         | Full CRUD tenants/users/workspaces; JWT/API key; /admin → adminApp                            | app/admin/\*, API key/JWT?                      | admin Worker; tenant/user CRUD?                               |
| Tenant        | Tenants service: context, resolve, CRUD, workspaces, limits                                   | tenant-settings, workspace config               | tenants Worker; 009 tenant_limits                             |
| User / invite | Invitations + accept; plan limit; owner at tenant create                                      | Invite flow?                                    | tenant_users, invitations table?                              |

---

## 6. End-to-end completion checklist (live)

- [ ] **Paywall:** Entitlement middleware or explicit checks on high-value routes (brainstorm, accelerator, sync); client uses GET /v1/entitlements for feature flags; usage recorded for limits.
- [ ] **Admin:** Frontend for admin (tenant list, user list, create tenant with owner) wired to /admin and secured by admin role/API key.
- [ ] **Tenant:** Onboarding/signup creates or selects tenant; x-tenant-id and (if needed) slug resolve used consistently; plan limits applied to invitations and optionally to connector count.
- [ ] **User:** Invitation email sent; accept flow creates or links Supabase Auth user and tenant_users; new users get default workspace/role; RBAC reads metadata.role and Admin role.

---

## 7. References

- **Billing/entitlement:** `services/billing/lib/enforcement.ts`, `services/billing/lib/types.ts`, `services/billing/src/index.ts` (entitlements, plans, checkout).
- **Admin:** `services/admin/src/index.ts`; Gateway admin routing in `services/gateway/src/index.ts`.
- **Tenants:** `services/tenants/src/index.ts`, `services/tenants/src/context.ts`.
- **Audit (old repos):** `docs/RELATED_REPOS_AUDIT_AND_EXCAVATION.md`, `docs/TREASURE_EXCAVATION_MICRO.md`.
- **API routes:** `docs/API_ROUTES.md`.
