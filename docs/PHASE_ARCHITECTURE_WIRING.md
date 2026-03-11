# IntegrateWise OS: Phase 1 → Phase 2 Architecture & Wiring

**Reference:** Consolidated from Phase 1 foundation and Phase 2 cognitive layer implementation.  
**App URL:** https://app.integratewise.ai  
**Deploy:** Cloudflare Pages connected to GitHub (direct Git integration).

---

## Layer Overview

| Layer | Purpose | Status |
|-------|---------|--------|
| **L0** | Onboarding, auth, tenant bootstrap, OAuth connectors, context capture | Partial (demo auth; OAuth in src.bak) |
| **L1** | Workspace (pure view), L1 modules, VIEWS API, Spine/Knowledge reads | ✅ Present |
| **L2** | Think, Govern, HITL, Act, Adjust, Memory, Entity 360 | UI present; API wiring partial |
| **L3** | Workers, D1, R2, Vectorize, Pipeline, Knowledge, MCP | ✅ Backend configured |

---

## L0 — Onboarding & External Systems

**Components:** Auth, Tenant bootstrap, Context capture, Progressive connector selection, OAuth flow

**Connections:**
```
External Systems (CRM, Slack, Notion) → L0 Onboarding
       │
       ├─ OAuth / Connector Flow → Tenants service → MCP → L3
       └─ Initial data seed → D1 (Spine) + R2 (Docs)
```

**Current:** Demo login/signup; onboarding captures role/ctx. Full AuthProvider + OAuth in `src.bak`.

---

## L1 — Workspace Layer (Pure View)

**Modules:** Home, Projects, Accounts, Contacts, Meetings, Docs, Tasks, Calendar, Notes, Knowledge Space, Team, Pipeline, Risks, Expansion, Analytics

**Reads:**
```
L1 Module Hook → VIEWS API →
  ├─ Spine (D1) → entities / timelines
  ├─ Knowledge (Vectorize + D1) → documents / embeddings
  ├─ Signals / Context → Think layer / Flow C
  └─ Evidence → Evidence Drawer
```

**Writes:** User edits/approvals → Act Layer → Pipeline → Spine/Knowledge

**Current:** L1 modules render; Spine uses Supabase Edge Functions. Gateway API client available in `lib/api-client.ts`.

---

## L2 — Cognitive Layer

**Components:** Think, Govern, HITL Queue, Act, Adjust, Memory, Agents

**Flow:**
```
Flow A (Spine) + Flow B (Knowledge) + Flow C (AI Memory)
          │
          ▼
      ENTITY 360 (Spine + Knowledge + Signals)
          │
          ▼
        THINK Layer → action_proposals
          │
          ▼
        GOVERN → Hard Gate: no execution without approval
          │
          ▼
       HITL Queue (Supabase DO + actions table)
          │
     ┌────┴─────┐
     │ APPROVE   │ DENY
     ▼          ▼
   ACT Layer   ADJUST Layer
     │          │
     └─────┬────┘
           ▼
         PIPELINE → Spine / Knowledge updated
           │
           ▼
        ENTITY 360 picks up new signals
           │
           ▼
        Evidence recorded → Evidence Drawer
```

**Current:** IntelligenceOverlay (Think, Act, HITL, Govern, Adjust) UI present; Think, HITL, Spine, Govern wired to Gateway API. Mock fallback when `VITE_API_BASE_URL` unset.

---

## L3 — Platform / Cloudflare Backend

**Workers:** Auth, Tenants, Spine, Loader, Normalizer, Knowledge, MCP Connector, Think, Act, Govern, Evidence Store, Views, Streams

**Storage:** D1 (Spine, Evidence), R2 (raw files), Vectorize (embeddings), KV (config)

**Flow:**
```
Webhook / Upload → Loader → Normalizer → Pipeline → Spine / Knowledge
MCP Writes → IQ Hub → Memory + Evidence
Act Execution → Connector → Pipeline → Spine → Think picks up
Adjust → Memory Consolidator → Updates summaries → Think
Views API → L1 Modules
Signals → Think / Alerts / Agent triggers
```

---

## Connectors Wiring

| Connector | OAuth | Sync | Pipeline | Workspace |
|-----------|-------|------|----------|-----------|
| HubSpot / Salesforce / Slack / Notion | Tenants | Webhook/MCP | Pipeline → Spine | L1 |
| GitHub / Jira / Linear / Asana | Tenants | MCP | Pipeline | L1 |
| OpenAI / Anthropic | MCP | AI sessions → Memory | Think + Act | AI actions |
| Others (Stripe, Google, etc.) | Partial | Webhook → Pipeline | Spine | L1 |

**API:** `connector.list()`, `connector.authorize(provider)`, `connector.disconnect(provider)`, `connector.status(provider)`

---

## API Client (lib/api-client.ts)

**Init:** Call `initApiClient({ getAccessToken, getTenantId, getViewContext })` from App/AppShell after auth mounts.

**Routes:**
- `workspace.*` — dashboard, space, view, navigation
- `pipeline.*` — entities, entity, status, schema, completeness
- `connector.*` — list, authorize, disconnect, status
- `knowledge.*` — search, documents, upload, sessions
- `cognitive.*` — think, hitlQueue, hitlAction, act, policies, evidence
- `intelligence.*` — signals, situations, agents

**Headers:** `Authorization`, `x-tenant-id`, `x-view-context`, `x-idempotency-key`, `x-approval-token`

---

## Outstanding / Next Phase

1. **P0:** Wire AuthProvider (Supabase PKCE) and `initApiClient` in App
2. **P1:** IntegrationsHub → `connector.list()`, `connector.authorize()` on Connect ✅
3. **P1:** ThinkView → `cognitive.think` ✅
4. **P1:** HITLView → `hitlQueue` + `hitlAction` (body: `{ action_id, decision }`) ✅
5. **P2:** Spine → Gateway `/api/v1/pipeline/*` when `VITE_API_BASE_URL` set
6. **P2:** Flow B (knowledge search, upload, sessions)
7. **P2:** Flow C (contextToTruth, memories)
8. **P2:** Entity 360 view from `src.bak`

---

## File Reference

| Path | Purpose |
|------|---------|
| `apps/web/src/App.tsx` | Entry; routing; WorkspaceApp |
| `apps/web/src/lib/api-client.ts` | Gateway API client |
| `apps/web/src/components/spine/spine-client.tsx` | Spine SSOT consumer |
| `apps/web/src/components/workspace-shell.tsx` | Workspace shell |
| `apps/web/src/components/intelligence-overlay-new.tsx` | L2 overlay |
| `apps/web/src/components/integrations-hub.tsx` | Connectors UI |
| `apps/web/src.bak/components/auth/auth-provider.tsx` | Full AuthProvider |
| `services/gateway/src/index.ts` | Gateway routing |
