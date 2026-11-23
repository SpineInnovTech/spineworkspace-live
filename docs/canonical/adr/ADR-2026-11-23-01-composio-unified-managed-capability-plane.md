# ADR-2026-11-23-01: Composio as Spine's platform-wide managed connector broker

**Status:** Accepted founder direction (2026-11-23); rollout is not complete and production is unchanged.
**Builds on:** ADR-2026-11-15-01 (per-user Composio), ADR-2026-11-17-02 (tenant-isolated MCP Pools), ADR-2026-11-12-02 (unified connection registry).
**Supersedes:** The 2026-11-22 release handoff's *Lovable managed connectors rather than the Connector service* recommendation as the long-term cross-product broker. That handoff remains a historical release snapshot, not the target architecture.

## Decision

1. **Composio is the default broker for platform-managed application connections, throughout Spine.** This includes Platform Console, Integration Manager, Marketplace, Workbench, Twin, MCP-invoked work, Loader/Normalizer and customer API clients. Use it for both user-scoped grants and organization-scoped grants when provider support and consent permit. Where an organization installation already uses Vercel Connect, retain it until a verified equivalent and an approved migration exist; do not recreate working grants.
2. **Host-managed capabilities remain first priority.** If ChatGPT, Claude, Cursor or another authorized host already holds a usable integration, Spine can delegate through the host's verified capability. Composio is the default managed fallback, not an excuse to duplicate host connections or rebuild OAuth adapters.
3. **One Auth, One Access, Gateway and tenant MCP Pools remain authoritative.** Composio authenticates provider connections; it does not create a Spine identity, membership, workspace, role, tenant policy or approval. D1 owns managed_connection_intents and the current tenant capability assignments; Composio owns provider credentials and their runtime status.
4. **One capability surface.** Every first-party app, headless API and external AI host calls the canonical Gateway and/or Spine Network MCP. Do not publish Composio Connect MCP as an alternate ungoverned route to tenant data. An external host's direct personal Composio MCP setup is not equivalent to a Spine-authorized connection.
5. **Governed execution.** Read discovery is limited to tenant + workspace + actor + consent + policy. Provider write operations go through capability selection, approved plan, Govern, Hermes, provider readback, reconciliation and Pipeline promotion. Composio SDK/REST execution, tool-router sessions and proxy execute are *dispatch mechanisms* behind that boundary. Composio's own approval hints cannot replace Spine approvals.
6. **Single connection truth.** Registry records include ownershipMode, subject, broker=composio, provider, configuration version, connected-account reference (never a token), verification=runtime, status and audit identifiers. The pseudonymous Composio user derivation from ADR-2026-11-15-01 remains mandatory. Composio may have multiple connected accounts; no invocation may select a different user's account or one from another tenant.
7. **No global secret to a browser.** The production Connector broker uses a scoped Composio *project* API key via the x-api-key header. The ck_ consumer key for connect.composio.dev/mcp is a separate credential and cannot be used for backend.composio.dev project management. Vault and Cloudflare Worker secrets hold project keys; all rendered Connect Links are short lived. No hard-coded keys or raw access tokens in D1, repo, logs, browser or AI prompts.
8. **Read ingestion uses existing normalization.** Composio supplies authenticated provider reads to Loader; the 8-stage normalization and Pipeline remain the source promotion boundary. The existing token-mode fallback must be reviewed and minimized; prefer brokered proxy execution and never retain raw provider tokens.

## Concrete owners (reuse; do not fork)

| Responsibility | Canonical owner |
| --- | --- |
| Identity and tenant membership | One Auth + One Access (D1) |
| Connect/disconnect and versioned intent | Gateway managed-provider-connections + managed_connection_intents |
| Managed provider API and credential custody | Connector service Composio broker; Composio Cloud |
| Provider catalog | Shared connectors catalog + generated Composio toolkit manifest |
| UI surfaces | Platform Console, Workbench, Twin, Lovable/Figma frontends via Gateway |
| Host entry/discovery | Spine Network MCP + tenant-scoped MCP Pool |
| Context ingestion | Loader -> Normalizer -> Pipeline -> Spine Fabric |
| Governed external actions | Governance + Hermes + provider readback + Pipeline |
| Evidence and metrics | D1 event/run ledgers + observability, tenant-scoped |

## Immediate implementation work

### P0 — reconcile the existing code

- Correct the unified connection-registry broker union, Gateway broker classifier and Platform Console registry parser to recognize composio instead of legacy (the accompanying code changes in this branch).
- Keep historical Nango and Vercel records readable and working. Never rewrite provider_key prefixes in bulk.
- Run owner-scoped tests for user, workspace and tenant isolation; verify status/revocation against the live broker before showing an authorization as active.
- Confirm the Connector's Gateway service binding, GATEWAY_CONNECTOR_AUTH_SECRET, COMPOSIO_API_KEY, environment and callback in the approved release configuration. Do not enable generic Connector dispatch as a side effect.
- Validate the generated November 15 manifest (1,482 auth configs) against the current Composio project read-only before presenting it as live. Missing/deleted configs must display 'configuration required'.

### P1 — first real connection proof

- After canonical membership recovery, establish one legitimate Composio project key in the production secret store (not in chat) and use a scoped key if supported.
- Release Connector broker, then Gateway, then Platform UI through the approved CircleCI workflow with manual approval and rollback checks.
- Connect a read-only provider account using a user-specific Connect Link; confirm authorized state, re-auth, disable and revoked attempts via independent provider readback.
- Verify 2 tenants x 2 users x 2 workspaces: no cross-scope list, authorization, sync, tool dispatch or cached account reuse.
- Prove one ingestion path with real provider records to Spine Fabric and Account-ID-based projections, with provenance, as-of timestamps, dedup and reconciliation.

### P2 — whole-product adoption

- Support at least Gmail, Google Calendar, Google Drive, Slack, Notion and Linear through the same Gateway contracts; do not make their availability depend on a Lovable project-specific secret injection.
- Replace Lovable /console's Supabase-keyed tenant-data MCP responses with canonical Gateway/MCP access; its unrelated web/host utilities may remain separate.
- Expose the same connection inventory and permissions in Platform, Workbench and Twin; keep UI shells thin.
- Implement organization grant semantics separately from personal grants; existing Vercel organization installations remain operational until an approved migration.
- Build tenant MCP Pool activation and effective-tool policy for Composio-backed capabilities. Register only authorized scope, not an unrestricted catalog of provider write tools.
- Route Hermes-approved writes through a constrained Composio tool/Proxy Execute adapter with exact selected account, tool, arguments digest, idempotency, timeouts, audit and independent readback.
- Add per-tenant quotas, budget limits, cost/latency/run telemetry, account disable/revoke synchronization and provider outage handling.

## Acceptance law

Do not call the whole platform integrated until (1) real user and organization grants work, (2) Gateway registry returns broker=composio with correct user ownership, (3) real provider read reaches approved Fabric context, (4) write held for approval is executed only by Hermes and reconciled, (5) cross-tenant access and revoked grants fail closed, (6) Lovable, Workbench, Twin and headless MCP/API paths agree on the same connection and Account-ID context, and (7) CI tests and CircleCI production evidence are retained.

## Credential distinction

- Composio project API key: x-api-key on backend.composio.dev; used by the Connector backend.
- Composio consumer key (ck_): x-consumer-api-key on connect.composio.dev/mcp; not a project key or substitute for Spine's One Auth.
- Composio organization key: x-org-api-key, broader authority; not the default runtime credential.

References: https://docs.composio.dev/reference/v3/authentication ; https://docs.composio.dev/reference/v3/api-reference/connected-accounts ; https://docs.composio.dev/reference/api-reference/tools/postToolsExecuteProxy
