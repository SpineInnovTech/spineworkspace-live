# Onboarding flow — end to end

Single reference for **L0 Onboarding**: UI steps → API → BFF → `tenant_spine_config` → Workspace (first domain, nav, Work modules).

**Related:** [ONBOARDING_QUESTIONS_CHECK.md](ONBOARDING_QUESTIONS_CHECK.md) (questions and payload), [HARDENING_AND_WIRING.md](HARDENING_AND_WIRING.md) (BFF endpoints), [AGENTS.md](AGENTS.md) (invariant: onboarding drives Work).  
**Design alignment:** [ONBOARDING_DESIGN_ALIGNMENT.md](ONBOARDING_DESIGN_ALIGNMENT.md) — Figma / L0 four-stage design vs current 7-step implementation; what’s missing and recommended sequence.

---

## Target design (Figma / L0 four stages)

The documented L0 spec and Figma design describe **four stages** (see [PRODUCT_ARCHITECTURE_FROM_CODE.md](architecture/PRODUCT_ARCHITECTURE_FROM_CODE.md) § L0, [ONBOARDING_DESIGN_ALIGNMENT.md](ONBOARDING_DESIGN_ALIGNMENT.md)):

1. **Entry + AI Insights** — Name + DOB; AI personality → working style, strengths, growth areas (first “wow moment”).
2. **AI Loader Demo** — Natural language input → structured actions across tools (second “wow moment”).
3. **Context Selection** — Two paths: Productivity Hub (OS) or CS Platform; signup (Google OAuth / email) here.
4. **Tool Connect + First Hydration** — Connect 1–2 tools (OAuth/upload); backfill via 8-stage pipeline; workspace bootstrap.

The **current implementation** is **4 screens** (optimized from 7): Welcome + Usage Type → Profile → Goals + Workspace → Connect. **UI alignment:** Step 2 shows “This configures your adaptive Spine schema”, a callout that BFF upserts `tenant_spine_config` in real-time, and a “Spine schema hydrating” message when industry + department are set; Step 3 uses “Set your goals & workspace” and shortened goal/workspace-type labels; Step 4 groups connectors as **Structured Data (Flow A)**, **Unstructured Data (Flow B)**, **AI Chats (Flow C)** with an info box and “Launch Workspace”. **Progressive hydration:** On profile (step 1) changes, a debounced callback notifies the parent so it can call `workspace.initialize` with partial data. Gaps vs Figma: **Entry + AI Insights** and **AI Loader Demo** are missing. Full gap analysis: [ONBOARDING_DESIGN_ALIGNMENT.md](ONBOARDING_DESIGN_ALIGNMENT.md).

---

## How L0 introduces reality

**"L0 introduces reality"** means: the system learns **what exists** and **what you intend to work with** during onboarding. Nothing is assumed—you tell the system who you are, what you care about, and where your data lives. That becomes the boundary for everything that follows.

1. **You declare your intent** — During onboarding you answer:
   - **Who you are:** user type (personal / work / business), industry, departments (e.g. Sales, Support), company size, what you want to achieve, and your workspace name.
   - **Where your data lives:** which apps you connect (e.g. Salesforce, Zendesk, billing tools).
   - The system saves this as your **workspace setup**. Without it, the workspace has no scope: no areas, no allowed data sources, no data flow.

2. **Only data that fits gets in** — The system only pulls and uses data that matches what you declared: the departments (domains) and kinds of records (e.g. contacts, tickets) you said you work with. So the **real data** from your apps enters _after_ onboarding; onboarding defines _which_ of that data is allowed in.

3. **Handoff to the workspace** — When you finish onboarding, the app saves your setup and prepares the workspace. From then on, the main workspace and any recommendations or actions only see and use data that fits what you declared.

**In short:** L0 introduces reality by **you saying what's true for you** (who you are, what you do, which apps and outcomes matter). That is saved as your workspace setup and **gates** everything later: which data is pulled in and what the workspace shows. Your connected apps then supply the actual records that fit that setup.

---

## 1. Entry and routing

| Where              | What                                                                                                                                                         |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **App.tsx**        | After auth: if `user_metadata.onboarding_complete` → workspace; else → onboarding.                                                                           |
| **OnboardingFlow** | `apps/web/src/components/onboarding/onboarding-flow.tsx` — 4 screens: Welcome + Usage Type → Profile → Goals + Workspace → Connect.                          |
| **On complete**    | `handleOnboardingComplete` → spine.initialize (legacy) + workspace.initialize + workspace.initializeSpine → set auth metadata → `setAuthState("workspace")`. |

---

## 2. Steps and payload (4-screen flow)

| Screen | Step id         | Collects                                                                               | Maps to backend                                                                                    |
| ------ | --------------- | -------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| 0      | welcome-usage   | userType (personal / work / business)                                                  | userType → orgType (business→HYBRID, else PRODUCT)                                                 |
| 1      | profile         | industry (11), departments (12), companySize                                           | industry + departments → **Schema Picker**; feeds getSpineConfig(industry, domain)                 |
| 2      | goals-workspace | desiredOutcome, workspaceName, workspaceType, userName, **linkKnowledgeUIToEntity360** | depth_matrix_snapshot; link_knowledge_ui_to_entity360 gates Entity 360/Twin access to Knowledge UI |
| 3      | connect         | connectedApps (connector IDs)                                                          | connected_connectors                                                                               |

**Skip Profile:** When user skips Profile, defaults apply: industry=SAAS_TECH, department=SALES, companySize=startup. Schema Picker always has baseline.

**Skip Connect:** When user skips Connect (step 3), `handleComplete` runs with whatever is in state; connectedApps may be empty.

**Personal usage type:** For `userType: "personal"`, orgType=PRODUCT; Schema Router uses BIZOPS or first department as fallback when domains are minimal.

**Progressive hydration:** `onStepComplete` after Profile (step 1) calls `workspace.initialize` with partial data so tenant config exists before final submit.

**Legacy step mapping (for API/BFF):** Old step 0–6 map to screens: 0→welcome; 1→profile (industry+dept+companySize); 2→goals-workspace; 3→connect. Final payload merges all.

---

## 3. API and BFF

| Call                          | Path                                      | Body (key fields)                                                                                                                                                       | BFF behaviour                                                                                                                                                                                                   |
| ----------------------------- | ----------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **workspace.initialize**      | `POST /api/v1/workspace/initialize`       | userName, activeCtx, orgType, departments, connectedApps, industry, companySize, userType, desiredOutcome, workspaceName, workspaceType, **linkKnowledgeUIToEntity360** | Upsert `tenant_spine_config`: depth_matrix_snapshot includes link_knowledge_ui_to_entity360 (boolean). When true, Entity 360 and Twin can read Knowledge UI (compounding space) for truth + context. Audit log. |
| **workspace.initializeSpine** | `POST /api/v1/workspace/initialize-spine` | domain (departments[0]), connectors, industry                                                                                                                           | Seed domain-specific schema observations (expected fields, completeness) for Adaptive Spine.                                                                                                                    |

Gateway: `/api/v1/workspace` → BFF. Auth: JWT + x-tenant-id (user id as tenant_id).

---

## 4. What gets stored

| Store                   | Content                                                                                                                                                                                                                                                                                            |
| ----------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **tenant_spine_config** | tenant_id, domains, active_ctx, org_type, schema_version, depth_matrix_snapshot (domains, connected_connectors, industry, company_size, desired_outcome, workspace_name, workspace_type, **link_knowledge_ui_to_entity360**), connected_connectors, industry, company_size, user_type, updated_at. |
| **audit_log**           | action=workspace.initialize; details: connectedApps, role, userName, activeCtx, departments, industry, companySize, userType, desiredOutcome, workspaceName.                                                                                                                                       |
| **Spine seed**          | initializeSpine: domain-specific observations for primary domain and selected connectors.                                                                                                                                                                                                          |

---

## 5. How onboarding drives Work

- **Schema Picker:** Onboarding industry + departments → tenant_spine_config. Schema Router resolves baseline = getSpineConfig(industry, department) ∪ tenant-grown (spine_schema_registry). See FULL_DATA_FLOW_SPEC §14.
- **Knowledge UI → Entity 360 / Twin:** When user selects "Yes, link Knowledge to AI" (linkKnowledgeUIToEntity360=yes), depth_matrix_snapshot.link_knowledge_ui_to_entity360=true. Entity 360 and Twin agent can then read Knowledge UI (compounding space) for truth + context. When "No", they see only Spine + Flow B Knowledge; Knowledge UI stays separate.
- **First domain:** `departments[0]` is the initial Work domain; WorkspaceShell receives `initialCtx` from first department’s CTX (e.g. SALES → CTX_SALES).
- **Nav and modules:** BFF dashboard, projection, readiness use `getTenantSpineConfigJson()`; response includes `tenant_domains`. Workspace nav and content router use tenant config so only admitted domains and modules appear.
- **Loader / Normalizer:** When Supabase env is set, Loader uses `getTenantAllowedDomainKeys(tenant_spine_config.domains)`; Normalizer uses `getTenantAllowedEntityTypes()`. So only data for onboarding-selected domains/entities enters the Spine.
- **Getting Started (future):** desired_outcome and workspace_name in depth_matrix_snapshot (and tenant_config) can drive a “Getting Started” strip or first-view suggestions.

---

## 6. File reference

| Area          | File(s)                                                                                     |
| ------------- | ------------------------------------------------------------------------------------------- |
| Frontend flow | `apps/web/src/App.tsx` (auth state, handleOnboardingComplete, handleOnboardingStepComplete) |
| Onboarding UI | `apps/web/src/components/onboarding/onboarding-flow.tsx`                                    |
| API client    | `apps/web/src/lib/api-client.ts` (workspace.initialize, workspace.initializeSpine)          |
| BFF           | `services/workflow/src/index.ts` (initializeWorkspace, initializeAdaptiveSpine)             |
| Tenant config | Supabase `tenant_spine_config` (migrations 051, 054)                                        |
