# ADR-2026-11-17-02: Every organization has its own MCP Pool on shared MCP infrastructure

**Status:** Accepted (founder direction, 2026-11-17)
**Builds on:** [MCP registry and provisioning audit](../../evidence/2026-11-14/mcp-registry-provisioning-audit.md)
(ownership decision, pool admission law), ADR-2026-11-16-01, ADR-2026-11-16-05
**Contract:** [`packages/contracts/src/mcp-effective-tools.ts`](../../../packages/contracts/src/mcp-effective-tools.ts)

## Decision

1. **Shared infrastructure, isolated pools.** The MCP Registry, the Spine Network MCP entry
   point (`mcp.spineworkspace.com`), the Gateway, the MCP Pool runtime and Governance are shared.
   Each tenant organization has its own MCP Pool: its servers, enabled tools, resources and
   prompts, host connections, credentials (as references), policies, execution limits,
   governance records and observability. Isolation is logical and enforced in the data and
   authorization layers, not by filtering in the interface. A separate runtime per tenant is a
   later enterprise option, not the default.

2. **One authority per record.** The Gateway owns tenant pool records and admission. It holds
   One Auth sessions, One Access membership and the MCP tables. The MCP Pool routes admitted
   invocations; it gets no second database writer. The Spine Network MCP remains the unified
   entry point for AI hosts.

3. **Effective tools.** A caller sees and runs only:

   `Tenant Pool ∩ Workspace Scope ∩ User Role ∩ Granted Permissions ∩ Host Authorization ∩ Policy`

   | Term                | Source                                                                                                                                                                  |
   | ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
   | Tenant Pool         | The `tenant_mcp_pools` record (an active pool), the organization's `tenant_mcp_servers` instances, and platform-owned instances (tenant `null`), which reach every pool |
   | Workspace Scope     | `workspace_mcp_inventory` grant: active, with approval evidence and verified discovery (`projectAuthorizedMcpPoolEntry`)                                                |
   | User Role           | The verified `tenant_users` role. Viewers get read tools only.                                                                                                          |
   | Granted Permissions | One Access `mcp:tools:read` for reads and `mcp:tools:invoke` for writes                                                                                                 |
   | Host Authorization  | A first-party host (Workbench, Twin, Platform Console), or this tenant's active `oauth_clients` row with the `mcp:tools` scope (Claude, ChatGPT, Cursor, API clients)   |
   | Policy              | `tenant_mcp_tool_policies`: risk, approval, roles, hosts, blocked. A tool with no policy is a write that needs approval.                                                |

   Tenant, workspace, principal and host come from the verified token and membership records.
   A tenant header may route a request but never authorizes one.

4. **Governed writes.** `decideMcpToolCall` returns `execute` only for tools that need no
   approval. A write that needs approval returns `approval_required`; the call becomes a
   governed proposal (`action_proposals`). An offered approval reference returns
   `verify_approval` and runs only after Governance and Hermes confirm it server-side for that
   exact call. Every call writes an `mcp_execution_runs` row; a governed write also writes an
   `action_runs` row. A host cannot bypass governance by calling a server directly, because
   tenant servers are reached only through the Gateway adapter.

5. **Platform Console → MCP Pool.** Overview, MCP Marketplace, My MCP Servers, Tools &
   Capabilities, Host Connections, Policies & Permissions, Governance & Approvals, and
   Observability. Each view reads the records above through Gateway routes. Platform operators
   maintain the global registry; tenant administrators (owner, admin) manage only their
   organization's configuration.

## Data model: reuse six owners, add four tables

| Proposed                   | Decision                                                                                                                                                                                              |
| -------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `global_mcp_registry`      | **Reuse.** `config/capabilities/mcp-global.json` (92 servers, validated by `scripts/validate/validate-mcp-registry.mjs`), `packages/connectors/src/registry.ts` and `mcp-registry-entry.v1`. No database copy. |
| `tenant_mcp_servers`       | **Reuse** the Gateway table (`mcp-server-instance.v1`).                                                                                                                                               |
| `tenant_mcp_bindings`      | **Reuse** `workspace_mcp_inventory` (`mcp-workspace-grant.v1`).                                                                                                                                       |
| `tenant_mcp_tools`         | **Reuse** discovery evidence (`tools_json`, schema hashes) and the grant's `allowedTools`. Tenant enablement is a policy.                                                                             |
| `tenant_mcp_credentials`   | **Reuse** instance credential and configuration references, written by the Activation Hub (audit item 2). Secret values stay in the vault (Infisical or Composio); D1 holds references only.          |
| `tenant_mcp_host_bindings` | **Reuse** `oauth_clients` (tenant-scoped; `is_active`, `allowed_scopes`) plus first-party hosts.                                                                                                      |
| `tenant_mcp_pools`         | **Add.** Pool state and limits (calls per minute, concurrency, timeout).                                                                                                                              |
| `tenant_mcp_policies`      | **Add** as `tenant_mcp_tool_policies`.                                                                                                                                                                |
| `mcp_execution_runs`       | **Add.** One row per tool call: decision, status, digests and latency.                                                                                                                                |
| `mcp_audit_events`         | **Add.** Configuration changes: pool, server, policy and host.                                                                                                                                        |

The static per-tenant configs in `packages/contracts/src/tenant-mcp-pool.ts` (a development
tenant and Customer Zero) are superseded for authorization. Their current consumers move to these
records before those configs are removed.

## Production facts (read-only, 2026-11-17)

These come from the Gateway D1 database (`spineworkspace-spine-cache`):

| Fact                                              | Value                                                                                                                                  |
| ------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| Tenants, workspaces, memberships, `oauth_clients` | 9 each                                                                                                                                 |
| `tenant_connections`                              | 1                                                                                                                                      |
| `managed_connection_intents`                      | 1                                                                                                                                      |
| `action_proposals`, `action_runs`                 | 0                                                                                                                                      |
| MCP tables present                                | None. `tenant_mcp_servers` and `workspace_mcp_inventory` exist in Gateway source but await the approved Gateway release and migration. |
| `session_registry`                                | Has no `tenant_id`, but it records AI working sessions, not customer Work continuity                                                   |

Corrections to the relayed platform inventory:

- **The 16 tools in use are registered.** 15 are ratified Spine Network tools
  (`SPINE_NETWORK_RATIFIED_TOOLS`) with OAuth scopes in the MCP Connector. `iw_kb_search` is
  served by the continuity bridge but is not ratified.
- **An MCP registry exists, as configuration.** It is the 92-server registry plus the connector
  registry; the database lacks only the tenant instance tables.

## Delivery order (P0.5)

1. **a.** Release the pending Gateway MCP migration, then the four tables below, through the
   approved release process.
2. **b.** Gateway routes:
   - `GET` the caller's effective pool;
   - `POST` an invocation;
   - Console configuration writes, each with compare-and-swap versions and audit events.
3. **c.** Dynamic endpoint adapter (audit item 4). It reuses the discovery transport controls: an
   allowlisted origin, no redirects, timeouts, a bounded JSON body, protocol checks and no
   credentials in URLs. It also re-checks admission on every call and records the run.
4. **d.** Governance: `approval_required` creates a proposal; `verify_approval` asks Hermes; the
   result is read back.
5. **e.** Proof with two tenants, two connectors and real providers: a read executes, a write is
   held for approval and then executed, cross-tenant calls are denied, and revocation removes
   access. All evidence is retained.
6. **f.** Platform Console MCP Pool views, after the shared readiness gates pass.

## Appendix: draft migration (not applied)

```sql
CREATE TABLE IF NOT EXISTS tenant_mcp_pools (
  tenant_id TEXT PRIMARY KEY,
  state TEXT NOT NULL DEFAULT 'active' CHECK (state IN ('active','suspended')),
  max_calls_per_minute INTEGER NOT NULL DEFAULT 120,
  max_concurrent_calls INTEGER NOT NULL DEFAULT 8,
  tool_timeout_ms INTEGER NOT NULL DEFAULT 30000,
  version INTEGER NOT NULL DEFAULT 1,
  updated_by TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS tenant_mcp_tool_policies (
  tenant_id TEXT NOT NULL,
  instance_id TEXT NOT NULL,
  tool TEXT NOT NULL,
  risk TEXT NOT NULL CHECK (risk IN ('read','write','destructive')),
  approval TEXT NOT NULL CHECK (approval IN ('none','required')),
  roles_json TEXT NOT NULL,
  hosts_json TEXT,
  state TEXT NOT NULL DEFAULT 'active' CHECK (state IN ('active','blocked')),
  version INTEGER NOT NULL DEFAULT 1,
  updated_by TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  PRIMARY KEY (tenant_id, instance_id, tool),
  CHECK (risk <> 'destructive' OR approval = 'required')
);

CREATE TABLE IF NOT EXISTS mcp_execution_runs (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL,
  workspace_id TEXT NOT NULL,
  principal_id TEXT NOT NULL,
  host_id TEXT NOT NULL,
  instance_id TEXT NOT NULL,
  tool TEXT NOT NULL,
  risk TEXT NOT NULL CHECK (risk IN ('read','write','destructive')),
  decision TEXT NOT NULL CHECK (decision IN ('execute','approval_required','verify_approval','deny')),
  approval_reference TEXT,
  status TEXT NOT NULL CHECK (status IN ('denied','pending_approval','running','succeeded','failed','timed_out')),
  arguments_sha256 TEXT NOT NULL,
  result_sha256 TEXT,
  error_code TEXT,
  latency_ms INTEGER,
  cost_microusd INTEGER,
  correlation_id TEXT,
  created_at TEXT NOT NULL,
  finished_at TEXT
);
CREATE INDEX IF NOT EXISTS mcp_execution_runs_tenant_time ON mcp_execution_runs (tenant_id, created_at);

CREATE TABLE IF NOT EXISTS mcp_audit_events (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL,
  actor_id TEXT NOT NULL,
  event TEXT NOT NULL,
  subject_type TEXT NOT NULL CHECK (subject_type IN ('pool','server','grant','policy','host')),
  subject_id TEXT NOT NULL,
  before_sha256 TEXT,
  after_sha256 TEXT,
  correlation_id TEXT,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS mcp_audit_events_tenant_time ON mcp_audit_events (tenant_id, created_at);
```
