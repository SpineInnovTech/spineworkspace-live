# ADR-2026-11-15-01: Composio for per-user managed connections

**Status:** Accepted (founder, 2026-11-15). Source wired; not yet published.
**Supersedes:** the "Vercel Connect is the default broker" clause of
[ADR-2026-11-12-01](ADR-2026-11-12-01-vercel-connect-organization-installations.md) (PR #802).
**Amends:** the `broker` enumeration of
[ADR-2026-11-12-02](ADR-2026-11-12-02-connection-ownership-modes-and-registry.md) (adds `composio`).

## Context

No customer had a working per-user integration. The managed catalog listed 100 connectors on
Nango, but each needs a SpineWorkspace-owned OAuth app, and none had been authorized. On
2026-11-12, ADR-2026-11-12-01 chose Vercel Connect, starting with GitHub *organization*
installations. On 2026-11-15, the founder directed that Composio provision connectors for all
users.

Composio is the tier-2 managed capability provider in the canon (Host-controlled → Managed
provider → IW-native). Its managed auth removes the per-provider OAuth-app prerequisite for 128
toolkits. For another 1,354 toolkits, each user supplies their own key in a Composio Connect Link.

## Decision

1. **One record, interchangeable brokers.** The connection record stays Spine's. Per-user
   managed connections are rows in `managed_connection_intents`, and the provider key prefix
   names the broker (`nango:` or `composio:`). The unified registry (ADR-2026-11-12-02) presents
   them as `ownership: platform_managed`, `subject: user`, `broker: composio`, and
   `verification: runtime`. Composio's connected account is never a second record of who
   connected what.
2. **Broker roles.**
   - **Composio:** the default broker for a person's own connections.
   - **Vercel Connect:** organization installations, starting with GitHub.
   - **Nango:** frozen. Existing rows keep working; there is no new catalog work.
   - **Host-managed connections:** unchanged.
3. **One auth config per toolkit.** Each Composio toolkit has exactly one project-wide auth
   config, and every user connects through it. Spine versions the configuration by that ID, so a
   replaced or disabled config invalidates in-flight links. Turning a config off disables that
   toolkit for the whole platform.
4. **Pseudonymous Composio users.** The Gateway derives
   `sw1_` + SHA-256(`environment`, `tenant`, `workspace`, `person`), truncated to 40 hex
   characters. Composio never receives tenant, workspace, person IDs or emails. The same person
   in another workspace or environment is a different Composio user.
5. **Credential custody.** Composio holds the provider credentials (Composio Cloud, encrypted).
   The browser receives only the HTTPS Connect Link. The Connector service holds
   `COMPOSIO_API_KEY` as a Worker secret, and only the Gateway, using
   `GATEWAY_CONNECTOR_AUTH_SECRET`, may reach its broker route.
6. **Execution stays governed.** Connecting an app grants Spine nothing by itself. Tool use goes
   through Capability Fabric, One Access and Governance. Composio tool execution or Proxy Execute
   is one future dispatch path behind Hermes, never a shortcut around it.

## Consequences

- Composio-managed OAuth shows Composio on provider consent screens. Enterprise tenants get
  white-labelled per-toolkit auth configs (our own OAuth apps) when they need them.
- 228 toolkits need our own OAuth app or project credentials (Twilio needs an Account SID). They
  stay unprovisioned until the founder supplies those credentials.
- After PR #802 lands, the registry read model must map the `composio:` prefix to
  `broker: composio`.
- The Figma Make marketplace (`SpineInnovTech/DesignSystem`, W6 audit P06) consumes Integration
  Manager through the Gateway. It does not keep its own connector bindings.

## Source

- Provisioning: `scripts/composio/provision.mjs` (idempotent, dry run by default). Its record is
  `infrastructure/config/connectors/composio-provisioning.json`, which lists 1,482 auth configs
  read back from Composio.
- Console catalog: `packages/connectors/src/composio-toolkits.ts` (generated).
- Connector broker: `services/connector/src/routes/composio-managed.ts`,
  `services/connector/src/lib/composio.ts`. It calls Composio REST v3.1: `auth_configs`,
  `connected_accounts` and `connected_accounts/link`.
- Gateway: `services/gateway/src/managed-provider-connections.ts` (the Composio plane), at
  `/api/v1/managed-connection-intents/composio`.
- Console: `apps/platform/app/api/v1/integration-manager/composio/[[...segments]]/route.ts` and
  `apps/platform/components/integration-manager/composio-apps.tsx` (Integrations → Connect apps).

## Release prerequisites

1. Set `COMPOSIO_API_KEY` as a secret on `spineworkspace-connector` (production).
   `COMPOSIO_CALLBACK_URL` is in `wrangler.toml`.
2. Release `connector`, `gateway` and `platform`, in that order.
3. Acceptance: one real user connects one app from Integrations → Connect apps, the state reads
   back as `authorized`, and removing the connection reads back as `disabled`. A health check or
   a rendered page is not acceptance.
