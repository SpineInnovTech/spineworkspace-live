# Per-user connector provisioning through Vercel Connect

## Status

This document records the audited `dev`-branch contract for personal provider authorization. Source
presence is not deployed runtime proof. The current Vite package does not contain the server runtime,
Vercel project identity, provider connector configuration, Gateway intent store, or provider
credentials.

## Canonical route family

The active client contract is:

- `GET /api/connect/providers`
- `POST /api/connect/authorize`
- `GET /api/connect/callback`
- `POST /api/connect/disconnect`

The legacy `/api/connections/vercel-connect/authorize`, `/callback`, and `/sync` routes are retired
and deliberately return `410`. They must not be restored. Authorization does not sync workspace
data.

## Per-user ownership

The server derives the actor, tenant, and workspace from the verified product session. The browser
sends only:

```json
{ "providerKey": "notion" }
```

The Vercel Connect subject is a one-way hash over:

- the identity issuer;
- deployment environment;
- tenant ID;
- workspace ID; and
- actor ID.

This creates a separate provider grant for every user in every workspace and environment. A
teammate never inherits another person's Vercel Connect authorization.

Gateway connection intents are also owner-scoped by tenant, workspace, actor, provider, and
environment. Callback completion requires the current session plus a live intent version and a
one-time, expiring flow nonce.

## Connector ownership scopes

Spine supports three logical binding scopes:

| Scope          | Example                                       | Required authority                                                    |
| -------------- | --------------------------------------------- | --------------------------------------------------------------------- |
| `user`         | Personal Gmail, Google Calendar, or Notion    | The verified individual in the active workspace                       |
| `workspace`    | Shared team account                           | Explicit workspace policy and authorized workspace members            |
| `organization` | Enterprise Salesforce or HubSpot installation | Organization policy, delegated permissions, and resource restrictions |

Only the `user` scope is evidenced by the currently audited Vercel Connect implementation. A
provider installation or connector definition may be reusable, but every authorization binding has
its own scope and owner. A user binding must never be promoted, copied, or treated as a workspace or
organization binding.

The logical binding contract to reconcile with the retained Integration Manager store is:

```ts
interface SpineConnectorBinding {
  id: string;
  tenantId: string;
  workspaceId: string;
  organizationId: string;

  scope: "user" | "workspace" | "organization";
  ownerUserId?: string;

  provider: string;
  connectorUid: string;
  installationId?: string;

  capabilityIds: string[];
  approvedScopes: string[];

  status: "pending_authorization" | "connected" | "restricted" | "expired" | "revoked";

  configurationVersion: string;
  lastVerifiedAt?: string;
}
```

Scope invariants:

- `user` requires `ownerUserId` matching the verified actor.
- `workspace` and `organization` must not carry an implied personal owner.
- Shared bindings require an explicit administrative capability and delegated resource policy.
- Installation visibility is not resource access.
- Background automation requires a service or installation identity; it must not impersonate a
  person.
- The binding stores references and authorization metadata, never provider access or refresh tokens.

## Credential and execution boundary

- Vercel Connect retains provider authorization and token custody.
- The browser never receives provider tokens, SDK verifiers, project OIDC tokens, or connector
  secrets.
- Spine stores only the owned connection intent and sanitized status.
- Connection status does not establish sync, ingestion, persistence, tool invocation, or write
  authority.
- Configuration Manager may select an eligible connector route only after current authorization and
  configuration readback.
- Gateway and the retained connector/runtime enforce the route.
- Governance / Hermes revalidates authority before consequential execution.

Vercel Connect is a credential-provider adapter inside Integration Manager, not the Integration
Manager itself. A provider-neutral adapter boundary must allow an alternative retained credential
provider without changing Workbench capability contracts.

The audited source uses the installed `@vercel/connect` server API and Vercel project OIDC. Any move
to a different SDK method, credential broker, or non-Vercel execution environment requires contract
and security verification. The broader platform must not migrate runtimes solely to obtain
credentials; a narrowly scoped broker is preferred when the retained Gateway or executor runs
elsewhere.

## Current provider coverage

The audited Vercel Connect registry currently declares only **Notion**. It requires operator-supplied
connector UID and scopes and uses the `notion-mcp-v1` configuration revision.

The separate managed provisioning catalog contains 100 beta registrations, but those registrations
are not proof that Vercel Connect is configured for them. HubSpot is explicitly excluded from the
generic managed plane because it retains a separate company-scoped authorization and adoption path.

To provision another provider through Vercel Connect, the authoritative backend must add and test:

1. a canonical provider key and display name;
2. an operator-configured Vercel connector UID;
3. exact scopes and resource restrictions;
4. a versioned configuration identifier;
5. provider-specific consent and callback verification;
6. user/tenant/workspace/environment isolation tests;
7. disconnect and revocation behavior;
8. current-token readback without leaking credentials; and
9. separate activation, sync, execution, and reconciliation contracts.

Static catalog presence must render as `setup required`, never `available`, until the server registry
returns that provider for the current session.

## Client acceptance

The Connector Marketplace:

1. requests the server-owned provider registry with same-origin credentials and `no-store`;
2. validates provider keys, names, statuses, and uniqueness;
3. enables Connect or Disconnect only for providers returned by that registry;
4. sends only the provider key;
5. accepts authorization redirects only from HTTPS `vercel.com` or `connect.vercel.com`;
6. displays setup-required for catalog-only providers;
7. treats malformed, unavailable, unauthorized, or failed responses as unavailable; and
8. never claims that authorization imported data or enabled provider execution.

## End-to-end closure

Production closure requires three independent proofs:

1. **Read:** personal authorization → binding → Configuration Manager route → real provider read →
   normalized Spine Fabric context.
2. **Write:** Twin proposal → current route and binding revalidation → Hermes approval and execution
   → independent provider readback.
3. **Continuity:** provider, model, credential adapter, or AI host changes while the capability
   contract, current permissions, provenance, and relevant business context remain consistent.

Token acquisition must be metered by actor, tenant, workspace, connector, capability, environment,
and purpose without logging token values.
