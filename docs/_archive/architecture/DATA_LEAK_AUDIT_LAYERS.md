# Data Leak Audit — Layer and Tenant Isolation

> Ensures **no data leaks between layers** (L0/L1/L2/L3), **between tenants**, or across **Flow A / B / C** boundaries.  
> **Related:** [HARDENING_AND_WIRING.md](HARDENING_AND_WIRING.md) (truth boundary, hardening), [BFF_WIRING.md](BFF_WIRING.md), [INTELLIGENCE_LAYER_SERVICES.md](INTELLIGENCE_LAYER_SERVICES.md).

**Audit date:** March 2025

---

## 1. Summary

| Boundary                    | Control                                                                                                                      | Status | Notes                                                                                             |
| --------------------------- | ---------------------------------------------------------------------------------------------------------------------------- | ------ | ------------------------------------------------------------------------------------------------- |
| **Tenant isolation**        | Gateway: tenant from JWT only; reject header/JWT mismatch                                                                    | ✅     | All authenticated API requests get `x-tenant-id` from JWT; downstream must use it                 |
| **Truth boundary (Flow C)** | Flow C does not directly create Spine truth rows; it writes to Knowledge / ai_sessions / session_entity_links (when allowed) | ✅     | cognitive-brain + mcp-connector documented and implemented accordingly                            |
| **Spine write path**        | Only pipeline (normalizer → spine-v2); tenant from queue message                                                             | ✅     | Gateway does not expose Spine write to client; body.tenant_id in spine comes from normalizer only |
| **Admin / cross-tenant**    | Admin API requires admin/super_admin/owner or x-admin-api-key                                                                | ✅     | Admin service enforces role                                                                       |
| **Response scoping**        | All Supabase/D1 queries use `.eq('tenant_id', tenantId)` or equivalent                                                       | ✅     | Verified in workflow, spine-v2, think, govern, act, knowledge, billing, analytics                 |

---

## 2. Gateway — Single Point of Tenant Authority

- **JWT required** for all API routes except: `/health`, `/metrics/signals`, `/api/v1/public/contact`, `/webhooks/*` (webhooks use signature verification).
- **Tenant from JWT only:** `tenantId = user.user_metadata?.tenant_id`; if missing, response 400 "No tenant context".
- **Header vs JWT:** If client sends `x-tenant-id` that differs from JWT, response 403 "Tenant mismatch". If client sends `x-tenant-id` but JWT has no tenant_id, response 403 "Tenant context must come from JWT claims".
- **Enriched request:** Every forwarded request gets `x-tenant-id`, `x-user-id`, `x-user-role` from gateway. Downstream must **never** trust tenant from body/query for authenticated paths; use header only.

**Location:** `services/gateway/src/index.ts` (tenant validation ~627–651; enriched headers ~664–671).

---

## 3. Tenant Isolation Downstream

| Service                  | Tenant source                                                                                                              | Usage                                                                                                                                                                            |
| ------------------------ | -------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **BFF (workflow)**       | `request.headers.get('x-tenant-id')` (from gateway)                                                                        | getDashboard, getApprovalQueue, handleApproval, getAuditLog, getEvidence, getTenantSpineConfig, initializeWorkspace, etc. All Supabase queries use `.eq('tenant_id', tenantId)`. |
| **Spine-v2**             | **Read:** `request.headers.get('x-tenant-id')`. **Write:** `body.tenant_id` (only called by normalizer with queue message) | Entities, signals, dashboard, audit_log — all filtered by tenant. Primary internal route is `/v1/spine/{entity_type}` (legacy `/api/write` compatible).                          |
| **Think / Intelligence** | Header `x-tenant-id` for HTTP; queue consumer uses `signal.workspace_id` (set by normalizer from message tenant_id)        | Signals, situations, accelerators, decisions — tenant-scoped.                                                                                                                    |
| **Govern**               | Header / request context                                                                                                   | Policies, approve, audit — SQL/API all use `tenant_id`.                                                                                                                          |
| **Act**                  | Header + action record                                                                                                     | Execute uses `context.tenant_id`; action fetch by id + tenant_id.                                                                                                                |
| **Knowledge**            | Header `x-tenant-id` or middleware `c.get('tenantId')`                                                                     | Files, sessions, memories, search — all queries include tenant.                                                                                                                  |
| **Analytics (BFF)**      | Header `x-tenant-id`                                                                                                       | All D1 queries use `tenant_id = ?`.                                                                                                                                              |
| **Admin**                | JWT role or x-admin-api-key                                                                                                | Lists tenants / users; only callable by admin role or system key.                                                                                                                |

**Hardening rule:** Any new endpoint that reads or writes tenant-scoped data must take `tenant_id` from the **enriched request header** (or from a queue message produced by a component that got tenant from the header). Never use `req.body.tenant_id` or `req.query.tenant_id` for authorization or scoping on user-facing APIs.

---

## 4. Truth Boundary — Flow C Must Not Write to Spine

- **Flow A (structured):** Connector → Pipeline queue → Loader → Normalizer → **Spine**. Only this path (and Flow B entity linking) may write to Spine SSOT.
- **Flow B (unstructured):** Knowledge ingest + entity linking → Spine (links) + Knowledge (chunks). Allowed.
- **Flow C (AI / MCP):** MCP tools, brainstorm, context-to-truth, capture_session → **Knowledge-first path** (ai_sessions, ai_session_memories, session_entity_links when entity_type in tenant allowed set). No direct Spine truth writes from Flow C handlers.

**Verified:**

- **cognitive-brain.ts:** Comment and path: "Flow C NEVER writes to Spine — only to Knowledge." Session summary + memories go to MCP Connector → Knowledge.
- **mcp-connector:** Writes to D1 (ai_session_memories, spine_events for logging) and to Knowledge; session_entity_links only when entity type is in tenant allowed set. No write to Spine entities/signals/actions.
- **Intelligence queue (signals):** Writes to Supabase `actions` table for HITL; that is **L2 approval queue**, not Flow C. The signal itself is produced by the **normalizer** (Flow A/B pipeline), so the chain is pipeline → signal queue → intelligence; tenant comes from the pipeline message (`workspace_id` = tenant).

**Recommendation:** Keep a single place that documents "Flow C write targets" (e.g. Knowledge, ai_sessions, ai_session_memories, session_entity_links) and ensure no Flow C handler writes to Spine entities/signals/actions.

---

## 5. Spine Write Path — No Client Direct Access

- **Spine-v2 primary route** (`/v1/spine/{entity_type}`; legacy `/api/write` compatibility) is invoked by the **normalizer** (inside the pipeline worker). The gateway does **not** expose a route that allows the client to POST arbitrary body to pipeline’s spine with a chosen `tenant_id`.
- **Normalizer** gets `tenant_id` from the **pipeline message** (`context.tenant_id` or `rawData.tenant_id`). That message is produced by the **loader** when processing sync/webhook. Loader gets tenant from **request header** (`x-tenant-id`) for sync; for webhooks, from verified payload (e.g. portalId) after signature verification.
- **Recommendation:** In loader, ensure sync path always sets message `tenant_id` from `request.headers.get('x-tenant-id')` and never from client body. Webhook path: tenant from payload only after signature verification; document mapping (e.g. portalId → tenant_id) if needed.

---

## 6. Webhook and Public Paths

- **Webhooks** bypass JWT. Tenant may be derived from payload (e.g. HubSpot `portalId`) after **signature verification**. Ensure every webhook handler validates signature before using any payload field for tenant or routing.
- **Public contact** (`/api/v1/public/contact`) has no tenant; forwards to external script. No access to tenant data.
- **Health / metrics** do not return tenant-scoped data; metrics/signals endpoint returns aggregated/cache data (no per-tenant PII in response).

---

## 7. Layer-to-Layer Data Flow

- **L1 → L2:** Frontend sends `x-tenant-id`, `x-view-context` (set by workspace). BFF and Intelligence use these for scoping. No L1 component should send another tenant’s id or receive another tenant’s data.
- **L2 → L3:** Think, Govern, Act, Agents use tenant from request; queue messages carry `tenant_id`/`workspace_id` from the producer that had tenant from the request.
- **L3 → Spine:** Only pipeline (normalizer) writes to Spine; tenant from queue message (originated from header in sync path).

---

## 8. Checklist for New Code

When adding a new API or queue consumer:

1. **Tenant:** Use `x-tenant-id` from the request (set by gateway) or from the queue message. Do not trust `body.tenant_id` or `query.tenant_id` for scoping.
2. **Flow C:** Do not write to Spine entities, signals, or actions. Only to Knowledge, ai_sessions, ai_session_memories, session_entity_links (with allowed entity types).
3. **Spine write:** Only the pipeline (normalizer) may call spine-v2 write endpoints (`/v1/spine/{entity_type}` primary; `/api/write` compatibility); tenant_id in the body must come from the pipeline message, not from client input.
4. **Admin:** Any route that lists or mutates multiple tenants must be protected by admin role or admin API key.
5. **Logging:** Avoid logging full request body or tenant_id in plain text in production; use correlation ids and redact PII.

---

_Re-run or update this audit when adding new services, new routes, or new queue consumers. Keep HARDENING_AND_WIRING.md and this doc in sync._
