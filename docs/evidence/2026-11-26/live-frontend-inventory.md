# Live frontend inventory (2026-11-26)

Read-only checks against production and the Cloudflare account. Nothing was deployed or changed.

## What serves each host

| Host | Served by | How it was identified |
| --- | --- | --- |
| `app.spineworkspace.com` | monorepo `apps/web` (Next.js) | `GET /login` HTML references `/_next/static` (40 times) |
| `spineworkspace.com` | monorepo `apps/marketing` (Next.js) | HTML references `/_next/static` (18 times) |
| `platform.spineworkspace.com` | Lovable repo `NirmalPrinceJ/archive-to-app-bridge-85`, Lovable project `801cd4e6-d812-43c6-809c-4a0bbb6bc210` (TanStack Start) | HTML references Vite `/assets/*.js`, no `/_next`; the repo's `wrangler.jsonc` names the Worker `spineworkspace-platform`; `spine-sync.consumer.json` declares surface origin `https://platform.spineworkspace.com` |
| `cs.spineworkspace.com` | Lovable repo `NirmalPrinceJ/account-success`, Lovable project `7961e42c-9b6e-465a-aaa1-e798fdba1f14` (TanStack Start) | HTML references Vite `/assets/*.js`; Worker `spineworkspace-account-success`; consumer manifest surface origin `https://cs.spineworkspace.com` |
| `admin.spineworkspace.com` | `services/admin` API (`{"service":"Admin Service"}`); no admin frontend | `GET /` |

## Findings

- The monorepo `apps/platform` and the Lovable Platform repo both deploy to the Worker `spineworkspace-platform`. The five
  versions of 2026-11-24 (12:36 to 15:25 UTC) came from `wrangler` with no tag or message, so no deploy names its
  commit. The live code is the Lovable app.
- No Worker in the account builds from Git: every listed deployment has source `wrangler`. The Workers Builds API
  refuses this session's Cloudflare token (`Invalid token`).
- Both Lovable repos lock to canonical contract commit `2906d65f1c4dda0d79e4855294de050dd7d70f22` through
  `spine-sync.lock.json` (one-way from `SpineInnovTech/spineworkspace-live` `main`).
- Both keep their own Supabase tables. Platform: `organizations`, `organization_members`, `organization_invitations`,
  `organization_audit`, `tenant_spine_config`, `workspaces`, `tenant_onboarding`, `platform_incidents`,
  `spine_records`, `app_user_connections`. Account Success: `accounts`, `tasks`, `integration_connections`,
  `integration_sync_runs`, `integration_events`, `app_user_connections`, `profiles`, `generated_insights`,
  `calendar_events`, `workspace_preferences`.
- Platform signs in through Clerk (`clerk.spineworkspace.com`) and the One Auth login at `app.spineworkspace.com`;
  Account Success redirects to the One Auth login.
