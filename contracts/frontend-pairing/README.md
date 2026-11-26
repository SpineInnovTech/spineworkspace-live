# Frontend Beacon pairing — contract v1

**Status:** Accepted as a profile over the published platform contract (ADR-2026-11-16-01).
**Id:** `spineworkspace-frontend-pairing.v1`
**Applies to:** every frontend of the Spine Intelligence Platform, whatever builds or hosts it —
Lovable, Figma Make, Replit, Vercel, Cursor, or an independently developed application.

| File                              | Purpose                                                                             |
| --------------------------------- | ----------------------------------------------------------------------------------- |
| `pairing-profile.v1.json`         | Machine-readable steps and the Gateway operations each one uses.                    |
| `connection-manifest.schema.json` | JSON Schema of the document a frontend initializes from.                            |
| `examples/`                       | Fixtures. They are not live evidence.                                               |
| `reference/`                      | Framework-free reference module (`pairing.ts`) that frontends copy, and its checks. |
| `environments/`                   | Environment manifests per frontend (variable names and presence, never values).     |
| `tool-projections/`               | Text projected into development tools, for example Lovable workspace knowledge.     |

Checks: `pnpm run check:frontend-pairing` validates the profile against the platform contract (add
`-- --live` for the production Gateway). `pnpm run check:frontend-pairing:reference` runs the
reference module against fixtures (add `-- --live` for the two unauthenticated production runs).

## The rule

A frontend owns presentation, routing and interaction. It holds no identity authority, no tenant or
membership record, no connector binding, no business-context truth and no governance decision.
Everything it shows about the business arrives through the Gateway after pairing.

**Beacon discovery never grants access.** Steps 1 and 2 are public and carry no tenant data. Step 3
obtains a credential. Only step 4 — One Access, resolved by the Gateway — grants anything.

## Sequence

```text
Frontend server                        Gateway (gateway.spineworkspace.com)
      │  1. beacon      GET /api/v1/platform                      no credential
      │ ───────────────────────────────────────────────────────▶
      │  2. ack         PlatformCatalogue + /platform/endpoints   public, no tenant data
      │ ◀───────────────────────────────────────────────────────
      │     compatibility check: contract version, workbench audience, required operations
      │
      │  3. one-auth    the user signs in with One Auth           credential obtained
      │
      │  4. one-access  GET /api/v1/workbench/actor               Bearer
      │ ───────────────────────────────────────────────────────▶
      │                 actor, tenant, workspace, roles           resolved by the Gateway
      │ ◀───────────────────────────────────────────────────────
      │  5. manifest    discovery, projection profile, capabilities, Twin and governance contracts
      │ ◀──────────────────────────────────────────────────────▶
      ▼
ConnectionManifest → the frontend initializes from it and from nothing else
```

| Step                  | Operations (operationId)                                                                                      | Credential | Grants access |
| --------------------- | ------------------------------------------------------------------------------------------------------------- | ---------- | ------------- |
| 1 Beacon              | `platform_catalogue`                                                                                          | none       | no            |
| 2 ACK                 | `platform_endpoints`                                                                                          | none       | no            |
| 3 One Auth            | a handoff mode below                                                                                          | obtained   | no            |
| 4 One Access          | `session_actor` (required), `session_entry`, `session_me`                                                     | bearer     | **yes**       |
| 5 Connection manifest | `workspace_discovery`, `projection_profile` (required); ecosystem, MCP pool, Work, continuity; contract index | bearer     | no            |

The manifest carries five required sections:

- **gateway** — the workbench operations the live catalogue serves. A frontend calls an operation
  only if it appears here; it never hard-codes a path that the catalogue does not publish.
- **capabilities** — `workspace_discovery`, `workbench_connected_ecosystem`, `workbench_mcp_pool`;
  `capability_resolve` once there is an active work context.
- **projections** — `projection_profile` and the projection operations. The Projection API is the
  Workbench data plane. MCP is a capability transport, not a data plane.
- **twin** — the Twin runtime contract: ask, plan, signals, propose, handoff. Twin proposes; it
  does not write canonical truth.
- **governance** — capability plans, approval and governed execution with state readback.

## Step 3: identity handoff modes

| Mode                                 | Status                    | How it works                                                                                                                                                                                                                           |
| ------------------------------------ | ------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `one-auth-session`                   | Served                    | One Auth signs the user in at `app.spineworkspace.com/login` and sets the HttpOnly `iw_session` cookie for `spineworkspace.com`. The frontend's server reads it and sends it as a bearer credential. Same pattern as `apps/platform`.  |
| `gateway-validated-identity-handoff` | Implemented, unconfigured | The frontend's server sends the hosting tool's sign-in token. The Gateway verifies it (`services/gateway/src/lovable-cloud-auth.ts`) and maps the subject through `lovable_identity_bindings`. No production issuer or binding exists. |
| `one-auth-oauth-pkce`                | Proposed                  | Authorization code with PKCE for the workbench audience. The One Auth authorization server exists, but today issues tokens for the MCP resource only.                                                                                  |

Rules for every mode:

1. The Gateway validates the credential. A frontend never decides that a user is signed in to Spine.
2. Tenant, workspace and role come from step 4. A token claim, a header or a browser value never
   selects them. The only input is a verified organization preference that the Gateway rechecks
   (see Organization choice below).
3. A sign-in to the hosting tool is not a Spine session. If the Gateway does not accept the handoff,
   the state is `identity_not_accepted` and the frontend shows no business context.
4. The credential stays on the frontend's server. It is not returned to the browser, logged, stored
   in the tool's database, or placed in the manifest.

### Organization choice

A user with several memberships and no organization in the session receives 403
`TENANT_SELECTION_REQUIRED` at step 4. A frontend's server that holds an organization choice it has
verified and bound to the presented credential — for example Web's signed `iw_tenant_selection`
cookie — passes it as `tenantPreference`. The reference module sends it as `x-tenant-id` with the
bearer credential only, on step 4 and on the manifest reads, never on discovery or ACK. It is a hint:
the Gateway rechecks active membership on every request and answers 403 for a tenant the actor does
not hold. A frontend that cannot verify a choice sends none and reports `access_denied` with the
Gateway's code. The profile records this under `headers.tenantPreference`.

## States

| `pairing.state`         | Meaning                                                                      | Frontend behaviour                    |
| ----------------------- | ---------------------------------------------------------------------------- | ------------------------------------- |
| `paired`                | Steps 1–5 completed.                                                         | Initialize from the manifest.         |
| `platform_unavailable`  | Step 1 failed.                                                               | Show unavailable. Retry with backoff. |
| `incompatible`          | Contract version differs or a required operation is not served.              | Refuse to initialize. Report the gap. |
| `sign_in_required`      | No credential on this host.                                                  | Offer One Auth sign-in.               |
| `identity_not_accepted` | The Gateway answered 401 to the presented credential.                        | Show the reason. No local fallback.   |
| `access_denied`         | The Gateway answered 403: no membership, host session, unresolved workspace. | Show the reason. No local fallback.   |

A section the Gateway refuses is reported as `denied` or `unavailable` with its HTTP status. Sample
data is never substituted.

## Synchronization with development tools

GitHub is canonical for contracts; the tool is canonical for nothing the Platform owns.

- This directory is the source. A frontend repository carries `spine-contract.lock.json` with the
  profile id, version, `profileSha256` and the platform contract version.
  `node scripts/validate/validate-frontend-pairing-contract.mjs --print-lock` prints the current lock;
  `--lock <file>` fails when a frontend has drifted. The manifest schema accepts the lock exactly as
  printed (`frontend.contractLock`), and the validator fails if the two disagree.
- Contract changes flow GitHub → tool. Frontend code flows tool ↔ its own GitHub repository through
  the tool's sync. When both sides changed the same contract-derived file, the GitHub contract
  wins and the frontend regenerates.
- `tool-projections/` holds text that is copied into a tool (Lovable workspace knowledge). The file
  here is the source; the tool holds a copy.
- Each deployment target keeps its own pipeline. Every pipeline runs the same three checks before
  promotion: this validator, the lock check, and a secret scan.
- At runtime, the frontend compares the live `contractVersion` with its lock on every pairing run
  and reports `incompatible` instead of guessing.

## What the Gateway does not do yet

These are proposals. None is served, and the validator fails if one of these paths appears in the
platform contract while still listed as proposed.

| Proposed                                 | Why                                                                                                                                                                    |
| ---------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `POST /api/v1/frontends/pairings`        | The Platform does not record which frontends are connected, at which version. Step 1 is anonymous today.                                                               |
| `GET /api/v1/frontends/pairing/manifest` | The manifest is composed on the frontend's server from several reads. One Gateway response would be atomic.                                                            |
| `GET /api/v1/frontends/registry`         | No registry of frontend hosts. CORS admits `app.`, `platform.`, `preview.` and `gateway.` only, and One Auth accepts a path-only `next`, never an external return URL. |
| Workbench-audience OAuth                 | Needed for frontends hosted outside `spineworkspace.com`.                                                                                                              |
| Multi-issuer identity handoff            | The Gateway accepts one configured issuer and is pinned in code to one Lovable project.                                                                                |

Also open: `@spineworkspace/sdk` is named in the platform contract as `npm install`-able, but the
package is not on the npm registry. Frontends outside the monorepo call the Gateway from a thin
server module until it is published.

## Conformance checklist for a frontend

- [ ] Runs steps 1–5 on its server; the browser never calls the Gateway with a credential.
- [ ] Refuses to initialize unless `pairing.state` is `paired`.
- [ ] Calls only operations listed in `sections.gateway`.
- [ ] Has no user, tenant, membership, role, connector-binding or business-record table of its own
      for data the Platform owns.
- [ ] Shows `denied` and `unavailable` honestly; ships no sample-data fallback on paired surfaces.
- [ ] Sends `x-correlation-id` on every call and `x-idempotency-key` on every write.
- [ ] Sends `x-tenant-id` only from a server-verified organization choice bound to the credential,
      and only with the bearer credential.
- [ ] Carries a current `spine-contract.lock.json`.
