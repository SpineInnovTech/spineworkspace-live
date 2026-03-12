# Onboarding flow — end to end

Single reference for **L0 Onboarding**: UI steps → API → BFF → `tenant_spine_config` → Workspace (first domain, nav, Work modules).

**Related:** [ONBOARDING_QUESTIONS_CHECK.md](ONBOARDING_QUESTIONS_CHECK.md) (questions and payload), [HARDENING_AND_WIRING.md](HARDENING_AND_WIRING.md) (BFF endpoints), [AGENTS.md](AGENTS.md) (invariant: onboarding drives Work).

---

## 1. Entry and routing

| Where | What |
|-------|------|
| **App.tsx** | After auth: if `user_metadata.onboarding_complete` → workspace; else → onboarding. |
| **OnboardingFlow** | `apps/web/src/components/onboarding/onboarding-flow.tsx` — 7 steps, collects Who/Why/Domain + tools + outcome. |
| **On complete** | `handleOnboardingComplete` → spine.initialize (legacy) + workspace.initialize + workspace.initializeSpine → set auth metadata → `setAuthState("workspace")`. |

---

## 2. Steps and payload

| Step | Collects | Maps to backend |
|------|----------|-----------------|
| 0 | userType (personal / work / business) | userType → orgType (business→HYBRID, else PRODUCT) |
| 1 | industry (11 options) | industry |
| 2 | departments (multi-select, 12) | departments → domains; first → activeCtx |
| 3 | companySize | companySize |
| 4 | connectedApps (connector IDs) | connected_connectors |
| 5 | desiredOutcome (6 options) | desired_outcome (audit + depth_matrix_snapshot) |
| 6 | firstName, lastName, workspaceName | userName, workspaceName (depth_matrix_snapshot) |

**Progressive hydration:** Optional `onStepComplete` after step 1 and 2 calls `workspace.initialize` with partial data so tenant config exists before final submit.

---

## 3. API and BFF

| Call | Path | Body (key fields) | BFF behaviour |
|------|------|-------------------|---------------|
| **workspace.initialize** | `POST /api/v1/workspace/initialize` | userName, activeCtx, orgType, departments, connectedApps, industry, companySize, userType, desiredOutcome, workspaceName | Upsert `tenant_spine_config`: domains=departments, active_ctx, org_type, depth_matrix_snapshot (domains, connected_connectors, industry, company_size, desired_outcome, workspace_name), connected_connectors; industry, company_size, user_type columns (migration 054). Audit log. |
| **workspace.initializeSpine** | `POST /api/v1/workspace/initialize-spine` | domain (departments[0]), connectors, industry | Seed domain-specific schema observations (expected fields, completeness) for Adaptive Spine. |

Gateway: `/api/v1/workspace` → BFF. Auth: JWT + x-tenant-id (user id as tenant_id).

---

## 4. What gets stored

| Store | Content |
|-------|---------|
| **tenant_spine_config** | tenant_id, domains (from departments), active_ctx, org_type, schema_version, depth_matrix_snapshot (domains, connected_connectors, industry, company_size, desired_outcome, workspace_name), connected_connectors, industry, company_size, user_type, updated_at. |
| **audit_log** | action=workspace.initialize; details: connectedApps, role, userName, activeCtx, departments, industry, companySize, userType, desiredOutcome, workspaceName. |
| **Spine seed** | initializeSpine: domain-specific observations for primary domain and selected connectors. |

---

## 5. How onboarding drives Work

- **First domain:** `departments[0]` is the initial Work domain; WorkspaceShell receives `initialCtx` from first department’s CTX (e.g. SALES → CTX_SALES).
- **Nav and modules:** BFF dashboard, projection, readiness use `getTenantSpineConfigJson()`; response includes `tenant_domains`. Workspace nav and content router use tenant config so only admitted domains and modules appear.
- **Loader / Normalizer:** When Supabase env is set, Loader uses `getTenantAllowedDomainKeys(tenant_spine_config.domains)`; Normalizer uses `getTenantAllowedEntityTypes()`. So only data for onboarding-selected domains/entities enters the Spine.
- **Getting Started (future):** desired_outcome and workspace_name in depth_matrix_snapshot (and tenant_config) can drive a “Getting Started” strip or first-view suggestions.

---

## 6. File reference

| Area | File(s) |
|------|---------|
| Frontend flow | `apps/web/src/App.tsx` (auth state, handleOnboardingComplete, handleOnboardingStepComplete) |
| Onboarding UI | `apps/web/src/components/onboarding/onboarding-flow.tsx` |
| API client | `apps/web/src/lib/api-client.ts` (workspace.initialize, workspace.initializeSpine) |
| BFF | `services/workflow/src/index.ts` (initializeWorkspace, initializeAdaptiveSpine) |
| Tenant config | Supabase `tenant_spine_config` (migrations 051, 054) |
