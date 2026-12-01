# Gap register — frontend estate

States: `open` | `platform-debt` | `backend` | `blocked-o6` | `closed`

## Backend / contract gaps (Platform renders unavailable)

| ID | Gap | Spec ref | Canonical behaviour today |
|---|---|---|---|
| G-BILL | Billing, metering, quotas | §8.1, O6 | No v2 operations — render `unavailable` |
| G-FILES | Files, documents, media | §8.1, §14.3 | No operation — `unavailable` |
| G-MKT-PKG | Marketplace packages (plugins, skills) | §8.1, §14.3 | No operation — `unavailable` |
| G-MEM-TRI | Memory triage / promotion queue | §8.1 | Personal memory only — triage `unavailable` |
| G-SUPPORT | Support cases, TTL grants | §8.1 | Not in catalogue |
| G-ONBOARD-PROD | Workspace onboarding schema in prod | §14.3 | `onboarding_schema` bound dev/test; prod schema-ai per ops docs |
| G-PAIR-REG | Pairing registry placement | O3 | `contracts/frontend-pairing/` only — no runtime registry package |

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
| G-LEGACY-ID | Descope `DS`/`DSR`, Clerk `__session` cleanup | §8.6 gap — do not port legacy cookie paths |

## Admin surface coverage

| ID | Item | Action |
|---|---|---|
| G-ADMIN-SCREENS | 1 of 14 Admin surface groups has design (Estate) | Build remaining from `apps/admin/README.md` groups |

## One Auth carve-out

| ID | Item | Action |
|---|---|---|
| G-ONE-AUTH | `apps/one-auth` missing | P2: move routes from `apps/web` per §8.6 list |