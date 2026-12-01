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

## One Auth carve-out (Clerk-backed)

**Naming:** *One Auth* = the single product sign-in authority; **implementation is Clerk**, not a second identity store (`skills/spine-network/SKILL.md`).

| ID | Item | Action |
|---|---|---|
| G-ONE-AUTH | `apps/one-auth` missing | P2: host Clerk/One Auth UI at `auth.` — carve routes from `apps/web` per §8.6; wire `@clerk/nextjs` (or Console pairing entry) instead of inventing a parallel auth app |