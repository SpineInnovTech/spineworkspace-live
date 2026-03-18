# Onboarding Questions Check

> **Source:** `apps/web/src/components/onboarding/onboarding-flow.tsx`  
> **Backend:** `POST /api/v1/workspace/initialize` → BFF upserts `tenant_spine_config` (see [HARDENING_AND_WIRING.md](HARDENING_AND_WIRING.md)).  
> **Canonical (docs):** L0 Onboarding = **Who / Why / Domain** → `tenant_spine_config` (domains, active_ctx, depth_matrix_snapshot, connected_connectors).  
> **Full flow:** [docs/ONBOARDING_FLOW.md](ONBOARDING_FLOW.md) — steps, API, BFF, and how onboarding drives Work.

---

## Current flow (7 steps)

| Step  | Id           | Label      | Questions                                                                                                                  | Sent to backend?                        |
| ----- | ------------ | ---------- | -------------------------------------------------------------------------------------------------------------------------- | --------------------------------------- |
| **0** | usage-type   | Type       | "How will you use IntegrateWise?" (Personal / Work / Business)                                                             | ✅ → `userType`                         |
| **1** | industry     | Industry   | "What industry are you in?" (11 options: SaaS/Tech, Healthcare, etc.)                                                      | ✅ → `industry`                         |
| **2** | department   | Department | "Which areas do you work in?" (12 depts, multi-select)                                                                     | ✅ → `departments`; first → `activeCtx` |
| **3** | company-size | Size       | Company size (Solo, Startup, Small, Medium, Large, Enterprise)                                                             | ✅ → `companySize`                      |
| **4** | tools        | Tools      | Connect tools (structured: HubSpot, Salesforce, Stripe…; unstructured: Notion, Drive, Slack…; AI: ChatGPT, Claude, Gemini) | ✅ → `connectedApps`                    |
| **5** | outcome      | Outcome    | "What do you want to achieve?" (6 options: Pipeline visibility, Customer health, etc.)                                     | ✅ → `desiredOutcome`                   |
| **6** | workspace    | Workspace  | First name, Last name; optional workspace name                                                                             | ✅ → `userName`, `workspaceName`        |

**Progressive hydration:** After step 1 (industry) and step 2 (departments), the app can call `workspace.initialize` with partial payload so tenant_spine_config is updated early (optional; see App.tsx `handleOnboardingStepComplete`).

---

## What the backend receives and uses

| Payload field    | BFF usage                                                                                   |
| ---------------- | ------------------------------------------------------------------------------------------- |
| `userName`       | Audit log; default "User" if missing                                                        |
| `activeCtx`      | From first selected department; stored in `tenant_spine_config.active_ctx`                  |
| `departments`    | **Directly** → `tenant_spine_config.domains` (multi-select; no longer single role→CTX only) |
| `connectedApps`  | `tenant_spine_config.connected_connectors` and `depth_matrix_snapshot.connected_connectors` |
| `orgType`        | Derived from userType (business→HYBRID, else PRODUCT); `tenant_spine_config.org_type`       |
| `industry`       | `tenant_spine_config.industry` and `depth_matrix_snapshot.industry` (migration 054)         |
| `companySize`    | `tenant_spine_config.company_size`                                                          |
| `userType`       | `tenant_spine_config.user_type`                                                             |
| `desiredOutcome` | Audit log; also in `depth_matrix_snapshot.desired_outcome` (see BFF)                        |
| `workspaceName`  | Audit log; also in `depth_matrix_snapshot.workspace_name` (see BFF)                         |

**Department → activeCtx (frontend):** First selected department maps to CTX (e.g. SALES→CTX_SALES, CUSTOMER_SUCCESS→CTX_CS, ENGINEERING→CTX_TECH). Full list in `onboarding-flow.tsx` `DEPARTMENTS`.

---

## After onboarding complete (App.tsx)

1. **spine.initialize** (legacy `/spine/initialize`) — client state + optional backend.
2. **workspace.initialize** — `POST /api/v1/workspace/initialize` with full 7-step payload → BFF upserts `tenant_spine_config`.
3. **workspace.initializeSpine** — `POST /api/v1/workspace/initialize-spine` with `domain: departments[0]`, `connectors`, `industry` → seeds schema observations for primary domain.
4. **Auth:** Set `user_metadata.onboarding_complete = true` (so next load goes straight to workspace).
5. **Navigation:** `setAuthState("workspace")` → WorkspaceShell with `initialCtx` from onboarding; nav and content driven by `tenant_spine_config.domains`.

---

## Gaps and recommendations

| Issue                                                | Recommendation                                                                                                                                                                                                                               |
| ---------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **desiredOutcome / workspaceName** only in audit_log | BFF now stores them in `depth_matrix_snapshot` so GET tenant-config can expose them for "Getting Started" or first-view personalization.                                                                                                     |
| **Connector IDs**                                    | Onboarding uses: hubspot, salesforce, notion, drive, gmail, slack, confluence, sharepoint, chatgpt, claude, gemini, postgresql, jira, airtable, mysql, stripe, quickbooks, zendesk. Align with connector catalog and pipeline provider keys. |

---

## Alignment with docs (Who / Why / Domain)

- **Who:** First name + Last name → `userName` ✅
- **Why:** userType + desiredOutcome + departments (implicitly why) ✅
- **Domain:** **Multi-select departments** → `domains` in tenant_spine_config; first department drives `activeCtx` and initial Work view ✅

---

## Connector IDs (onboarding-flow.tsx)

Structured: hubspot, salesforce, postgresql, jira, airtable, mysql, stripe, quickbooks, zendesk.  
Unstructured: notion, drive, gmail, slack, confluence, sharepoint.  
AI: chatgpt, claude, gemini.  
Ensure connector/OAuth and pipeline use the same provider keys where applicable.
