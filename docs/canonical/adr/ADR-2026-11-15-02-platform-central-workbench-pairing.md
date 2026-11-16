# ADR-2026-11-15-02: The Platform stays central; Workbenches pair from any compatible tool

**Status:** Superseded by [ADR-2026-11-16-01](ADR-2026-11-16-01-headless-platform-externally-hosted-workbenches.md) on 2026-11-16 (was Proposed)
**Date:** 2026-11-15
**Decider:** Founder (direction given 2026-11-15)
**Relates to:** ADR-2026-11-04-01 (two frontend tiers over one gateway contract),
`docs/canonical/38-HOST-CONNECTED-WORKBENCH-AND-MEMORY-CANON.md`,
`config/deployments/deployment-ownership.json`, `config/hosts/host-adapters.json`

## Superseded

[ADR-2026-11-16-01](ADR-2026-11-16-01-headless-platform-externally-hosted-workbenches.md) is the
accepted record of this decision. This proposal is kept unchanged below as decision history; do not
extend it. Where each part now lives:

| This proposal                                                      | Now                                                                                                                                                                 |
| ------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Decision 1: the Platform stays central and authoritative           | ADR-2026-11-16-01 decision 1                                                                                                                                        |
| Decision 2: portable Workbenches, one governed Platform release    | ADR-2026-11-16-01 decisions 2 and 8. `config/deployments/deployment-ownership.json` and `check:deployment-ownership` stay in force unchanged                        |
| Decision 3: Spine Beacon Discovery & Pairing Protocol              | ADR-2026-11-16-01 decision 7 and the contract [`contracts/frontend-pairing/`](../../../contracts/frontend-pairing/README.md) (`spineworkspace-frontend-pairing.v1`) |
| Discovery document at `/.well-known/spine-platform`                | Not adopted. The served `GET /api/v1/platform` and `GET /api/v1/platform/endpoints` are the beacon and the ACK                                                      |
| Persistent, versioned frontend registration; registration-fed CORS | Proposed in the contract as `POST /api/v1/frontends/pairings` and `GET /api/v1/frontends/registry`. Not served                                                      |
| Amendment of canon 38 §1.2                                         | ADR-2026-11-16-01 decision 1 and its Consequences: `apps/web` stays a serving implementation and rollback target                                                    |
| Open questions                                                     | ADR-2026-11-16-01 § Relationship to ADR-2026-11-15-02                                                                                                               |

## Context

- ADR-2026-11-04-01 separates frontends (Lovable workbenches, v0/Vercel control apps) from the
  Cloudflare Workers behind the Gateway. The Gateway contract is their only coupling. Its open
  item: every production workbench origin needs a code change to `ALLOWED_ORIGINS`.
- Canon 38 §1.2 names the Human Workbench (`apps/web`) the central operational home.
- The Gateway binds one Lovable project in code (`services/gateway/src/lovable-cloud-auth.ts`).
  Host identity comes from `config/hosts/host-adapters.json`, and unknown adapters fail closed.
- Discovery pieces exist but are scattered: OAuth and OpenID metadata in `services/mcp-connector`
  (`oauth-protected-resource`, `oauth-authorization-server`, `openid-configuration`, `jwks`),
  `/.well-known/ai-plugin` in the Gateway, `/.well-known/ai-context` in Workflow, and a
  source-only MCP discovery Worker (`services/gateway/wrangler.mcp-discovery.toml`).
- Frontends are now built in Figma Make, Lovable, Replit, v0/Vercel and custom stacks.

## Decision

1. **The Spine Platform stays central and authoritative.** Identity, tenant and role resolution,
   business context, the Twin and governance live only in the Platform. A frontend never creates
   its own authority for any of them.
2. **Workbenches are portable.** Any compatible tool may build, host and deploy a Workbench, with
   source synchronisation where the tool supports it. Frontend CI/CD follows the tool. The
   Platform keeps one governed release path. `config/deployments/deployment-ownership.json`
   records this, and `check:deployment-ownership` fails if a frontend tool targets a Platform unit.
3. **Workbenches connect through the Spine Beacon Discovery & Pairing Protocol (proposed).**

```text
Frontend / Workbench                         Spine Platform
  1. Beacon: "I want to connect"      ──▶
                                      ◀──  2. Discovery ACK: public metadata only
  3. One auth (OAuth / OIDC)          ──▶     identity, tenant, role, permissions
                                      ◀──  4. Pairing confirmation: workspace, domain/view
                                              manifest, projection endpoints, Twin
                                              capabilities, governance requirements
  5. Connected Workbench: live business context, Twin, governed actions, continuity
```

Rules:

- **Beacon is discovery, not authentication.** The discovery ACK carries only public connection
  metadata. Private paths, tenant data and capabilities are returned only after authorization.
- **The Platform remains central.** Pairing grants use of Platform capabilities. It never copies
  identity, context or governance into the frontend.
- **Pairing is persistent.** The Platform keeps a versioned frontend registration (tool, origins,
  redirect URIs, contract version, status) for reconnection, capability updates and revocation.

### Proposed shape

These are proposals. Each is specified as a contract before implementation.

| Step         | Proposal                                                                                                                                                                                                              | Standard reused                                            |
| ------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------- |
| Discovery    | `GET /.well-known/spine-platform` on the Gateway host: platform id and version, supported contract versions, issuer, links to the OAuth, OpenID and MCP metadata, and the beacon endpoint. Cacheable; no tenant data. | RFC 8414, OpenID Connect Discovery, RFC 9728 (used by MCP) |
| Beacon       | The frontend sends its tool, name, origins, redirect URIs and requested contract version. The Platform returns a pending registration and the auth endpoints. Rate-limited; no tenant data.                           | RFC 7591 dynamic client registration, where it fits        |
| Auth         | The existing product login and Gateway token validation. The Platform resolves tenant and role.                                                                                                                       | OAuth authorization code with PKCE                         |
| Pairing      | After authorization only: workspace, domain/view manifest, projection endpoints, Twin capabilities, governance requirements and contract version.                                                                     | —                                                          |
| Registration | Versioned record moving pending → active → suspended or revoked. Active origins feed the CORS allowlist instead of per-origin code edits. The host adapter registry stays the source of host identity.                | —                                                          |

## Consequences

- Amends canon 38 §1.2: the Platform is the central authority. `apps/web` is the in-repo
  reference Workbench and workspace entry, not the only Workbench.
- Generalizes ADR-2026-11-04-01 Tier 1a from Lovable to any compatible tool. Its Gateway contract
  remains the only coupling until pairing ships.
- Closes ADR-2026-11-04-01's origin item once registrations drive CORS.
- Open questions: who approves a pairing (tenant admin, platform operator or both); how a
  frontend proves control of an origin (redirect URI or signed software statement); how the
  beacon endpoint resists enumeration and abuse; contract version negotiation; how the existing
  Lovable binding migrates.

## Implementation order

1. Contract types in `packages/contracts`: discovery document, beacon request and ACK, pairing
   confirmation, registration record.
2. Registration store and resolver behind the Gateway.
3. Consumers: the discovery endpoint, CORS from active registrations, migration of the Lovable
   binding.
4. Tests, evidence, and a live pairing from one external tool.

Boundary: decision record only. No route, schema, CORS rule or binding changed.
