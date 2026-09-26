# Host Spine P0: S1 containment, catalog truth, governed intent

Status: Implemented on branch `claude/host-spine-p0`. **Not deployed.**
Trace: SPINE-HOST → SPINE-SEC → SPINE-GOV → SPINE-CAP
Author: Claude (Cowork host), 2026-09-26
Base: `origin/main` 7769ed285 (local ref; `git fetch` from the device failed on SSH host-key verification)
Profile: Development Environment. Local only. No deploy, no push, no production data mutation.
Companion: `claude-host-estate.md` (Claude host discovery and live Spine attachment)

## Why

The canonical definition (2026-09-26) is: *one host, its complete discovered estate, and IW Spine MCP / Spine Tools in the same environment, giving governed Business Context and continuity where humans and AI share Work and memory.* Claude's live run reached identity (Descope host key → `iw-customer-zero`) and stopped there:

- **S1 (critical, latent):** `mcp-connector`'s own host login let any caller register a client and consent with a form-supplied tenant. Every DCR client was hard-bound to `iw-customer-zero` with self-chosen scopes, including `tenant:write` and `memory:write`.
- **Catalog drift:** `spine-mcp-gateway` advertised 47 tools. The whole legacy router (Spine account/Work/KPI tools, connector invoke, A2A, governance decide) targeted routes that no service implements.
- **No intent path:** `propose_action` returned 404. Govern's real contract (`/v1/capability/prepare`) was unreachable from the host surface.

## What changed

| Area | Change |
|---|---|
| `services/mcp-connector/src/index.ts` | `/oauth/register`, `/oauth/authorize`, `/oauth/authorize/confirm` → `410 host_login_retired`, independent of `MCP_EXTERNAL_OAUTH_ENABLED`. DCR insert and consent rendering removed. |
| `services/mcp-connector/src/lib/oauth-auth-server.ts` | `renderAuthorizeConsentHtml` / `handleAuthorizeConfirm` deleted. AS metadata drops `authorization_endpoint`, `registration_endpoint` and `authorization_code`. |
| `services/mcp-connector/wrangler.toml` | `MCP_EXTERNAL_OAUTH_ENABLED = "false"` in dev/test/prod (dev value contradicted its own comment). |
| `apps/mcp-servers/src/gateway/router.ts` | Single path: dispatch table only. Unknown or retired names → `Unknown capability`. |
| `apps/mcp-servers/src/gateway/discovery.ts` | `tools/list` = dispatch catalog; no speculative tools. |
| `apps/mcp-servers/src/tools/dispatch.ts` | Removed `spine_connector_list` (GET on a POST-only register route), `govern_list_approvals` (no GET route), `govern_decide` (no route), `a2a_delegate` (mis-shaped against Hermes' governed `/execute`). Added `get_available_actions`, `prepare_action`, `get_action_plan` → Govern `/v1/capability/*` as actor type `agent`. Non-JSON 2xx → `non_contract_response`. |
| `apps/mcp-servers/wrangler.toml` | Documents the required `GOVERN_SERVICE_SECRET` secret. |

Retired tools (24): `get_account_context, get_work_context, get_entity_360, get_activity, get_decisions, get_kpis, get_signals, get_pending_approvals, get_relationships, get_risks, search_context, propose_action, get_health_summary, get_renewal_status, get_expansion_opportunities, delegate_to_agent, get_agent_status, list_agents, approve_proposal, reject_proposal, spine_connector_list, govern_list_approvals, govern_decide, a2a_delegate`. Connector-layer dynamic tools (`/api/v1/connector/invoke`, absent in `services/connector`) are also gone.

Route evidence: `services/spine` routes on base are `accounts/:id/attention, activities, connector_registry, discovery, entities, knowledge, memories, operational/:view, operational/entity360/:id, workbench, POST signals`. `services/govern` has no `GET /v1/approvals` and no `/v1/approvals/:id/decide`. `services/hermes` has no `/api/v1/hermes/dispatch`. Live 404s for 9 of these were recorded in `claude-host-estate.md` §7.

## Validation (run 2026-09-26 in an isolated clone)

| Check | Result |
|---|---|
| `vitest run apps/mcp-servers` | 9/9 pass (new `dispatch.governance.test.ts`) |
| `services/mcp-connector` vitest | 74 pass / 4 fail, **identical to baseline** (discovery-tools ×3, oauth-scopes ×1, pre-existing) |
| `services/mcp-connector/src/oauth.test.ts` | 13/13, incl. new negatives: anonymous DCR refused (DB untouched), no consent page, no CZ code minted from a form tenant, no auth/registration endpoints advertised |
| `tsc --noEmit` apps/mcp-servers | 0 errors (baseline 0) |
| `tsc --noEmit` services/mcp-connector | error set identical to baseline (10 pre-existing: zod resolution in `packages/types`, discovery-tools) |
| `node scripts/check-architecture-boundaries.mjs` | identical to baseline (R9, R12, R13, R19 pre-existing) |
| `git diff --check` | clean |

## Live state this does NOT change until deployed

- **S1 exposure today:** prod `mcp.integratewise.ai` returns `private_alpha_only` on authorize and token, so it is closed live. On test, the bound D1 (`integratewise-spine-test`) has no `oauth_clients` table; a registration would error, but that was not attempted. The prod repo config set the flag to `true`, so deploying `main` would have reopened it. This branch removes that path.
- **Legacy DCR clients:** `integratewise-spine-cache` holds **26 active `dyn_` clients bound to `iw-customer-zero`** (registered 2026-06-11 → 07-01: Replit ×8 with `tenant:write memory:write`, Cursor ×6, kiro ×6, OpenCode ×2, Grok, CF MCP Portal, Vercel connect ×2). All 83 refresh tokens are expired (59 revoked). Deactivating the clients is a production data change: **founder decision**.

## Deploy runbook (founder-approved only)

1. `wrangler secret put GOVERN_SERVICE_SECRET --env staging` in `apps/mcp-servers`, with the value equal to govern-test `SERVICE_SECRET`.
2. `wrangler deploy --env staging` (apps/mcp-servers) → verify `tools/list` has no retired name and `prepare_action` returns a Govern decision.
3. `wrangler deploy --env test` then `--env prod` (services/mcp-connector) → verify `/oauth/register` = 410 on `auth.test` and `auth.integratewise.ai`.
4. Follow-up (not in this branch): `services/gateway` `auth.*` metadata still advertises the retired endpoints.

## Still open (blocks a certified Host Connected Environment)

1. **Host observation ingestion:** no `submit_host_observation`. Loader `processIncoming` posts to `NORMALIZER_URL`/`STORE_URL`, which are unset in every Loader env (default `http://localhost:8786/8787`). The Loader→Normalizer hop has no live wiring. Fix the hop first, then add the contract.
2. **Customer Zero operating truth:** Spine for `iw-customer-zero` holds only 868 `ecosystem.*` records. There are no goals, KPIs, business entities or real Work, no workspace row, and only a cert-seed active-work pointer.
3. **Second-tranche catalog drift (kept, now fails honestly):** `iw_kb_search` 400, `iw_semantic_search` 400, `iw_org_memory_search` 500 (D1 undefined bind), `iw_signal_list` 404. `ai_list_models` / `agents_list` returned a fake `OK: <url>` 200 and now report `non_contract_response`.
4. **Host key:** `iw-host-claude` (K3JsAYLOuosHSLurTmhDxIV5NpA6) inherited `Tenant Admin` from its user binding. Replace it with an unbound, role-less key and verify via `spine_context.principal`, then deactivate the old one.
5. **S6:** `iw_memory_write` accepts a caller-supplied `user_id`.
