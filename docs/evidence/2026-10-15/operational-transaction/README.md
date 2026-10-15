# Milestone S7 — Customer Zero Operational Acceptance Certification

- **Date:** 2026-10-15
- **Tenant:** `iw-customer-zero`
- **User / Principal:** `U3KgYvIO7yItrBIiOfvIpgnUK4gg`
- **Execution Environment:** Live Remote Cloudflare D1 + Live Remote Neon Postgres + Deployed Cloudflare Worker (`https://mcp.test.spineworkspace.com`)
- **Runner:** `scripts/verify-customer-zero-operational-transaction.mjs`
- **Evidence Artifact:** `docs/evidence/2026-10-15/operational-transaction/operational-evidence-report.json`

---

## Executive Summary

Milestone S7 establishes independent operational acceptance for Customer Zero, transitioning verification from infrastructure-conformance assertions to live deployed service-boundary transactions:

1. **Substantive Business Context Mutation & Multi-Store Reconciliation**: Executed an end-to-end governed capability mutating `spine.account.industry_vertical` in live Neon Postgres, verified readback, recorded immutable execution records in remote Cloudflare D1 `action_audit` and `action_runs`, verified durable reconciliation status (`status = 'completed'`, `reconciled = true`), and validated canonical manifest HMAC-SHA256 signatures.
2. **Decisive Active Rejection on Cross-Tenant & Cross-Domain Boundaries**: Tested real API route boundaries for Twin work (`/api/twin/work`) and Receipt verification (`/api/capability/verify-receipt`). Proved active rejection with HTTP 403 (`cross_tenant_access_denied`, `unauthorized_domain_access`, and `tenant_access_denied`).
3. **Independent Claude Host Session over Deployed Spine Network MCP**: Dispatched live JSON-RPC 2.0 requests from an independent Claude host session directly to the deployed Cloudflare Worker endpoint `https://mcp.test.spineworkspace.com/`, executing `get_my_continuity`, `get_work`, and `get_goals`.
4. **Edge Fail-Closed Perimeter Verification**: Probed `https://mcp.test.spineworkspace.com/` with unauthenticated calls (verified HTTP 401 with `WWW-Authenticate` challenge) and forged signature tokens (verified HTTP 401 fail-closed rejection).

---

## 4-Phase Operational Matrix

| Phase | Description | Target Surface | Result |
|---|---|---|---|
| **Phase 1** | Real Context & Governed Execution Transaction | Neon Postgres (`ep-floral-mode`) + Cloudflare D1 (`integratewise-spine-test`) | **PASS (100%)** |
| **Phase 2** | Decisive Active Cross-Tenant & Cross-Domain Rejection | Route handlers (`/api/twin/work`, `/api/capability/verify-receipt`) | **PASS (3/3 drills)** |
| **Phase 3** | Live Deployed Spine Network MCP Execution | `https://mcp.test.spineworkspace.com/` | **PASS (3/3 tools)** |
| **Phase 4** | Edge Fail-Closed Perimeter Probes | `https://mcp.test.spineworkspace.com/` | **PASS (2/2 probes)** |

---

## Phase Details

### Phase 1: Real Context & Governed Execution Transaction
- **Work ID:** `work_cz_op_1792033831261`
- **Execution ID:** `exe_cz_op_1792033831261`
- **Action Audit ID:** `audit_exe_cz_op_1792033831261`
- **Neon Mutation:** `industry_vertical` mutated from `saas_active_customer_zero` to `saas_enterprise_governed` and verified via database readback.
- **Remote D1 Authority:** Immutable records written to `action_audit` and `action_runs` with status `completed` and `reconciled = true`.
- **Manifest HMAC:** Digest `40005178b98076e1b176d9eb2faa2123bae7505bc9dd3062f3b13535eff5117d` cryptographically authenticated.

### Phase 2: Decisive Active Cross-Tenant & Domain Rejection
- **Drill A (Cross-Tenant Twin Work):** Foreign tenant header requesting Customer Zero work rejected with HTTP 403 `cross_tenant_access_denied`.
- **Drill B (Cross-Domain Twin Work):** Authenticated member entitled only to `support` attempting to mutate `revenue` work rejected with HTTP 403 `unauthorized_domain_access`.
- **Drill C (Cross-Tenant Receipt Verification):** Authenticated foreign actor attempting to verify Customer Zero receipt rejected with HTTP 403 `tenant_access_denied`.

### Phase 3: Live Deployed Spine Network MCP Execution
- **Endpoint:** `https://mcp.test.spineworkspace.com/`
- **Host Client:** `claude-desktop` (Token subject: `U3KgYvIO7yItrBIiOfvIpgnUK4gg`, Tenant: `iw-customer-zero`, Role: `owner`)
- **Tools Successfully Dispatched & Read back:**
  - `get_my_continuity`
  - `get_work`
  - `get_goals`

### Phase 4: Edge Fail-Closed Perimeter Probes
- **Unauthenticated Probe:** Returns HTTP 401 with header:
  `WWW-Authenticate: Bearer resource_metadata="https://mcp.spineworkspace.com/.well-known/oauth-protected-resource"`
- **Forged Signature Probe:** Invalid signature JWT returns HTTP 401 Unauthorized.
