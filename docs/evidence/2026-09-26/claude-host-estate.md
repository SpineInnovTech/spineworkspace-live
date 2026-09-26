# Claude host — connected-estate discovery and Spine attachment (live)

Status: In progress — Claude is Spine-AUTHENTICATED (Descope host key); NOT yet Spine-connected (Work / intent / ingest paths dead)
Trace: SPINE-HOST → SPINE-CTX
Host: `claude` (Claude app / Cowork session on Claude Agent SDK, linked to the founder's Mac). Not `claude-code`.
Date: 2026-09-26 (probes 16:00–16:15 UTC)
Model: per-host. Each host connects to the governed estate on its own; no host-to-host handoff is part of this run.
Contract: `packages/capability/src/host-capability-contract.ts` (origin/main 7769ed285)
Baseline: local `main` a25cea665, behind origin/main by 3; `git fetch` failed on the device (SSH host key verification). Existing WIP untouched: `services/mcp-connector/src/continuity-bridge.ts`.
Writes performed: this file; one Descope access key `iw-host-claude` (id K3JsAYLOuosHSLurTmhDxIV5NpA6, founder-approved 2026-09-26 16:17Z, expires 2026-10-03, secret held only in the session sandbox); one continuity event `event:cognition:muilim7k-uep0ry`. No provider writes, no deploys.

## 1. Verdict

| Layer | State | Evidence |
|---|---|---|
| Native estate (host plane) | CONNECTED, mostly EXECUTABLE | §2 live probes |
| IW Spine MCP attachment | **NONE**: no IW tool is in Claude's tool list | ToolSearch `integratewise spine continuity` returned nothing; SearchMcpRegistry has no IW connector |
| Descope identity for Claude as host | **NONE** | no access key or agentic identity for any host; Descope `SearchAgenticIdentities`/`LoadAllMcpServers` are empty |
| Ingestible (host evidence → Loader) | **0 of all routes** | no attached Spine route to carry observations |

Claude is tool-connected, not Spine-connected (the founder's definition, 2026-09-26).

## 2. Claude native estate (live)

Classification: CONNECTED = authenticated; EXECUTABLE = this session exposes tools that can act and a probe succeeded; INGESTIBLE = results can reach Loader→Normalizer→Spine; PERSISTENT = grant survives this session. Every credential is **host custody** (claude.ai org OAuth or the device); none is IntegrateWise custody.

| Capability / account | Conn | Exec | Ingest | Persist | Evidence |
|---|---|---|---|---|---|
| Box (founder@spineworkspace.com) | Y | Y (read + copy) | N | Y (org OAuth) | `who_am_i` 200 |
| Neon (org fragrant-water, 7 projects) | Y | Y (ADMIN, destructive tools exposed) | N | Y | `list_projects` |
| Cloudflare Dev Platform | Y | Y (D1 CRUD/query, KV, R2, workers read) | N | Y | 28 D1 DBs; 100+ workers listed |
| Microsoft 365 | Y | Read only | N | Y | 23 granted scopes, all `.Read`; send tools exposed but no Send scope, so sends would fail |
| ClickUp (1 space "Team Space", empty) | Y | Y (full CRUD) | N | Y | hierarchy probe |
| Linear | Y | **Partial**: labels, notifications, templates, share; no issue/team read or write | N | Y | `get_notifications` 200; issue tools not exposed |
| Notion | Y | **Partial**: server reports fetch/create_pages/search available, but this session exposes only skills/sessions/ai-search (plan-gated) | N | Y | `get-tool-access` vs ToolSearch |
| Vercel | Y | Degraded | N | Y | `get_auth_user` → 404 "User not found" |
| v0 (team scope) | Y | Y | N | Y | `usage_getSummary` 200 |
| Descope for Claude (project P3HJyx…, mgmt API) | Y | Read; writes need elevation | N | Y | `whoami`, tenants, users, inbound apps |
| Apollo, Canva, Figma (partial), HubSpot (partial: manage_* only), Resend, Webflow, coda/Superhuman (suggest-only), Atlassian ×2 (format guide only) | Y | Varies / partial | N | Y | tool exposure only; not probed |
| Google Calendar, Drive, Coupler, Hugging Face, Mermaid, GoDaddy, Netlify(cloud) | Y | **N**, disabled in this chat | N | Y | ListConnectors `enabledInChat:false` |
| Gmail | **N** (needs reconnect) | N | N | — | ListConnectors |
| Device shell (scoped to integratewise-live) | Y | Y | N | Device-bound | device_bash |
| Device MCPs: Perplexity, fetch, omniroute, context7, memory-graph, filesystem, netlify, playwright, time, sequential-thinking | Y | Y | N | Device-bound | get_device_info `announced` |
| Device MCPs failing: **iw-mcp**, filesystem-workspace, infisical, clerk, zai, aws-mcp | N | N | N | — | `iw-mcp`: "Token exchange failed: 403 private_alpha_only" |
| Built-in browser, computer use, Chrome extension | Y | Y (session-bound) | N | Session | tool presence |
| Plugins (18 enabled) and claude.ai memory | Y | Y | N | Y | ListPlugins |

This confirms CONNECTED ≠ EXECUTABLE three ways: Notion (server says available, host doesn't expose), M365 (tool present, scope missing) and Vercel (token without a resolvable user).

## 3. IW Spine routes probed from Claude (live)

| Route | Result | Why it cannot attach Claude |
|---|---|---|
| `iw-mcp` local stdio bridge (`scripts/integratewise-mcp-bridge.mjs`) → prod `mcp.integratewise.ai` | FAIL 403 `private_alpha_only` | client_credentials `kiro-iw` with no secret; token `sub` = client id, not a Descope principal |
| prod `mcp.integratewise.ai` (iw-continuity-bridge, 23 tools, /health 200) | OAuth disabled | `/oauth/authorize` 403 `private_alpha_only`; advertised AS `auth.integratewise.ai` → **522**; `gateway.integratewise.ai` 522 |
| test `mcp.test.integratewise.ai` (iw-spine-network, 19 tools) + `auth.test` | Must not be used (§4 S1) | consent page renders "User: unknown / Workspace: unresolved" for any client_id; no Descope login step |
| `mcp.spineworkspace.com/mcp` → worker `spine-mcp-gateway-staging` (27 tools; SPINE = integratewise-spine-test) | 401, Cloudflare Access is the OAuth AS (DCR + PKCE) | `apps/mcp-servers` has no `Cf-Access-Jwt-Assertion` handling, so an Access-authenticated request would likely fail at the worker (predicted, not live-verified) |
| same worker via `spine-mcp-gateway-staging.connect-a1b.workers.dev` | health 200; `/mcp` needs Bearer | accepts a Descope JWT (JWKS) or a **Descope access key** exchanged via `/v1/auth/accesskey/exchange`; access-key template has `autoDCT` → `dct` = tenant → resolves `iw-customer-zero` with no code change |
| Product shell `auth./app./platform.spineworkspace.com` | 402 `DEPLOYMENT_DISABLED` (Vercel) | One Access entry is down |
| `customer-zero./founder.spineworkspace.com` | 525 | origin TLS |

## 4. Findings

- **S1 — Critical (code, not exploited):** `services/mcp-connector` DCR (`/oauth/register`) binds every dynamically registered client to `iw-customer-zero` with registrant-chosen scopes. The consent confirm takes `tenant_id` from a hidden form field and never verifies a Descope session (`verifyDescopeSession` exists but is unused on this path). Wherever `MCP_EXTERNAL_OAUTH_ENABLED=true`, an anonymous party can mint a Customer Zero token with `tenant:write memory:write continuity:approve`. Test advertises `integratewise_availability: enabled`, and repo prod vars set it `true`, so deploying main to prod would open prod.
- **S2 — High:** Customer Zero human principal is not resolvable. The Descope tenant `iw-customer-zero` has one member, `founder@spineworkspace.com`, whose status is **invited** (never activated). The only active user, the Google OAuth gmail account, has **no tenant**. Gateway `mapDescopePrincipal` would silently map it to `tenant-<localpart>`.
- **S3 — Medium:** `spine-mcp-gateway-staging` is reachable on `workers.dev`, which bypasses the Cloudflare Access front door on `mcp.spineworkspace.com`. The worker still enforces its own Bearer auth.
- **S4 — Medium:** worker tenant fallback chain ends at `aud` (`request-context.ts`). A Descope user JWT from the default template carries `aud=[projectId]` and no `dct`, so the tenant resolves to the project id unless a `TENANT_OVERRIDES` entry exists (staging has one, for the founder only).
- **S5 — Low:** `HOST_CONFORMANCE_MATRIX` statically declares `health: healthy` for every host, which contradicts "truthfully expose health". It also has no entry for `claude` (app), only `claude-code`.
- Descope inbound app `iw-org-mcp` approves callbacks for Devin and localhost only; Claude's callback is absent.

## 5. HostCapabilityProfile (current, truthful)

```json
{
  "identity": { "hostId": "claude", "hostType": "ai-agent", "displayName": "Claude (app/Cowork)" },
  "identityBinding": { "authenticated": false },
  "discovery": { "mcpServers": true, "plugins": true, "tools": true, "connections": true, "resources": true },
  "spine": { "tools": [], "contextRead": false, "workRead": false, "evidenceRead": false, "governedIngest": false },
  "continuity": { "workResume": false, "contextResume": false, "changeRead": false, "continuityRead": false },
  "contextAssembly": { "receiveContext": false, "requestWorkContext": false, "requestDomainContext": false },
  "mcpInteraction": { "mcpInvocation": true, "handoffReceive": false, "handoffSend": false, "consultation": false, "availableMcpRoutes": [] },
  "capabilities": { "advertisedCapabilities": [], "governedExecution": false, "readOnlyExecution": true, "writeExecution": true },
  "execution": { "nativeExecution": true, "delegatedExecution": false, "receiptReturn": true, "evidenceReturn": true },
  "observation": { "sourceReadback": true, "observationIngress": false, "reconciliationParticipation": false },
  "memory": { "candidateSubmission": false, "memoryRead": false },
  "health": { "state": "degraded", "lastChecked": "2026-09-26T16:15:00Z", "details": "native estate live; no Spine route; iw-mcp local server failing 403" }
}
```

## 6. Unproven

Tenant/Work/Spine reads, CapabilityIntent, governance, execution, ingestion and reconciliation are all not tested, because they are blocked on §3. Nothing in this file proves a Spine write.

## 7. Live attachment via Descope host key (2026-09-26 16:17–16:25 UTC)

Route: Descope access key → `Bearer` → `spine-mcp-gateway-staging` `/mcp` (workers.dev) → `/v1/auth/accesskey/exchange`.
Exchanged JWT claims: iss `https://api.descope.com/v1/apps/P3HJyx…`, sub `K3JsAYLOuosHSLurTmhDxIV5NpA6`, `dct` `iw-customer-zero`, custom `host_id=claude`. **Deviation:** roles came back `["Tenant Admin"]` even though `roleNames: []` was requested. They were inherited from the bound founder user, which contradicts the approved "no roles" spec. The gateway approve gate still denies (exact `admin` check; permissions excluded by template). Fix: recreate the key unbound, or bind it to a no-role user.

| Check | Result | Evidence |
|---|---|---|
| Unauthenticated `/mcp` | 401 PASS | curl |
| initialize / tools/list | 200, **47 tools** | serverInfo spine-mcp-gateway 2.0.0 |
| Tenant resolution | PASS `iw-customer-zero` | `spine_context.tenantId` |
| Context bundle | DEGRADED | `contextId degraded:…`; `fabric_health.contextFetch=unbound` |
| Workbench overview | all zero (0 entities, 0 open Work, 0 approvals, 0 signals) | `spine_context.workbench.overview` (provenance: Neon) |
| Canonical Work | **none exists**; `iw_spine_entity_list(work)` → 0; D1 `active_work_context` has one `cert-seed` pointer `wrk-renewal-review-001` | tool + D1 query |
| get_work_context, get_kpis, get_signals, get_health_summary, get_pending_approvals, **propose_action** | 404 | router maps them to `/api/v1/spine/{accounts,work,approvals,tools}/…`; `services/spine` has none of these routes. 15 spine-layer tools are dead |
| govern_list_approvals | 404 `/v1/approvals` | Govern |
| spine_connector_list | 404 | Connector |
| list_agents / a2a | 404 `/api/v1/hermes/dispatch` | Hermes |
| Authority gate (`govern_decide` reject, non-existent id) | **PASS — denied** "approval authority required" | Claude cannot decide |
| Session memory write → readback | **PASS** `event:cognition:muilim7k-uep0ry` | `iw_memory_write` → `iw_memory_read` (continuity service, session domain) |
| Governed ingest (host observation → Loader) | **NOT AVAILABLE** | no ingest tool on this surface; `store_in_spine`/`prepare_action` live on `mcp-connector`, which never calls `verifyDescopeSession` (Descope identity unsupported there) |

Spine data reality for `iw-customer-zero` (D1 `integratewise-spine-test`, read-only): 868 `spine_entities`, all `ecosystem.*` from `ecosystem-resolver` run 2026-09-20 (routes 410, auth_bindings 391, providers 57, external_accounts 9). There are no business entities. The registry's `claude-desktop` host has 53 routes scanned from local config and holds **none** of the claude.ai org connectors observed live (Box, ClickUp, M365, Linear, Notion, Apollo, HubSpot, Canva, Resend, v0, Webflow, Atlassian, coda, Superhuman). The failing local servers are recorded as `observed`, with no health.

Additional findings: **S6** `iw_memory_write` accepts caller-supplied `user_id` (attribution spoofable within tenant). **S7** Two IW MCP surfaces split the host contract: `spine-mcp-gateway` has Descope identity but dead intent/Work tools and no ingest; `mcp-connector` has governed tools but its own OAuth (S1) and no Descope.
