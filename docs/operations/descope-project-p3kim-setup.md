# Descope project `P3KImUawqbaEhUX8Ihoep2ojGTNt` — setup checklist and migration (TEST lane first)

**Decision (2026-10-06):** SpineWorkspace moves to Descope project **`P3KImUawqbaEhUX8Ihoep2ojGTNt`**.
The old project `P3HJyxnAdfub8F7R5kDaaYWyJWTW` is being left behind: every stored management key for it
(`.envrc.local`, Infisical `6b21acb7…/prod DESCOPE_MANAGEMENT_KEY`) returns **401 E111004**.
**Only the TEST lane is switched in this change.** dev and prod stay on `P3HJ…` until the prod cutover is approved
(see “Prod cutover”). Project ids are public identifiers; no secret values appear in this doc.

## 1. Inventory of project-id references (`git grep P3HJyxnAdfub8F7R5kDaaYWyJWTW` = 27 lines)

| File:line | Env | Type | Action in this change |
| --- | --- | --- | --- |
| `services/gateway/wrangler.toml:119` | dev | config `[vars]` | unchanged |
| `services/gateway/wrangler.toml:330` | **test** | config `[vars]` | **→ P3KIm**; mgmt key binding → `DESCOPE_MANAGEMENT_KEY_TEST` |
| `services/gateway/wrangler.toml:547` | prod | config `[vars]` | unchanged |
| `services/mcp-connector/wrangler.toml:72` | default/dev | config | unchanged |
| `services/mcp-connector/wrangler.toml:262` | **test** | config | **→ P3KIm**; key binding `DescopeprojectId` → `DESCOPE_MANAGEMENT_KEY_TEST` (not deployed) |
| `services/mcp-connector/wrangler.toml:374` | prod | config | unchanged |
| `services/provider-management-mcp/wrangler.toml:25` | top-level | config — **bug:** `vars = {…}` sits after `[[secrets_store_secrets]]`, so TOML parses it into that binding entry | unchanged (follow-up) |
| `services/provider-management-mcp/wrangler.toml:29/32/36` | dev / **test** / prod | config | test **→ P3KIm** + own `[[env.test.secrets_store_secrets]]` (not deployed) |
| `apps/mcp-servers/wrangler.toml:16/52/125` | development / staging / production | config — `DESCOPE_PROJECT_ID` **and hard-coded `JWKS_URL`** containing the id | unchanged (no test env; staging is its pre-prod) |
| `apps/auth/components/providers.tsx:6` | all | **code** — `NEXT_PUBLIC_DESCOPE_PROJECT_ID ?? "P3HJ…"` hard-coded fallback | unchanged (prod safety); set env per deployment |
| `config/capabilities/ecosystem-graph.json` ×10, `config/providers/provider-registry.json:297` | n/a | capability metadata (account fingerprints) | unchanged until prod cutover |
| `docs/architecture/HOST-AUTH-VIA-DESCOPE.md:46`, `docs/canonical/25-…:237` | n/a | docs | unchanged until prod cutover |

Project-id **reads** (all env-driven): gateway `descope-auth.ts`, `auth.ts`, `descope-callback.ts`, `index.ts`;
mcp-connector `lib/oauth-auth-server.ts` (strict issuer/JWKS from env — already correct), `handlers/tools.ts`;
provider-management-mcp `src/index.ts`; apps/mcp-servers `gateway/request-context.ts` (access-key exchange);
apps/web `api/auth/me`, `api/auth/session`, `api/connections/descope`, `login`, `signup`, `onboarding`,
`providers/descope-auth-provider.tsx`, `proxy.ts` (all `NEXT_PUBLIC_DESCOPE_PROJECT_ID`, no fallback);
`packages/descope-mcp`; scripts `p0-6-one-access-descope-confirm.mjs`, `load-keychain.sh`.
Web build value comes from CI: CircleCI `VITE_DESCOPE_PROJECT_ID` → `NEXT_PUBLIC_DESCOPE_PROJECT_ID`
(`scripts/circleci/publish-surface.sh`) and GitHub `secrets.VITE_DESCOPE_PROJECT_ID`
(`.github/workflows/deploy-cloudflare.yml`). The Pages build always publishes project `spineworkspace`
(app.spineworkspace.com) — **there is no separate test web deployment in repo config**, so switching the web
app's project id is effectively a prod change.

**Fixed in this change (gateway code):**
- `lib/jwt.ts` `verifyJWT` took the JWKS project from the token's own `iss`, so an RS256 JWT minted by **any**
  Descope project (an attacker's, or the retired P3HJ…) verified on fallback paths (`/api/v1/auth/me` legacy
  branch, MCP route, `security-hardening`, `verifyServiceToken` — `aud`/`iss` only had to *contain* "descope").
  Now Descope-issued tokens verify only when `iss` names the configured `DESCOPE_PROJECT_ID`, with the key picked
  by `kid` from that project's JWKS; unconfigured callers reject Descope tokens. Primary session validation
  remains the SDK `validateSession` bound to `DESCOPE_PROJECT_ID`.
- `descope-auth.ts` host path: exchanged access-key JWTs carry `tenants` as an object map and **no `dct`** (observed
  live on P3KIm); the gateway passed the map through, so every host resolved **tenantless**. Now normalized.

## 2. What the project must contain (derived from code) — configuration matrix

| Item | Required by | Status on P3KIm (2026-10-06) | Notes |
| --- | --- | --- | --- |
| Roles `owner admin manager member viewer operator host` | gateway RBAC / `projection-facade-wiring.ts` roleGated / host identity class (`descope-auth.ts`) | **applied + verified (API)** | No Descope permissions are read by code; roles created with none. Human roles come from D1 `tenant_users`; Descope `roles` claim is only consumed if present. |
| Descope tenant `iw-customer-zero` | host keys bind tenant via `tenants`/`dct` (`descope-auth.ts`, canon 26) | **applied + verified** | Descope-side only (no D1 rows). Human tenants are NOT Descope tenants: D1 is the tenant authority; onboarding provisions `tenant-<user>`. No self-provisioning domains (code doesn't use them). |
| Host access keys `iw-host-<adapter>` ×8 (claude-code, claude-desktop, cursor, windsurf, opencode, codex, zed, devin) | `config/hosts/host-adapters.json`; claim contract `customClaims.host_adapter` (G-16/G-19) | **applied + verified** | `customClaims.host_adapter=<id>`, `keyTenants=[iw-customer-zero: host]`, expiry 365 d. Exchange verified: token has `host_adapter`, `tenants`. Cleartext only in the operator's 600 file; secret names `DESCOPE_HOST_KEY_<ADAPTER>`. |
| Session claims: `sub`, `email` | gateway `resolveDescopePrincipal` (CZ detection, onboarding, profile-by-email) | **verified** (default user JWT template already includes `email`) | `name` is NOT in the session token — gateway falls back to email local-part. Optional console step to add `name`. |
| Custom claims `tenant_id` / custom user attributes | — | **not needed** | Descope path never reads `tenant_id`; it is a claim of the gateway's own JWTs. No custom attributes read by code. |
| JWT templates | — | **not needed** beyond default | No management API for templates (export needs Pro, E111703). |
| Flow `sign-up-or-in` | `apps/web/components/auth/descope-flow.tsx`, `apps/auth/components/sign-in-flow.tsx` | **present (default)** | Default flow = Google OAuth + passkeys. Old flow is not in the repo and the old project can't be exported (dead key) — nothing to import. |
| Email OTP | test-user sessions (`/v1/mgmt/tests/generate/otp` + `/v1/auth/otp/verify/email`) | **applied + verified** | Doesn't change the hosted flow UX. |
| Approved (trusted) domains | redirects for OAuth/magic link; test hosts from wrangler routes + `ALLOWED_ORIGINS` | **applied + verified** | `gateway.test…, auth.test…, mcp.test.spineworkspace.com, app.spineworkspace.com, preview.spineworkspace.com, localhost`. Add prod hosts at cutover. |
| OIDC default app (`client_id = projectId`) | mcp-connector `oauth-auth-server.ts` (`/oauth2/v1/<P>/authorize`, redirect `${OAUTH_ISSUER}/oauth/callback`) | **present (default `descope-default-oidc`)** | Redirect host `auth.test.spineworkspace.com` is in trusted domains. |
| Outbound apps `salesforce/github/google/hubspot/slack/stripe/linear/airtable/notion/zapier_outbound_app` | gateway `descope-callback.ts` (`/v1/auth/outbound/authorize`) | **console-only** | Need each provider's OAuth client id/secret + scopes; not defined in code — do not guess. Also note: that call sends `Authorization: Bearer <mgmtKey>` without the `projectId:` prefix — likely wrong format (follow-up). |
| Agentic MCP server (inbound app) | `packages/descope-mcp` http mode (`DESCOPE_MCP_SERVER_WELL_KNOWN_URL`) | **console-only / optional** | Local dev package; create in Agentic Identity Hub only if http mode is used. |
| Webhooks / connectors | — | **not needed** | No Descope webhook/connector consumers in code. |
| Test users | UAT walk | **applied** | `owner@demo-uat-acme.example`, `newuser+<ts>@demo-uat-acme.example` (Descope **test** users; delete later via `/v1/mgmt/user/delete/test`). |

## 3. Bootstrap (scriptable via Management API)

`scripts/descope/bootstrap-project.ts` — idempotent; dry-run by default; `--apply --confirm-project <id>`.
Creates roles, the host tenant, one access key per Descope-authenticated host adapter (cleartext → `--keys-out`
file, mode 600, never stdout; repairs missing tenant-role bindings), optional test users, email OTP, trusted
domains, and `--verify` reads everything back plus an e2e check (test-user OTP session claims + one host-key
exchange). Run on 2026-10-06 against P3KIm: all items created then re-run idempotently (`exists`).

## 4. Console-only steps (Descope console, project P3KIm…)

1. **Authentication methods → OAuth → Google:** replace Descope's shared dev credentials with SpineWorkspace's own
   Google OAuth client before real users sign in (the default flow uses Google).
2. **Outbound apps:** create the 10 ids listed above with each provider's client id/secret/scopes (only those you use).
3. **(Optional) JWT template:** add `name` to the user session template if display name should come from the token.
4. **(Optional) Agentic Identity Hub:** MCP server for `packages/descope-mcp` http mode.
5. **Flows:** if the old project's `sign-up-or-in` had extra steps (e.g. email OTP/magic-link screens, consent),
   rebuild them in the flow editor — they are not in the repo.

## 5. Deploying the TEST lane

1. Secrets Store (`1fd83fc5881e4cd296ae3c2fbe80693c`): **`DESCOPE_MANAGEMENT_KEY_TEST`** holds the P3KIm key
   (created 2026-10-06, test-only; the shared `DESCOPE_MANAGEMENT_KEY` is untouched).
2. Deploy `gateway-test` (`pnpm deploy:gateway:test`) — binds `DESCOPE_MANAGEMENT_KEY` → `DESCOPE_MANAGEMENT_KEY_TEST`,
   `DESCOPE_PROJECT_ID=P3KIm…`.
3. Later (separately): deploy `mcp-connector-test` / provider-management-mcp test with the same config.
4. Host keys for the test lane: load from the operator's keys file into whatever store hosts read
   (Infisical has no `test` env today; do not overwrite the prod `DESCOPE_HOST_KEY_*` entries).

## 6. Prod cutover (needs explicit go-ahead — NOT done)

Switching prod/dev `DESCOPE_PROJECT_ID` (+ web `VITE_DESCOPE_PROJECT_ID`, apps/mcp-servers `JWKS_URL`, apps/auth fallback)
logs **every existing user out** and their Descope user ids change unless users are migrated (Descope user import /
session migration). Steps: migrate users (or accept re-signup + D1 `tenant_users` re-link by email), add prod domains to
trusted domains, set prod Google OAuth + outbound apps, update `DESCOPE_MANAGEMENT_KEY` in the Secrets Store, re-mint
prod host keys into Infisical prod `DESCOPE_HOST_KEY_*`, update capability metadata + docs, then deploy.

## Live verification (2026-10-06 ~08:23 IST)

`gateway-test` version `886d8b05-3877-49f0-b63b-6a6cb0cd043f` (branch `uat/p3kim-live-walk` = this PR + #320) with
`DESCOPE_PROJECT_ID=P3KIm…` and Secrets Store `DESCOPE_MANAGEMENT_KEY_TEST`:

- Descope test-user sessions (email OTP, project P3KIm) verify at the gateway. `owner@demo-uat-acme.example` completed the
  Seeded UAT walk **10/10 PASS** (auth/me → onboarding → actor → profile → projection → Work compose with 9 demo entities →
  Context Assembly with Northwind + relationships → dashboard → CZ isolation 403).
- A fresh test user self-provisions an isolated empty tenant, and CZ isolation returns 403.
- With the new `verifyJWT` project binding, tokens from any other Descope project are rejected (unit-tested).
- **Deploy prerequisite discovered:** gateway-test must pair with `context-fetch-test` on Secrets Store
  `CONTEXT_FETCH_ASSERTION_SECRET_TEST`. `main` still names the shared secret, so a gateway-test deploy from `main` breaks
  Context Assembly (401 `GATEWAY_ASSERTION_INVALID`). That fix is in #320.
- **Tenant model:** Descope tenants are *not* used for human users. SpineWorkspace tenants live in D1 (`tenant_users`, keyed
  by Descope `sub`, with an email lookup in auth/me). The only Descope tenant is `iw-customer-zero`, which carries the host access keys.
  Seeded or migrated D1 users must have `tenant_users.id` equal to their Descope user id (see #320 ops SQL 0003).
