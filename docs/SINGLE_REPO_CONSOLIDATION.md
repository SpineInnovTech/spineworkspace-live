# Single Repo Consolidation — integratewise-live

**Status:** `integratewise-live` is the only active engineering and production codebase.

This document defines how legacy material is handled so the repo stays understandable and we do not recreate parallel sources of truth.

## Policy

- Build, ship, and document current behavior only in `integratewise-live`.
- Treat `integratewise-ai-workspace-temp` and `integratewise-brainstroming` as extraction sources only.
- Treat `glowing-pancake-main` as retired into `apps/dev-portal`.
- Treat `integratewise-knowledge-bank` as retired into `packages/knowledge-bank-ui`.
- Track retirement status and deletion gates in [LEGACY_REPO_RETIREMENT.md](LEGACY_REPO_RETIREMENT.md).

## Canonical Owners In Live

| Legacy source                     | Canonical owner in live                                            | Notes                                                                     |
| --------------------------------- | ------------------------------------------------------------------ | ------------------------------------------------------------------------- |
| `glowing-pancake-main`            | `apps/dev-portal`                                                  | Optional internal ops portal, MCP docs, Python Intelligence support files |
| `integratewise-knowledge-bank`    | `packages/knowledge-bank-ui`                                       | Standalone Knowledge UI package and contracts                             |
| `integratewise-brainstroming`     | `apps/web`, `services/*`, `packages/*`, `docs/*`                   | Extract ideas selectively; do not preserve repo-level parity              |
| `integratewise-ai-workspace-temp` | `apps/web`, `services/*`, `sql-migrations/`, `supabase/`, `docs/*` | Specs and SQL references only; direct code import is disallowed           |

## Migration Rules

1. Read the legacy implementation only to extract a capability, schema idea, or doc insight that still fits the live architecture.
2. Reimplement or adapt it inside live packages, services, apps, or docs.
3. Record the canonical destination in [LEGACY_REPO_RETIREMENT.md](LEGACY_REPO_RETIREMENT.md).
4. Do not send day-to-day engineering work back to sibling repos for current truth.
5. Do not bulk-copy Next.js app structure, conflicted config, or outdated runtime assumptions into the live stack.

## What Counts As Current Truth

- Runtime ownership: `apps/web`, `services/*`, `packages/*`, `sql-migrations/`, `supabase/`
- Product and architecture: `docs/architecture/*`, `docs/TECHNICAL_DOCUMENT.md`, `docs/API_ROUTES.md`, `docs/INFRASTRUCTURE_MAP.md`
- Operational truth: `docs/WEBHOOKS_AND_SLACK_APP.md`, `docs/SECRETS_STORE_SETUP.md`, `docs/BEST_PRACTICES_*`
- Ops portal truth: `apps/dev-portal/*`

## What Counts As Historical Only

- Repo-to-repo audits, excavation reports, and standards comparisons
- Work logs under `docs/New Folder With Items/`
- Archived legacy workspace docs under `docs/archive/legacy-workspace/`

These can inform decisions, but they should never override live code or live-owned docs.

## Verification Gates

Before declaring a legacy source retired:

1. The kept capability has a canonical destination in this repo.
2. No active doc tells engineers to use the sibling repo for operational truth.
3. No runtime code in `integratewise-live` depends on sibling repo paths.
4. The retirement matrix shows whether the source is reconciled, still extraction-only, or safe to delete after cutover.

## References

- [LEGACY_REPO_RETIREMENT.md](LEGACY_REPO_RETIREMENT.md)
- [REPO_STRUCTURE.md](REPO_STRUCTURE.md)
- [KNOWLEDGE_UI_IMPLEMENTATION.md](KNOWLEDGE_UI_IMPLEMENTATION.md)
- [DEV_PORTAL_AND_GLOWING_PANCAKE.md](DEV_PORTAL_AND_GLOWING_PANCAKE.md)
