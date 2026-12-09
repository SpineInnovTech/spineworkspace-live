# Cloudflare One Social Login & Identity Migration Assessment

**Date**: 2026-11-28  
**Cloudflare Account**: `3b815e3cd31a7ce892c2c65ea8873387`  
**Scope**: Consolidating SpineWorkspace identity, social logins (Google, GitHub, Microsoft), and Zero Trust Access across `SpinePlatform-Figma-Wire`, `spineworkspace-live/apps/platform`, `spineworkspace-live/apps/web`, and `services/gateway`.

## Migration Assessment

- **Source stack**: Hybrid multi-provider authentication & access stack:
  - Neon Auth (`https://ep-aged-tooth-awmhna1n.neonauth.c-12.us-east-1.aws.neon.tech/neondb/auth`) — active One Auth product identity authority.
  - Clerk (`https://clerk.spineworkspace.com`, App `app_3HIntXwl1yRQqdB23bmePNxcpdL`, Prod Instance `ins_3MY6uluueC3kniZ55MjfMLRi2ho`, Dev Instance `ins_3HIntYcU3VksfTp2tczeX5dJFcX`) — federated session verifier.
  - Cloudflare Gateway Edge OAuth (`services/gateway/src/auth.ts`: `GET /api/v1/auth/oauth/{google,github}/{start,callback}`).
  - Cloudflare Access (`account 3b815e3cd31a7ce892c2c65ea8873387`): currently `One-time PIN` (`49a1a634-66bf-4af0-9b4e-f1e0a5eda7cf`) and `cloudflare` (`23e13069-231a-454a-989b-b9f83acc5004`).
  - `SpinePlatform-Figma-Wire` local Payload session (`src/lib/app-auth.ts`) for Builder.io / Figma preview and standalone workspace auth.
- **Artifacts reviewed**:
  - Live Cloudflare API `/accounts/3b815e3cd31a7ce892c2c65ea8873387/access/identity_providers` and `/access/apps` responses (`2026-11-28`).
  - Live Neon Auth `/ok` and `/sign-in/social` probes for `google`, `github`, and `microsoft` against `Origin: https://app.spineworkspace.com` and `Origin: https://platform.spineworkspace.com`.
  - Live Clerk MCP `list_applications` and `get_deploy_oauth_providers` responses + `https://clerk.spineworkspace.com/v1/environment`.
  - Infisical `prod` secret key inventory (key names only; zero secret values written).
  - Source files: `services/gateway/src/auth.ts`, `services/gateway/src/identity-principal.ts`, `apps/platform/components/auth/console-sign-in.tsx`, `apps/web/components/auth/neon-auth-view.tsx`, `SpinePlatform-Figma-Wire/src/App.tsx`, `SpinePlatform-Figma-Wire/src/workbench/auth-screen.tsx`.
- **Assumptions / missing exports**:
  - No legacy Zscaler ZIA/ZPA or Palo Alto NGFW XML/JSON policy exports were supplied; scope starts with Identity / IdP & Access social login enablement before network/policy rules.
  - Production OAuth app credentials (`GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET`, `MICROSOFT_CLIENT_ID`, `MICROSOFT_CLIENT_SECRET`) are **not yet stored in Infisical `prod`**, Clerk Production, or Cloudflare One Access IdPs.
- **Recommended Cloudflare One target**:
  - **Primary Identity Plane (One Auth)**: Neon Auth + Clerk + Cloudflare One Access (Zero Trust) enforcing verified identity before `One Access` tenant/workspace membership resolution in `services/gateway`.
  - **Cloudflare Access Apps**:
    1. `Spine` (`spineworkspace.com`, `mcp_portal`, `ecd6fce0-94a8-4225-b6fb-46f491c32e12`) — attach configured social IdPs (`Google`, `GitHub`, `Microsoft Entra ID`) alongside `One-time PIN` (`49a1a634-66bf-4af0-9b4e-f1e0a5eda7cf`).
    2. `SpineWorkspace Operations Dashboard` (`ops.spineinnovtech.com`, `self_hosted`, `e8b9ab90-006e-4fac-aa7e-4161bcb6ae27`) — restrict to operator Google/GitHub/Entra ID + One-time PIN + SCIM group selectors.
    3. Platform Console (`platform.spineworkspace.com`) — protected by One Auth (`ConsoleSignIn`) with live Neon Auth Google OAuth + Cloudflare One SSO handoff.
- **Mapping summary**:
  - Social Login UI enabled across all 4 sign-in/sign-up surfaces (`SpinePlatform-Figma-Wire` `EntryExperience`, `OneAuth`, `AuthScreen`; `apps/platform` `ConsoleSignIn`; `apps/web` `NeonAuthSignIn` + `NeonEmailSignUp`).
  - **Live right now**: Neon Auth **Google** OAuth (`POST .../neondb/auth/sign-in/social` returns `{"url": ".../sign-in/social/init?token=...", "redirect": true}` for both `https://app.spineworkspace.com` and `https://platform.spineworkspace.com`).
  - **Pending provider OAuth app credentials**: Cloudflare One Access Google/GitHub/Microsoft IdPs, Neon Auth GitHub/Microsoft providers, Clerk Production OAuth providers (9 providers exist in Clerk dev with shared dev credentials; all 9 report `configured: false` in prod), and Gateway direct OAuth secrets (`GOOGLE_CLIENT_ID`/`SECRET`, `GITHUB_CLIENT_ID`/`SECRET`).
- **Risks / partial mappings**:
  - **No silent fallback to unauthenticated access**: Every social sign-in must still pass server-side Gateway/One Access membership checks (`401`/`403` fail-closed).
  - **Group/SCIM dependency**: Without SCIM/IdP group sync on Cloudflare One Access, operator rules must remain scoped to explicit verified email lists until Entra ID / Google Workspace SCIM is connected.
  - **Redirect URI allowlist**: Adding `https://platform.spineworkspace.com/login` and `https://*.spineworkspace.com/auth/callback` to Google Cloud / GitHub / Microsoft OAuth apps and Cloudflare Access callback URL (`https://<team-domain>.cloudflareaccess.com/cdn-cgi/access/callback`) is required before enabling those IdPs in Cloudflare Access.
- **Not migrated**:
  - See Source-Rule Accounting Table below (Cloudflare Access Google/GitHub/Microsoft IdPs, Clerk Production OAuth credentials, Gateway direct OAuth secrets, and ZIA/ZPA/Palo Alto network policies pending customer exports).
- **Pilot plan**:
  1. Stage 1 (Active now): Enable live Google social login UI on `platform.spineworkspace.com/login`, `app.spineworkspace.com/login`, `app.spineworkspace.com/signup`, and `SpinePlatform-Figma-Wire` (`/login`, `/signup`, `/account-success/login`, `OneAuth`).
  2. Stage 2 (Pilot group): Provision Google/GitHub/Microsoft OAuth Client ID + Secret in Infisical `prod`, register matching IdPs in Cloudflare One Access (`migration-` prefix in audit/allow-pilot policy first), and attach to `Spine` (`ecd6fce0-...`) and `ops.spineinnovtech.com` (`e8b9ab90-...`) for founder/operator emails only.
  3. Stage 3 (Rollout): Compare Access auth logs + Gateway `auth.oauth` audit events across pilot sign-ins, then enable across all workspace domains.
- **Validation**:
  - Verify `POST .../neondb/auth/sign-in/social` returns `redirect: true` for Google on both `app.spineworkspace.com` and `platform.spineworkspace.com` (Verified `2026-11-28`).
  - Verify `ConsoleSignIn`, `NeonAuthSignIn`, `EntryExperience`, `OneAuth`, and `AuthScreen` render the social login buttons and pass automated unit tests.
  - After Stage 2 credentials are added, validate `GET /accounts/3b815e3cd31a7ce892c2c65ea8873387/access/identity_providers` includes Google/GitHub/Entra ID and confirm live pilot user sign-in resolves active D1/Neon membership.
- **Rollback**:
  - Revert Cloudflare Access `allowed_idps` back to `["49a1a634-66bf-4af0-9b4e-f1e0a5eda7cf"]` (One-time PIN only) on `e8b9ab90-006e-4fac-aa7e-4161bcb6ae27` and `[]` on `ecd6fce0-94a8-4225-b6fb-46f491c32e12`.
  - Email + password and email OTP sign-in remain active in parallel throughout migration.

---

## Source-Rule & Identity Accounting Table

| Source Item | Current Live State | Target Cloudflare One / One Auth Object | Status | Security Impact / Notes | Owner |
| --- | --- | --- | --- | --- | --- |
| Neon Auth Google OAuth | **Live** (`redirect: true` for `app` & `platform`) | One Auth Social Login (`google`) | **Migrated & Active** | Verified OIDC/JWT issuance; tenant/role enforced server-side | Platform Engineering |
| Cloudflare Access `One-time PIN` (`49a1a634-...`) | Live on `ops.spineinnovtech.com` | Retain as fallback IdP | **Active (Retained)** | Break-glass operator access preserved during IdP migration | Platform Ops |
| Cloudflare Access App `Spine` (`ecd6fce0-...`, `mcp_portal`) | Live (`allowed_idps: []`) | Attach Google / GitHub / Entra ID IdPs + Access policy | **Partial** | Pending OAuth `client_id` / `client_secret` provisioning | Founder / Org Admin |
| Cloudflare Access App `ops.spineinnovtech.com` (`e8b9ab90-...`) | Live (`One-time PIN` only) | Attach operator social IdP + SCIM group rule | **Partial** | High privilege surface; keep explicit email list until SCIM live | Founder / Org Admin |
| Neon Auth GitHub & Microsoft OAuth | `PROVIDER_NOT_SUPPORTED` | Neon Auth Social Providers (`github`, `microsoft`) | **Not Migrated (Creds Needed)** | UI displays provider with graceful fail-closed message until enabled | Founder / Org Admin |
| Clerk Prod Social OAuth (`ins_3MY6uluueC3kniZ55MjfMLRi2ho`) | 9 providers in dev; `0` configured in prod | Clerk Production OAuth connections | **Not Migrated (Creds Needed)** | Requires production OAuth client credentials per provider | Founder / Org Admin |
| Gateway Direct OAuth (`services/gateway/src/auth.ts`) | Code ready (`google`, `github`); secrets unset in Infisical | `GOOGLE_CLIENT_ID`/`SECRET`, `GITHUB_CLIENT_ID`/`SECRET` | **Not Migrated (Creds Needed)** | Fails closed (`503`) when secrets absent; zero insecure fallback | Platform Ops |
| Legacy ZIA / ZPA / Palo Alto Network Policies | No vendor export files supplied | Gateway HTTP/DNS/Network policies + Tunnels | **Not Migrated (Awaiting Exports)** | Request structured exports before generating network policies | Security / Network Owner |
