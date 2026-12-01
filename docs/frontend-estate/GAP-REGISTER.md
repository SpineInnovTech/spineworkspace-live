# Gap register — frontend estate

States: `open` | `platform-debt` | `backend` | `blocked-o6` | `closed`

## Backend / contract gaps (Platform renders unavailable)

| ID | Gap | Spec ref | Canonical behaviour today |
|---|---|---|---|
| G-BILL | Billing, metering, quotas | §8.1, O6 | **closed (UI):** Platform board `billing` + `usage` surfaces return `unavailable` without undeclared Gateway calls |
| G-FILES | Files, documents, media | §8.1, §14.3 | No operation — `unavailable` |
| G-MKT-PKG | Marketplace packages (plugins, skills) | §8.1, §14.3 | No operation — `unavailable` |
| G-MEM-TRI | Memory triage / promotion queue | §8.1 | Personal memory only — triage `unavailable` |
| G-SUPPORT | Support cases, TTL grants | §8.1 | Not in catalogue |
| G-ONBOARD-PROD | Workspace onboarding schema in prod | §14.3 | `onboarding_schema` bound dev/test; prod schema-ai per ops docs |
| G-PAIR-REG | Pairing registry placement | O3 | Docs pairing page generated from `pairing-profile.v1.json`; runtime package placement still open |

## Platform debt (belongs in gateway, not console BFF)

| ID | Item | Location | Action |
|---|---|---|---|
| PD-POLICY | Server board permission matrix | `apps/platform/lib/server/board/policy.ts` | Do not extend; list for gateway consolidation |
| PD-PROVIDER | Composio / HubSpot authorization flows | `apps/platform` integrate paths | Same |
| PD-CUST-OP | Customer `operator` board role | `board/policy.ts`, `surfaces.ts` | UI hide only; gateway enforces; not Admin `operator_*` |

## Hosting / previews

| ID | Item | Status |
|---|---|---|
| G-HOST-NETLIFY-UI | Link deployable Netlify sites (estate unified when `apps/estate` exists, plus `apps/admin`, plus One Auth when created); unlink legacy `integratewise*` | **open** (org UI; ADR-2026-12-02-01) |
| G-ESTATE-UNIFY | Merge marketing/platform/agentic-home/docs into one Next package + worker | **open** (code; ADR-2026-12-02-01) |
| G-HOST-VERCEL-NOISE | Vercel checks from blocked/legacy projects | **platform-debt** — `vercel.json` Git deploy off; unlink stale Vercel GitHub app projects |

## Package / overlap

| ID | Item | Action |
|---|---|---|
| G-UI-DS | `@spineworkspace/ui` vs `design-system` | Use design-system; retire ui overlap in port |
| G-LEGACY-ID | Descope `DS`/`DSR` and other pre–One Auth cookies | §8.6 — do not port; Clerk `__session` is **in scope** for One Auth |

## Admin surface coverage

| ID | Item | Action |
|---|---|---|
| G-ADMIN-SCREENS | 1 of 14 Admin surface groups has design (Estate) | Build remaining from `apps/admin/README.md` groups |

## Docs (public build)

| ID | Item | Action |
|---|---|---|
| G-DOCS-API | Hand-written API endpoint list | **closed:** `/resources/api` renders contract-generated operations |
| G-DOCS-ARCHIVE | `_archive/` / `internal-docs/` in build | **closed (TS):** excluded in `apps/docs/tsconfig.json`; not in App Router |

## One Auth — Clerk migration (ADR-2026-12-01-01)

| ID | Item | Action |
|---|---|---|
| G-ONE-AUTH | `apps/one-auth` missing | P2 + Make v6: Clerk UI at `auth.`; canonical carve-out from `apps/web` after membership cutover (M3) |
| G-AUTH-MIG-MEM | Neon membership IDs vs Clerk `userId` | M3: email-verified link + confirmation; Customer Zero first |
| G-AUTH-MIG-OPS | Operator roles on Neon user table | M4: move to Clerk metadata or platform table; fix `operator-auth` |
| G-AUTH-MIG-MCP | Host consent requires Neon session today | M5: Clerk session for AI-host consent |
| G-AUTH-CLERK-CFG | Production Clerk misconfig (orgs, providers, MFA) | M2: founder-approved Dashboard changes |
| G-AUTH-GW-AZP | Third-party origins in Clerk `azp` allowlist | **closed (default):** Lovable removed from `DEFAULT_CLERK_AUTHORIZED_PARTIES`; env-only for non-prod |