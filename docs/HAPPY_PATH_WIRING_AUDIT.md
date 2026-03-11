# Happy Path Wiring Audit

> **Reference:** [PRODUCT_HAPPY_PATH.md](./PRODUCT_HAPPY_PATH.md)  
> **Last audit:** 2026-03-11

---

## Summary

| Segment | Status | Notes |
|---------|--------|-------|
| 1. Signup → Onboarding → Workspace | ✅ Partial | Demo auth; onboarding captures role/ctx; workspace.initialize on complete |
| 2. Personal Today (L2 insights + dismiss) | ❌ Not wired | HubTodayView + useL2Insights in src.bak only |
| 3. Connectors → Dashboard | ✅ Partial | IntegrationsHub uses connector API; RevOps dashboard uses mock |
| 4. L2 Pending Review → Approve → Decision Log | ❌ Not wired | PendingReviewView, DecisionLogView in src.bak only |
| 5. Governance & Audit | ✅ Partial | IntelligenceOverlay HITL wired; Audit view not in main app |
| 6. Knowledge | ❌ Not wired | No knowledge.search/sessions in main app |
| 7. Intelligence Overlay (Think/HITL/Spine/Govern) | ✅ Wired | API-backed when VITE_API_BASE_URL set |

---

## 1. Signup → Onboarding → First Workspace

| Step | Spec | Implementation | Status |
|------|------|-----------------|--------|
| 1.1 | User hits marketing → auth | Landing → /app, LoginPage, SignUpPage | ✅ |
| 1.2 | Auth (Supabase) | Demo login; real AuthProvider in src.bak | ⚠️ Demo |
| 1.3 | L0.5 Onboarding (6-step) | OnboardingFlow: Identity, Work Objects, Work Style | ✅ |
| 1.4 | Connect a tool (OAuth) | Onboarding has connectedApps picker; no OAuth redirect in flow | ⚠️ Picker only |
| 1.5 | spine.initialize | Called on onboarding complete | ✅ |
| 1.6 | workspace.initialize (L0→L3) | Called when getApiBaseUrl() | ✅ |
| 1.7 | Transition to workspace | setAuthState("workspace") → WorkspaceShell | ✅ |

**Gap:** Onboarding "Connect a tool" collects app names (slack, hubspot, etc.) but does not trigger OAuth via connector.authorize. IntegrationsHub (in workspace) does OAuth when user clicks Connect.

---

## 2. Personal Today (L2 Insights + Dismiss)

| Step | Spec | Implementation | Status |
|------|------|-----------------|--------|
| 2.1 | HubTodayView with useL2Insights | HubTodayView in src.bak | ❌ |
| 2.2 | GET /api/v1/l2/insights | L2 worker + gateway route | ✅ Backend |
| 2.3 | "Suggested by IntegrateWise" card | HubTodayView renders insights | ❌ |
| 2.4 | Dismiss → POST /api/v1/l2/events | useL2DismissInsight in src.bak | ❌ |

**Gap:** Main app PersonalShell uses PersonalDashboard for "today" — no L2 insights. HubTodayView and useL2Insights live in src.bak.

---

## 3. Connectors → Data Hydration → RevOps

| Step | Spec | Implementation | Status |
|------|------|-----------------|--------|
| 3.1 | Connector OAuth | IntegrationsHub: connector.listOAuth, connector.authorize | ✅ |
| 3.2 | getDashboard via BFF | workspace.dashboard(domain) in api-client | ✅ API |
| 3.3 | RevOps dashboard cards | RevOpsShell → RevOpsDashboard | ✅ UI |
| 3.4 | Dashboard reads spine-v2 | RevOpsDashboard uses mock/spine; no workspace.dashboard call | ⚠️ Mock |

**Gap:** RevOpsDashboard does not call workspace.dashboard(domain). L1ModuleContent uses useDomainTable (Spine) for BizOps.

---

## 4. L2 Recommendations: Pending Review → Decision Log

| Step | Spec | Implementation | Status |
|------|------|-----------------|--------|
| 4.1 | PendingReviewView | RevOpsPendingReviewView in src.bak | ❌ |
| 4.2 | GET /api/v1/l2/recommendations | L2 worker | ✅ Backend |
| 4.3 | Approve → POST .../decision | useL2Decide in src.bak | ❌ |
| 4.4 | DecisionLogView | RevOpsDecisionLogView in src.bak | ❌ |

**Gap:** RevOpsShell has no Pending Review or Decision Log views. These exist in src.bak with full L2 wiring.

**Note:** IntelligenceOverlay HITL tab uses a different path: cognitive.hitlQueue + hitlAction (workflow/BFF actions table). That is the Govern/HITL approval queue, not the L2 recommendations flow.

---

## 5. Governance & Audit

| Step | Spec | Implementation | Status |
|------|------|-----------------|--------|
| 5.1 | Act execution | IntelligenceOverlay ActView (mock) | ⚠️ Mock |
| 5.2 | Audit Log view | bizopsModules.auditLogs; not in main app content | ❌ |
| 5.3 | GET /api/v1/cognitive/audit | BFF route exists | ✅ Backend |
| 5.4 | Evidence drill-down | Not implemented | ❌ |

**Gap:** No Audit Log view in main app. IntelligenceOverlay has GovernView (cognitive.policies) and HITLView (hitlQueue, hitlAction) wired.

---

## 6. Knowledge & Memory

| Step | Spec | Implementation | Status |
|------|------|-----------------|--------|
| 6.1 | Knowledge bank UI | KnowledgeView in PersonalShell (placeholder) | ⚠️ Placeholder |
| 6.2 | knowledge.search | api-client has knowledge.search | ✅ API |
| 6.3 | knowledge.sessions | api-client has knowledge.sessions | ✅ API |
| 6.4 | UI calls knowledge API | No view uses knowledge.search/sessions | ❌ |

**Gap:** Knowledge views are placeholders. No wiring to knowledge API.

---

## 7. Intelligence Overlay (L2 Cognitive)

| Component | API | Status |
|-----------|-----|--------|
| ThinkView | cognitive.think | ✅ |
| HITLView | hitlQueue, hitlAction | ✅ |
| SpineView | pipeline.entities | ✅ |
| GovernView | cognitive.policies | ✅ |
| ActView | — | ⚠️ Mock |
| DigitalTwinView | — | ⚠️ Mock |

---

## 8. API Client & Init

| Item | Status |
|------|--------|
| initApiClient | ✅ Called in WorkspaceAppWithApiClient |
| getAccessToken | ⚠️ Returns null (demo) |
| getTenantId | ⚠️ Returns "default" |
| getViewContext | ✅ setViewContext(activeCtx) in workspace-shell |
| workspace.initialize | ✅ On onboarding complete |
| workspace.dashboard | ✅ In api-client; not used by views |
| pipeline.entities | ✅ Used by SpineView |
| connector.listOAuth, authorize | ✅ Used by IntegrationsHub |
| cognitive.think, hitlQueue, hitlAction, policies | ✅ Used by IntelligenceOverlay |
| knowledge.search, sessions | ✅ In api-client; no consumer |

---

## 9. L2 Client (src.bak)

The L2 happy path (insights, recommendations, decisions, events) is fully implemented in src.bak:

- `lib/l2-client.ts` — getInsights, getRecommendations, listDecisions, decideOnRecommendation, recordEvent
- `hooks/use-l2.ts` — useL2Insights, useL2Recommendations, useL2Decisions, useL2DismissInsight, useL2Decide
- `hub-today-view.tsx`, `pending-review-view.tsx`, `decision-log-view.tsx` — L2-backed views

**To complete happy path:** Promote these from src.bak into main app and wire into PersonalShell (Today) and RevOpsShell (Pending Review, Decision Log).

---

## 10. Verification Scripts

| Script | Purpose |
|--------|---------|
| `./scripts/verify-deployment.sh` | Health + L2 insights/recommendations |
| `./scripts/verify-l2-happy-path.sh` | Full L2 flow: insights → dismiss → recs → approve → decision log |

Run with: `BASE_URL=https://gateway.integratewise.ai ./scripts/verify-l2-happy-path.sh`

---

## Recommended Next Steps (Priority Order)

1. **Promote L2 views to main app**
   - Copy `use-l2.ts`, `l2-client.ts` to `src/` (adapt imports)
   - Add HubTodayView (or L2 insights section) to PersonalShell "today"
   - Add Pending Review + Decision Log to RevOpsShell (or BizOps Approvals)

2. **Wire RevOps dashboard to workspace.dashboard**
   - RevOpsDashboard: call workspace.dashboard("REVOPS") when API configured

3. **Wire AuthProvider**
   - Replace demo login with Supabase AuthProvider from src.bak
   - Pass getAccessToken, getTenantId to initApiClient

4. **OAuth in onboarding**
   - Optional: Add "Connect now" step that opens IntegrationsHub or redirects to connector OAuth

5. **Audit Log view**
   - Add Audit view to Admin/Approvals; call cognitive.audit or BFF /api/v1/cognitive/audit

6. **Knowledge search**
   - Wire KnowledgeView to knowledge.search when user searches

---

**Related:** [PHASE_ARCHITECTURE_WIRING.md](./PHASE_ARCHITECTURE_WIRING.md), [HAPPY_PATH_VIEW_WIRING.md](./HAPPY_PATH_VIEW_WIRING.md)
