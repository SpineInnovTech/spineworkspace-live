# Branch consolidation, 2026-11-26

Decision: [ADR-2026-11-26-01](../canonical/adr/ADR-2026-11-26-01-consolidation-and-final-state.md), decision 1.
`main` is the only long-lived branch. Inventory taken 2026-11-26 against `main` at `2906d65f1` (29 branches, 5 open
pull requests). Commits ahead and behind were measured with `git rev-list --count`.

## Brought to `main`

| Branch | Pull request | Content | Route to `main` |
| --- | --- | --- | --- |
| `cursor/connect-spine-mcp-cursor-e336` | #856 | Cursor's project MCP config uses the published door, OAuth only | Merged |
| `cursor/add-ui-agent-skills-6359` | #858 | Next.js, Workflow and UI agent skills (`.agents/skills`, `skills-lock.json`) | `CHANGELOG` conflict resolved on the branch; fast-forwarded (stacked PR) |
| `claude/lucid-ptolemy-lvuq11` | #857, #863, #864 | Connection state resolver, ADRs 2026-11-25-01/02 and this consolidation, curated catalog, OpenRouter fallback; the #859 build with fixes; retirement of six legacy app folders | Merged |
| `claude/friendly-heisenberg-gnjg1p` | #862 | Two evidence notes; its features had already reached `main` | Merged |
| `feat/p0-foundation-route-diagnostics-20261119` | #861 | dev-mcp diagnostics for the free AI routes; module contract comment restored | Merged |
| `cursor/platform-shell-keyboard-6359` | #859 via #863 | Platform console build: Platform Home, Integration Manager, approval detail, Govern wiring, browser proofs | Merged with two fixes: no made-up Platform Home values; the dev-only test sign-in uses its own secret |
| `nav-phase-b-clean` | via #863 | Eight-module navigation catalog for the Platform console | Its content was already on `main`; merged for history |
| `replit/spineworkspace-import` | via #863 | 15,041 files, mostly `.migration-backup` and `artifacts` | Only the Next.js 16.4.1 → 16.4.6 upgrade taken, applied to every Next app |

## Closed without merging

| Branch | Pull request | Reason |
| --- | --- | --- |
| `feat/clerk-mcp-resource-oauth-20261124` | #847, closed | Adds Clerk as a second token issuer to the MCP door; one sign-in for every host is One Auth OAuth (ADR-2026-11-26-01, decision 5) |
| `nav-phase-b-implementation` | none | Earlier version of `nav-phase-b-clean`; its migration 044 reached `main` through #844 |
| `cursor/extract-surfaces-df70`, `cursor/surfaces-snapshot-df70` | none | Moved marketing, portfolio and the workbenches to another repository; reversed by ADR-2026-11-25-01 |
| `revert/marketing-canon-rollback` | none | Marketing rollback of 22 Oct, 1,015 commits behind |
| `archive/cloudflare-event-driven-scoped-builds-20261013` | none | CI runbook work of 13 Oct, archived on purpose |
| `replit/spineworkspace-import` | none | After the Next.js upgrade was taken |

Before these branches are deleted, each last commit is kept as a tag `archive/2026-11-26/<branch>`.

## Branch deletion: pending

The branches of #856, #858, #859, #861 and #862 were deleted automatically when they merged. The rest could not be
deleted from the consolidation session: its git access refuses tag pushes and branch deletions (HTTP 403). An owner
runs the commands below. Each branch in the first list has no commit that is not on `main` (checked with
`git merge-base --is-ancestor`, 2026-11-26).

Fully merged, to delete: `dev`, `staging`, `fix/release-build-shared-packages`, `fix/gateway-jwt-signing-policy`,
`claude/festive-gates-qr4fjb`, `claude/compassionate-ritchie-xjucji`,
`claude/session-cshk-01haef9pxgq29rv6do6nidogfhsu3ariaqnyueemduxyxfkb-mhv1ux`,
`claude/session-cshk-01haef9r95-4lqbve`, `lovable/lovable-cloud-auth`, `backup/platform-ui-snapshot-2026-11-05`,
`preserve/integration-candidate-20261105-1f766d8`, `feat/marketing-template-pro-refinement`,
`chore/prod-wrangler-account-bindings`, `docs/weekly-canon-maintenance-2026-10-19`, `nav-phase-b-clean`. Nothing
deploys from `dev` or `staging`: CircleCI releases from `main` only.

Superseded, to tag and then delete: `feat/clerk-mcp-resource-oauth-20261124`, `nav-phase-b-implementation`,
`cursor/extract-surfaces-df70`, `cursor/surfaces-snapshot-df70`, `revert/marketing-canon-rollback`,
`archive/cloudflare-event-driven-scoped-builds-20261013`, `replit/spineworkspace-import`.

```bash
git fetch origin --prune
for b in feat/clerk-mcp-resource-oauth-20261124 nav-phase-b-implementation cursor/extract-surfaces-df70 cursor/surfaces-snapshot-df70 revert/marketing-canon-rollback archive/cloudflare-event-driven-scoped-builds-20261013 replit/spineworkspace-import; do git tag "archive/2026-11-26/$b" "origin/$b"; done
git push origin --tags
git push origin --delete dev staging fix/release-build-shared-packages fix/gateway-jwt-signing-policy claude/festive-gates-qr4fjb claude/compassionate-ritchie-xjucji claude/session-cshk-01haef9pxgq29rv6do6nidogfhsu3ariaqnyueemduxyxfkb-mhv1ux claude/session-cshk-01haef9r95-4lqbve lovable/lovable-cloud-auth backup/platform-ui-snapshot-2026-11-05 preserve/integration-candidate-20261105-1f766d8 feat/marketing-template-pro-refinement chore/prod-wrangler-account-bindings docs/weekly-canon-maintenance-2026-10-19 nav-phase-b-clean feat/clerk-mcp-resource-oauth-20261124 nav-phase-b-implementation cursor/extract-surfaces-df70 cursor/surfaces-snapshot-df70 revert/marketing-canon-rollback archive/cloudflare-event-driven-scoped-builds-20261013 replit/spineworkspace-import
```

## Kept

`continuity/sessions`: shared session memory with its own history. It never merges.

## Rules from here

- Every agent pushes only to its own branch and opens a pull request into `main`.
- A tool's workspace export (Replit, Lovable, Figma Make) is harvested by asset type, never pushed wholesale.
- A branch is deleted once its pull request merges or closes.
