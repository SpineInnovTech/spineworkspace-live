# ADR-2026-11-12-02: Connection ownership modes and the unified connection registry

**Status:** Accepted; phase 1 (read model) in source, not yet published.
**Date:** 2026-11-12
**Decider:** Founder (host-managed versus platform-managed framework, 2026-11-12); refinements recorded below.
**Builds on:** [ADR-2026-11-12-01](ADR-2026-11-12-01-vercel-connect-organization-installations.md) (Vercel Connect as the platform-managed broker).

## Context

Connections live in five places, each with its own vocabulary:

- legacy `tenant_connections` (tenant-shared Nango, personal HubSpot company grants, `host:` rows);
- per-user `managed_connection_intents`;
- `organization_installations`;
- customer MCP servers (`tenant_mcp_servers`, `workspace_mcp_inventory`);
- host OAuth consents (`host_consent_records`, owned by Tenants).

The capability contract already orders execution as: an authorized host route, then the managed
route, then a native adapter only under policy. The founder's framework names the two ownership
models behind that order.

## Decision

1. **Ownership mode is the primary axis.**
   - `platform_managed`: Spine runs the authorization; a broker holds the credential.
   - `host_managed`: the customer's host or MCP server owns the provider connection; Spine holds
     only a delegation reference.

   Both converge on one capability, governance, context and audit architecture. There are no
   separate memory stores, Twins or authorization models per mode.
2. **Two further fields, independent of ownership:**
   - `subject` is `user` or `organization`. For example, Notion is platform-managed per user;
     GitHub is platform-managed per organization.
   - `broker` is `vercel_connect`, `nango`, `host` or `legacy`. Brokers are implementation options
     behind one contract: Vercel Connect is the default, and others are adapters for providers it
     does not cover.
3. **Credential and delegation references are separate.**
   - Platform-managed connections carry a `credentialReference`: a connector or configuration
     identifier, never a token.
   - Host-managed connections carry a `delegationReference`.
   - A host's provider token is never stored as if Spine owned it.
4. **No role on the connection.** Every use is authorized against the caller's current membership,
   tenant, workspace, capability and operation. The binding actor is kept for audit only. A stored
   role would let a demoted user's connection keep its former power.
5. **Status is honest about how it is known.** `verification` is one of:
   - `readback`: durable evidence;
   - `runtime`: checked live at use (per-user brokered grants, which Spine does not persist);
   - `none`.

   A source that cannot be read is reported as unavailable, never shown as empty.

## Phases

1. **Read model (this change).** `GET /api/v1/connections` presents every Gateway-owned class under
   one identity. A user sees their own user-subject connections plus the workspace's
   organization-subject connections. URLs and credential material are never returned.
2. **Authorization through the registry.** Capability dispatch resolves the connection by identity
   and applies the same policy whatever the mode. Host consents join through the Tenants owner.
3. **Write convergence.** New connection classes write through the registry contract. Legacy tables
   are migrated or retired once nothing reads them directly.

## Acceptance (from the founder's framework)

| Test | Mode | Status |
| --- | --- | --- |
| HC-01 / HC-02 | Host-managed: an external MCP host invokes an authorized capability; a revoked delegation is rejected | Not yet proven |
| MC-01 / MC-02 / MC-03 | Platform-managed: real OAuth and callback, real sync, revoke and reconnect | GitHub organization slice proven locally (PR #802) |
| SH-01 / SH-02 / SH-03 | Both: same Account ID, same Twin context and provenance, governed execution | Needs a live CRM source and live governance bindings |
