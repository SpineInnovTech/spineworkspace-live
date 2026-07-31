# Frontend Data Fetch Map — apps/web

Generated: 2026-07-31

---

## Environment Variables Used

| Variable | Usage | Fallback |
|---|---|---|
| `NEXT_PUBLIC_IW_API_URL` | Primary gateway base URL (used by `api-client.ts`) | `https://gateway.integratewise.ai` |
| `NEXT_PUBLIC_API_BASE_URL` | Alternate gateway base URL (used by many hooks/components) | `http://localhost:8786` |
| `NEXT_PUBLIC_AUTH_URL` | Auth service base URL | `https://gateway.dev.integratewise.ai` |
| `NEXT_PUBLIC_SPINE_URL` | Direct Spabase URL (legacy) | `""` |
| `NEXT_PUBLIC_SPINE_PROVIDER` | Spine driver: `gateway-proxy` or `local-mock` | `gateway-proxy` |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | Clerk auth (alternative auth path) | — |
| `NEXT_PUBLIC_WORKFLOW_URL` | Workflow service (deprecated components) | `https://workflow.integratewise.ai` |

---

## API Client Abstractions

| Client | File | Base URL Source | Auth Method |
|---|---|---|---|
| **`apiFetch()`** (primary) | `lib/api-client.ts` | `NEXT_PUBLIC_IW_API_URL` → `gateway.integratewise.ai` | Bearer + x-tenant-id via AuthManager |
| **`GatewayHttpClient`** | `lib/gateway-client.ts` | `NEXT_PUBLIC_API_BASE_URL` → `localhost:8786` | Bearer + x-tenant-id via AuthManager |
| **`BillingClient`** | `lib/billing-client.ts` | `NEXT_PUBLIC_API_BASE_URL` → `gateway.integratewise.ai` | Bearer + x-tenant-id (manual setAuth) |
| **`spineClient`** (Supabase-like) | `utils/spine/client.ts` | `NEXT_PUBLIC_SPINE_URL` or gateway adapter | Mock or gateway adapter |
| **`AuthManager`** | `lib/auth-manager.ts` | `NEXT_PUBLIC_AUTH_URL` → `gateway.dev.integratewise.ai` | JWT |
| **`SSEClient`** | `lib/sse-client.ts` | `NEXT_PUBLIC_API_BASE_URL` | Token in query params |
| **Direct `fetch()`** | Various components | `NEXT_PUBLIC_API_BASE_URL` or relative `/api/*` | Varies |

---

## Master Fetch Table

### 1. Authentication (lib/auth-manager.ts)

| Component/Client | URL Path | Method | Expected Response | Client Library | Status |
|---|---|---|---|---|---|
| `AuthManager` | `{AUTH_BASE_URL}/api/v1/auth/login` | POST | `{ token, user: { id, email, tenant_id, role } }` | Raw fetch | wired |
| `AuthManager` | `{AUTH_BASE_URL}/api/v1/auth/signup` | POST | `{ token, user: { id, email, tenant_id, role } }` | Raw fetch | wired |
| `AuthManager` | `{AUTH_BASE_URL}/oauth/token` | POST | `{ access_token }` | Raw fetch | wired |
| `AuthManager` | `{AUTH_BASE_URL}/api/v1/auth/me` | GET | User profile (JWT validation) | Raw fetch | wired |

### 2. Core API Client (lib/api-client.ts)

| Component/Client | URL Path | Method | Expected Response | Client Library | Status |
|---|---|---|---|---|---|
| `apiFetch()` | `/api/v1/workspace/connectors/nango-session` | POST | Nango session data | apiFetch | wired |
| `apiFetch()` | `/api/v1/workspace/connectors/{id}/disconnect` | POST | Disconnect result | apiFetch | wired |
| `apiFetch()` | `/api/v1/workspace/register-connector` | POST | Registration result | apiFetch | wired |
| `apiFetch()` | `/api/v1/workspace/connectors/catalog` | GET | Connector catalog array | apiFetch | wired |
| `apiFetch()` | `/api/v1/workspace/connectors` | GET | Connector list | apiFetch | wired |
| `apiFetch()` | `/api/v1/integrations/{provider}/authorize` | POST | `{ authorization_url, connection_id }` | apiFetch | wired |
| `apiFetch()` | `/api/v1/integrations/{provider}` | DELETE | Disconnect result | apiFetch | wired |
| `apiFetch()` | `/api/v1/integrations/{provider}` | GET | `{ provider, status }` | apiFetch | wired |

### 3. Spine Client (lib/spine-client.ts)

| Component/Client | URL Path | Method | Expected Response | Client Library | Status |
|---|---|---|---|---|---|
| `spineClient.query()` | `/api/v1/pipeline/spine/{objectType}` | GET | SpineRecord[] | apiFetch | wired |
| `spineClient.get()` | `/api/v1/pipeline/spine/{objectType}/{id}` | GET | SpineRecord | apiFetch | wired |
| `spineClient.getCompleteness()` | `/api/v1/pipeline/spine/{objectType}/{id}/completeness` | GET | CompletenessScore | apiFetch | wired |
| `spineClient.getSchema()` | `/api/v1/pipeline/spine/{objectType}/schema` | GET | SchemaField[] | apiFetch | wired |
| `spineClient.ingestCSV()` | `/api/v1/pipeline/ingest/csv` | POST | Ingest result | apiFetch | wired |

### 4. Spine Projection Client (components/l2/spine/spine-client.tsx)

| Component/Client | URL Path | Method | Expected Response | Client Library | Status |
|---|---|---|---|---|---|
| `initializeSpine()` | `/api/v1/workspace/initialize-spine` | POST | Init result | apiFetch | wired |
| `fetchProjection()` | `/api/v1/workspace/projection/{department}` | GET | Department projection data | apiFetch | wired |
| `fetchReadiness()` | `/api/v1/workspace/readiness` | GET | `Record<string, DepartmentReadiness>` | apiFetch | wired |
| `fetchEntities()` | `/api/v1/workspace/entities?type={type}` | GET | `{ type, count, entities[], provenance }` | apiFetch | wired |
| `fetchSpineMetadata()` | `/api/v1/workspace/metadata` | GET | Spine metadata | apiFetch | wired |
| `addConnector()` | `/api/v1/workspace/register-connector` | POST | Registration result | apiFetch | wired |
| `initializeCSM()` | `/api/v1/workspace/csm/initialize` | POST | Init result | apiFetch | wired |
| `fetchCSMTable()` | `/api/v1/workspace/csm/{table}` | GET | `{ table, count, data[] }` | apiFetch | wired |
| `fetchCSMRecord()` | `/api/v1/workspace/csm/{table}/{id}` | GET | Record | apiFetch | wired |
| `fetchCSMSchema()` | `/api/v1/workspace/csm/schema` | GET | CSM schema | apiFetch | wired |
| `fetchDomainRegistry()` | `/api/v1/workspace/domain/registry` | GET | Domain registry | apiFetch | wired |
| `initializeAllDomains()` | `/api/v1/workspace/domain/initialize-all` | POST | Bulk init result | apiFetch | wired |
| `initializeDomain()` | `/api/v1/workspace/domain/{domain}/initialize` | POST | Domain init result | apiFetch | wired |
| `fetchDomainSchema()` | `/api/v1/workspace/domain/{domain}/schema` | GET | Domain schema | apiFetch | wired |
| `fetchDomainTable()` | `/api/v1/workspace/domain/{domain}/{table}` | GET | `{ domain, table, count, data[] }` | apiFetch | wired |
| `fetchDomainRecord()` | `/api/v1/workspace/domain/{domain}/{table}/{id}` | GET | Record | apiFetch | wired |
| `createDomainRecord()` | `/api/v1/workspace/domain/{domain}/{table}` | POST | Created record | apiFetch | wired |
| `updateDomainRecord()` | `/api/v1/workspace/domain/{domain}/{table}/{id}` | PUT | Updated record | apiFetch | wired |
| `deleteDomainRecord()` | `/api/v1/workspace/domain/{domain}/{table}/{id}` | DELETE | Delete result | apiFetch | wired |

### 5. Workspace API (api/workspace-api.ts)

| Component/Client | URL Path | Method | Expected Response | Client Library | Status |
|---|---|---|---|---|---|
| `getTodayView()` | `{API_BASE}/workspace/today` | GET | TodayViewResponse | Raw fetch | wired |
| `getAccountsList()` | `{API_BASE}/workspace/accounts` | POST | AccountsListResponse | Raw fetch | wired |
| `getAccountDetail()` | `{API_BASE}/workspace/accounts/{id}` | GET | AccountDetailResponse | Raw fetch | wired |
| `getTasksList()` | `{API_BASE}/workspace/tasks` | GET | TasksResponse | Raw fetch | wired |
| `getSignals()` | `{API_BASE}/workspace/signals` | GET | SignalsResponse | Raw fetch | wired |
| `completeTask()` | `{API_BASE}/workspace/tasks/{id}/complete` | POST | void | Raw fetch | wired |
| `askTwin()` | `{API_BASE}/twin/ask` | POST | `{ answer, sources, followUpQuestions }` | Raw fetch | wired |
| `getTwinPrediction()` | `{API_BASE}/twin/predict` | POST | `{ prediction, confidence, factors }` | Raw fetch | wired |

### 6. Workspace Gateway Client (lib/api.ts)

| Component/Client | URL Path | Method | Expected Response | Client Library | Status |
|---|---|---|---|---|---|
| `api.getDashboard()` | `/api/v1/workspace/dashboard` | GET | WorkspaceDashboardResponse | spineClient+fetch | wired |
| `api.getEntities()` | `/api/v1/workspace/entities` | GET | Entity list | spineClient+fetch | wired |
| `api.getEntity()` | `/api/v1/pipeline/entities/{id}` | GET | Entity detail | spineClient+fetch | wired |
| `api.getSignals()` | `/api/v1/cognitive/signals` | GET | Signal list | spineClient+fetch | wired |
| `api.getApprovals()` | `/api/v1/cognitive/hitl/queue` | GET | Approval queue | spineClient+fetch | wired |
| `api.approve()` | `/api/v1/cognitive/hitl/queue` | POST | Approval result | spineClient+fetch | wired |
| `api.deny()` | `/api/v1/cognitive/hitl/queue` | POST | Deny result | spineClient+fetch | wired |
| `api.search()` | `/api/v1/knowledge/search?q={query}` | GET | Knowledge search results | spineClient+fetch | wired |
| `api.listConnectors()` | `/api/v1/connector/list` | GET | Connector list | spineClient+fetch | wired |
| `api.connectTool()` | `/api/v1/connector/oauth/init/{tool}` | POST | OAuth init result | spineClient+fetch | wired |
| `api.ingestData()` | `/api/v1/connector/ingest` | POST | Ingest result | spineClient+fetch | wired |
| `api.brainstorm()` | `/api/v1/brainstorm` | POST | Brainstorm result | spineClient+fetch | wired |
| `api.getAuditLog()` | `/api/v1/cognitive/audit` | GET | Audit log entries | spineClient+fetch | wired |

### 7. L2 Client (lib/l2-client.ts)

| Component/Client | URL Path | Method | Expected Response | Client Library | Status |
|---|---|---|---|---|---|
| `getInsights()` | `/api/v1/l2/insights` | GET | L2Insight[] | apiFetch | wired |
| `getRecommendations()` | `/api/v1/l2/recommendations` | GET | L2Recommendation[] | apiFetch | wired |
| `listDecisions()` | `/api/v1/l2/recommendations` | GET | L2Recommendation[] (decided) | apiFetch | wired |
| `decideOnRecommendation()` | `/api/v1/cognitive/hitl/queue` | POST | HITL action result | apiFetch | wired |
| `getEntities()` | `/api/v1/workspace/entities` | GET | L2Entity[] | apiFetch | wired |
| `getContextFor()` | `/api/v1/cognitive/evidence/{entityId}` | GET | L2Context | apiFetch | wired |
| `getHITLQueue()` | `/api/v1/cognitive/hitl/queue` | GET | Approvals array | apiFetch | wired |
| `approveHITLAction()` | `/api/v1/cognitive/hitl/queue` | POST | void | apiFetch | wired |
| `getAuditTrail()` | `/api/v1/cognitive/audit` | GET | Audit entries | apiFetch | wired |
| `recordEvent()` | `/api/v1/l2/events` | POST | void (best-effort) | apiFetch | wired |

### 8. Proposals API (lib/proposals-api.ts)

| Component/Client | URL Path | Method | Expected Response | Client Library | Status |
|---|---|---|---|---|---|
| `listProposals()` | `/api/v1/intelligence/proposals` | GET | `ProposalOpsProjection[]` | apiFetch | wired |
| `approveProposal()` | `/api/v1/intelligence/proposals/{id}/approve` | POST | `ProposalActionResponse` | apiFetch | wired |
| `rejectProposal()` | `/api/v1/intelligence/proposals/{id}/reject` | POST | `ProposalActionResponse` | apiFetch | wired |

### 9. Billing Client (lib/billing-client.ts)

| Component/Client | URL Path | Method | Expected Response | Client Library | Status |
|---|---|---|---|---|---|
| `getPlans()` | `{baseUrl}/api/v1/billing/plans` | GET | `SKU[]` | Raw fetch | wired |
| `createCheckout()` | `{baseUrl}/api/v1/billing/checkout` | POST | `CheckoutResponse` | Raw fetch | wired |
| `getSubscription()` | `{baseUrl}/api/v1/billing/subscription` | GET | `GetSubscriptionResponse` | Raw fetch | wired |
| `listSubscriptions()` | `{baseUrl}/api/v1/billing/subscription` | GET | `ListSubscriptionsResponse` | Raw fetch | wired |
| `getEntitlements()` | `{baseUrl}/api/v1/billing/entitlements/{tenantId}` | GET | `Entitlements` | Raw fetch | wired |
| `recordUsage()` | `{baseUrl}/api/v1/billing/usage` | POST | `{ id, message }` | Raw fetch | wired |
| `getUsage()` | `{baseUrl}/api/v1/billing/usage/{tenantId}` | GET | `{ usage[] }` | Raw fetch | wired |
| `getInvoices()` | `{baseUrl}/api/v1/billing/invoices/{tenantId}` | GET | `{ invoices[] }` | Raw fetch | wired |

### 10. Customer Success API (lib/api-cs.ts)

| Component/Client | URL Path | Method | Expected Response | Client Library | Status |
|---|---|---|---|---|---|
| `csApi.accounts.list()` | `/api/v1/workspace/cs/accounts` | GET | `Account[]` | apiFetch | wired |
| `csApi.accounts.get()` | `/api/v1/workspace/cs/accounts/{id}` | GET | `Account` | apiFetch | wired |
| `csApi.accounts.update()` | `/api/v1/workspace/cs/accounts/{id}` | PATCH | `Account` | apiFetch | wired |
| `csApi.contacts.list()` | `/api/v1/workspace/cs/contacts` | GET | `Contact[]` | apiFetch | wired |
| `csApi.contacts.get()` | `/api/v1/workspace/cs/contacts/{id}` | GET | `Contact` | apiFetch | wired |
| `csApi.contacts.create()` | `/api/v1/workspace/cs/contacts` | POST | `Contact` | apiFetch | wired |
| `csApi.contacts.update()` | `/api/v1/workspace/cs/contacts/{id}` | PATCH | `Contact` | apiFetch | wired |
| `csApi.contacts.delete()` | `/api/v1/workspace/cs/contacts/{id}` | DELETE | void | apiFetch | wired |
| `csApi.tasks.list()` | `/api/v1/workspace/cs/tasks` | GET | `Task[]` | apiFetch | wired |
| `csApi.tasks.get()` | `/api/v1/workspace/cs/tasks/{id}` | GET | `Task` | apiFetch | wired |
| `csApi.tasks.create()` | `/api/v1/workspace/cs/tasks` | POST | `Task` | apiFetch | wired |
| `csApi.tasks.update()` | `/api/v1/workspace/cs/tasks/{id}` | PATCH | `Task` | apiFetch | wired |
| `csApi.tasks.delete()` | `/api/v1/workspace/cs/tasks/{id}` | DELETE | void | apiFetch | wired |
| `csApi.tasks.move()` | `/api/v1/workspace/cs/tasks/{id}/move` | POST | `Task` | apiFetch | wired |
| `csApi.risks.list()` | `/api/v1/workspace/cs/risks` | GET | `Risk[]` | apiFetch | wired |
| `csApi.risks.get()` | `/api/v1/workspace/cs/risks/{id}` | GET | `Risk` | apiFetch | wired |
| `csApi.risks.create()` | `/api/v1/workspace/cs/risks` | POST | `Risk` | apiFetch | wired |
| `csApi.risks.update()` | `/api/v1/workspace/cs/risks/{id}` | PATCH | `Risk` | apiFetch | wired |
| `csApi.risks.mitigate()` | `/api/v1/workspace/cs/risks/{id}/mitigate` | POST | `Risk` | apiFetch | wired |
| `csApi.renewals.list()` | `/api/v1/workspace/cs/renewals` | GET | `Renewal[]` | apiFetch | wired |
| `csApi.renewals.get()` | `/api/v1/workspace/cs/renewals/{id}` | GET | `Renewal` | apiFetch | wired |
| `csApi.renewals.updateConfidence()` | `/api/v1/workspace/cs/renewals/{id}/confidence` | POST | `Renewal` | apiFetch | wired |
| `csApi.health.get()` | `/api/v1/workspace/cs/health/{accountId}` | GET | `HealthMetric` | apiFetch | wired |
| `csApi.health.recalculate()` | `/api/v1/workspace/cs/health/{accountId}/recalculate` | POST | `HealthMetric` | apiFetch | wired |
| `csApi.insights.list()` | `/api/v1/workspace/cs/insights` | GET | `Insight[]` | apiFetch | wired |
| `csApi.insights.dismiss()` | `/api/v1/workspace/cs/insights/{id}/dismiss` | POST | void | apiFetch | wired |
| `csApi.insights.act()` | `/api/v1/workspace/cs/insights/{id}/act` | POST | void | apiFetch | wired |
| `csApi.dashboard.executive()` | `/api/v1/workspace/cs/dashboard/executive` | GET | Executive dashboard data | apiFetch | wired |
| `csApi.success.page()` | `/api/v1/workspace/success/page/{pageId}` | GET | `SuccessPageProjection` | apiFetch | wired |
| `csApi.success.csPage()` | `/api/v1/workspace/cs/page/{pageId}` | GET | `SuccessPageProjection` | apiFetch | wired |
| `csApi.success.tamPage()` | `/api/v1/workspace/tam/page/{pageId}` | GET | `SuccessPageProjection` | apiFetch | wired |

### 11. Onboarding API (lib/onboarding-api.ts)

| Component/Client | URL Path | Method | Expected Response | Client Library | Status |
|---|---|---|---|---|---|
| `initializeWorkspace()` | `/api/v1/workspace/initialize` | POST | `{ tenantId, workspaceId, slug? }` | GatewayHttpClient | wired |
| `configureProfile()` (domain) | `/api/v1/workspace/configure-domain` | POST | Config result | GatewayHttpClient | wired |
| `configureProfile()` (rbac) | `/api/v1/workspace/configure-rbac` | POST | Config result | GatewayHttpClient | wired |
| `authorizeConnector()` | `/api/v1/connectors/{provider}/authorize` | GET | `{ authUrl, state, provider }` | GatewayHttpClient | wired |
| `handleConnectorCallback()` | `/api/v1/connectors/{provider}/callback` | GET | Callback result | GatewayHttpClient | wired |
| `activateWorkspace()` | `/api/v1/workspace/activate` | POST | `{ workspaceUrl?, initialPath?, hydrationStatus? }` | GatewayHttpClient | wired |
| `checkWorkspaceReady()` | `/api/v1/workspace/ready` | GET | `{ ready: boolean, status? }` | GatewayHttpClient | wired |
| `triggerConnectorHydration()` | `/api/v1/workspace/hydrate-connectors` | POST | void | GatewayHttpClient | wired |

### 12. Connector Activation Pipeline (components/marketplace/ConnectorActivationPipeline.tsx)

| Component/Client | URL Path | Method | Expected Response | Client Library | Status |
|---|---|---|---|---|---|
| OAuth/API Key stage | `/api/v1/workspace/connectors/api-key` | POST | Key stored | apiFetch | wired |
| Permissions stage | `/api/v1/workspace/connectors/{id}/validate-permissions` | POST | Validation result | apiFetch | wired |
| Connection test | `/api/v1/workspace/connectors/{id}/test` | POST | Test result | apiFetch | wired |
| Resource discovery | `/api/v1/workspace/connectors/{id}/discover/resources` | POST | Resources | apiFetch | wired |
| Schema discovery | `/api/v1/workspace/connectors/{id}/discover/schema` | POST | Schema | apiFetch | wired |
| Capability discovery | `/api/v1/workspace/connectors/{id}/discover/capabilities` | POST | Capabilities | apiFetch | wired |
| MCP discovery | `/api/v1/workspace/connectors/{id}/discover/mcp` | POST | MCP tools | apiFetch | wired |
| Schema normalize | `/api/v1/workspace/connectors/{id}/normalize` | POST | Normalized schema | apiFetch | wired |
| Capability register | `/api/v1/workspace/connectors/{id}/register/capabilities` | POST | Registered caps | apiFetch | wired |
| Spine register | `/api/v1/workspace/connectors/{id}/register/spine` | POST | Spine registration | apiFetch | wired |
| Memory init | `/api/v1/workspace/connectors/{id}/initialize/memory` | POST | Memory init result | apiFetch | wired |
| Twin update | `/api/v1/workspace/connectors/{id}/update/twin` | POST | Twin update result | apiFetch | wired |
| Workbench update | `/api/v1/workspace/connectors/{id}/update/workbench` | POST | Workbench update result | apiFetch | wired |

### 13. Twin Chat (hooks/use-twin-chat.ts)

| Component/Client | URL Path | Method | Expected Response | Client Library | Status |
|---|---|---|---|---|---|
| `useTwinChat.send()` | `{API_BASE}/api/v1/cognitive/twin/chat` | POST | SSE stream: status, context, twin_chunk, twin_complete, done | Raw fetch + stream | wired |

### 14. Cognitive Triggers (components/l2/cognitive/cognitive-triggers.tsx)

| Component/Client | URL Path | Method | Expected Response | Client Library | Status |
|---|---|---|---|---|---|
| Auth check | `{apiBase}/api/v1/auth/me` | GET | User profile | Raw fetch | wired |
| Active signals | `{apiBase}/api/v1/intelligence/signals?status=active&limit=5` | GET | Signal list | Raw fetch | wired |

### 15. Loader Phase 1 (components/l1/workspace/loader-phase1.tsx)

| Component/Client | URL Path | Method | Expected Response | Client Library | Status |
|---|---|---|---|---|---|
| Pipeline process | `{apiBase}/api/v1/pipeline/process` | POST | Pipeline processing result | Raw fetch | wired |

### 16. Memory Hub (components/l4/*)

| Component/Client | URL Path | Method | Expected Response | Client Library | Status |
|---|---|---|---|---|---|
| Memory governance status | `/api/v1/memory/governance/status` | GET | Governance status | Raw fetch | wired |
| Memory propose | `/api/v1/memory/propose` | POST | Propose result | Raw fetch | wired |
| Memory search | `/api/v1/memory/search` | POST | Search results | Raw fetch | wired |
| Memory visibility | `/api/v1/memory/{id}/visibility` | PUT | Updated visibility | Raw fetch | wired |
| Memory flag | `/api/v1/memory/{id}/flag` | POST | Flag result | Raw fetch | wired |

### 17. Handoff / Governance (components/l7/*)

| Component/Client | URL Path | Method | Expected Response | Client Library | Status |
|---|---|---|---|---|---|
| `ApprovalCenter` | `/api/v1/handoff/list?state={filter}&tenant_id={id}` | GET | Handoff list | Raw fetch | wired |
| `ProposalDetail` | `/api/v1/handoff/{id}?tenant_id={id}` | GET | Handoff detail | Raw fetch | wired |
| `ProposalDetail` approve | `/api/v1/handoff/{id}/approve` | POST | Approval result | Raw fetch | wired |
| `ProposalDetail` dispatch | `/api/v1/handoff/{id}/dispatch` | POST | Dispatch result | Raw fetch | wired |
| `ProposalDetail` reject | `/api/v1/handoff/{id}/reject` | POST | Reject result | Raw fetch | wired |
| `AuditTrail` | `/api/v1/handoff/{id}/state?tenant_id={id}` | GET | State history | Raw fetch | wired |

### 18. Admin Pages (components/l1/admin/pages/*)

| Component/Client | URL Path | Method | Expected Response | Client Library | Status |
|---|---|---|---|---|---|
| `observability-page` | `/api/v1/admin/workers/health` | GET | Worker health data | Raw fetch + useQuery | wired |
| `governance-page` | `/api/admin/governance` | GET/POST | Governance data | Raw fetch | wired |
| `iam-page` | `/api/admin/users` | GET | User list | Raw fetch | wired |
| `iam-page` | `/api/admin/roles` | GET | Role list | Raw fetch | wired |
| `billing-page` | `/api/admin/billing` | GET/POST | Billing data | Raw fetch | wired |
| `tenancy-page` | `/api/admin/tenants` | GET | Tenant list | Raw fetch | wired |
| `actions-page` | `/api/admin/actions` | GET | Action list | Raw fetch | wired |
| `users-page` | `/api/admin/users` | GET/POST/PUT | Users CRUD | Raw fetch | wired |
| `knowledge-governance-page` | `/api/admin/knowledge` | GET/POST | Knowledge config | Raw fetch | wired |
| `connectors-page` | `/api/admin/connectors` | GET/POST | Connectors config | Raw fetch | wired |
| `registry-page` | `/api/admin/registry` | GET | Registry data | Raw fetch | wired |

### 19. Next.js API Routes (Server-Side Proxy)

| Route | Method | Backend | Purpose |
|---|---|---|---|
| `/api/marketplace/catalog` | GET | spineStore | Connector catalog |
| `/api/marketplace/activate` | POST | spineStore | Activate app/connector |
| `/api/marketplace/connections` | GET | spineStore | List connections |
| `/api/marketplace/apps` | GET | spineStore | List marketplace apps |
| `/api/marketplace/onboarding-complete` | POST | spineStore | Complete marketplace onboarding |

### 20. Miscellaneous Frontend Calls

| Component/Client | URL Path | Method | Expected Response | Client Library | Status |
|---|---|---|---|---|---|
| `integrations-hub` | `/api/integrations/connections` | GET | Connection list | Raw fetch | wired |
| `integrations-hub` | `/api/integrations/capabilities` | GET | Capability list | Raw fetch | wired |
| `useIntegrations` | `/api/integrations/connections` | GET | Connection list | Raw fetch | wired |
| `useIntegrations` | `/api/integrations/capabilities` | GET | Capability list | Raw fetch | wired |
| `command-palette` | `/api/search?q={query}&type=global` | GET | Search results | Raw fetch | wired |
| `duplicate-resolution-view` | `{API_BASE}/api/v1/identity/candidates` | GET | Candidate list | Raw fetch | wired |
| `duplicate-resolution-view` | `{API_BASE}/api/v1/identity/stats` | GET | Stats | Raw fetch | wired |
| `duplicate-resolution-view` | `{API_BASE}/api/v1/identity/candidates/{id}/{action}` | POST/DELETE | Action result | Raw fetch | wired |
| `spine-marketplace` | `/api/marketplace/activate` | POST | Activation result | Raw fetch | wired |
| `OnboardingFlow` | `/api/marketplace/onboarding-complete` | POST | Complete result | Raw fetch | wired |
| `auth-provider` | `{API_BASE}/api/v1/auth/update` | POST | Profile update | Raw fetch | wired |
| `auth-provider` | `{API_BASE}/api/v1/auth/reset-password` | POST | Reset result | Raw fetch | wired |
| `useGatewayQuery` | `{path}` (via GatewayHttpClient) | GET | Any | GatewayHttpClient + useQuery | wired |
| `useKnowledgeRegistry` | `/api/v1/connector/invoke` | POST | Connector invocation result | apiFetch | wired |

### 21. Deprecated Components (components/_deprecated/*)

| Component/Client | URL Path | Method | Expected Response | Client Library | Status |
|---|---|---|---|---|---|
| `AuditLogsView` | `/api/audit` | GET | Audit log entries | Raw fetch | deprecated |
| `WebhookEventsView` | `/api/webhook-events` | GET/POST | Webhook events | Raw fetch | deprecated |
| `ai-conversations-view` | `/api/ai/conversations` | GET | Conversation list | Raw fetch | deprecated |
| `ai-conversations-view` | `/api/ai/conversations/{id}/messages` | GET | Message list | Raw fetch | deprecated |
| `ai-conversations-view` | `/api/ai/memories` | GET | Memory list | Raw fetch | deprecated |
| `ai-conversations-view` | `/api/ai/conversations/{id}/archive` | POST | Archive result | Raw fetch | deprecated |
| `ai-conversations-view` | `/api/ai/conversations/{id}` | DELETE | Delete result | Raw fetch | deprecated |
| `ai-conversations-view` | `/api/ai/memories/{id}/confirm` | POST | Confirm result | Raw fetch | deprecated |
| `ai-conversations-view` | `/api/ai/memories/{id}` | DELETE | Delete result | Raw fetch | deprecated |
| `BridgeControlPanel` | `http://localhost:8791/decide` | POST | Decision result | Raw fetch | deprecated |
| `CognitiveLayer` | `{WORKFLOW_API}/workflows/{id}/approve` | POST | Approval result | Raw fetch | deprecated |
| `knowledge/api.ts` | `/api/v1/knowledge/topics/{id}` | DELETE | Delete result | apiFetch | deprecated |
| `knowledge/api.ts` | `/api/v1/knowledge/documents/{id}/process` | POST | Process result | apiFetch | deprecated |

### 22. SSE / Realtime Connections

| Component/Client | URL Path | Protocol | Purpose | Client Library | Status |
|---|---|---|---|---|---|
| `SSEClient` | `{baseUrl}/{path}` (e.g. `/stream/signals`) | SSE (EventSource) | Real-time signals | SSEClient | wired |
| `GatewayHttpClient.sse()` | `{baseUrl}/{path}` | SSE (EventSource) | Real-time events | GatewayHttpClient | wired |
| `workspace-api WebSocket` | `wss://{host}/api/v1/workspace/stream` | WebSocket | Real-time workspace events | Raw WebSocket | wired |

### 23. Hydration Health Checks

| Component/Client | URL Path | Method | Expected Response | Client Library | Status |
|---|---|---|---|---|---|
| `RestAdapter` | `/health` | GET | Health OK | apiFetch | wired |
| `KVAdapter` | `/api/v1/workspace/readiness` | GET | Readiness data | apiFetch | wired |
| `SpineAdapter` | `/health` | GET | Health OK | apiFetch | wired |

---

## Summary

**Total unique fetch locations found: ~180+**

### Client Library Distribution
| Library | Count | Notes |
|---|---|---|
| `apiFetch()` (lib/api-client.ts) | ~70+ | Primary, uses NEXT_PUBLIC_IW_API_URL |
| Raw `fetch()` | ~50+ | Various, uses NEXT_PUBLIC_API_BASE_URL or relative paths |
| `GatewayHttpClient` | ~10 | Uses NEXT_PUBLIC_API_BASE_URL |
| `useQuery` (React Query) | ~30+ | Wraps above clients |
| `useSWR` | ~3 | spine-context-provider only |

### Base URL Confusion ⚠️
There are **THREE** different base URL env vars used across the codebase:
1. `NEXT_PUBLIC_IW_API_URL` → used by `api-client.ts` (default: `gateway.integratewise.ai`)
2. `NEXT_PUBLIC_API_BASE_URL` → used by gateway-client, billing, workspace-api, many components (default: `http://localhost:8786`)
3. `NEXT_PUBLIC_AUTH_URL` → used by auth-manager (default: `gateway.dev.integratewise.ai`)

This creates potential inconsistency where some calls go to production gateway while others hit localhost:8786 in development.

### Status Assessment
- **Wired**: All discovered fetches have URL paths and are connected to client libraries
- **Broken**: No hardcoded broken URLs found; potential issues with env var confusion
- **Deprecated**: ~15 calls in `_deprecated/` components (still in codebase)
