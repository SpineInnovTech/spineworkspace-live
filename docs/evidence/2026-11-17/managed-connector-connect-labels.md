# Managed connector catalog: domains and connect methods — 2026-11-17

The Platform Connect catalog groups the 100 managed connectors by business domain and states
how each one connects through Composio (ADR-2026-11-15-01). Connect opens the Integration
Manager's Composio flow; the catalog no longer marks a connector as connected in local state.

| Connect method                                   | Connectors | Card                                           |
| ------------------------------------------------ | ---------: | ---------------------------------------------- |
| One-click sign-in (Composio-managed auth config) |         49 | Connect → `/integrate?view=apps&app=<toolkit>` |
| Uses your own API key (Composio user credential) |         21 | Connect → `/integrate?view=apps&app=<toolkit>` |
| Not available yet (no provisioned toolkit)       |         30 | Connect disabled                               |

`packages/connectors/src/managed-connect.ts` mirrors `COMPOSIO_TOOLKITS` (generated
2026-11-15T02:51:56Z). Ids map to toolkit slugs exactly, plus nine spelling aliases.
`zoho`, `snowflake_basic` and `workday_raas` are different or narrower toolkits than Zoho CRM,
Snowflake and Workday, so they are not mapped.

## What was checked

Baseline `dev` at `2f9f1f1f`.

- `pnpm --filter @spineworkspace/connectors exec vitest run` — 11 files, 94 passed, including
  `src/managed-connect.test.ts`: every managed id is classified once and matches the generated
  toolkit list, and every alias resolves to an existing toolkit.
- `pnpm --filter @spineworkspace/connectors exec tsc --noEmit -p tsconfig.json` — passed.
- `pnpm --filter @spineworkspace/platform exec vitest run --config vitest.config.mts lib/managed-connectors.test.ts components/network/network-catalog.test.tsx`
  — 7 passed: domain filter ("CRM & Sales (11)", no "Other"), method labels, Connect links for
  Salesforce and Pipedrive, disabled Connect for Shopify, and the "Not available yet" filter.
- Full platform `vitest run --config vitest.config.mts` — 49 failed files and 79 passed files
  both before and after the change (same files; each failing file stops on an unbuilt
  `@spineworkspace/contracts` or `@spineworkspace/sdk` import in this partial install).
  Tests passed rose from 462 to 466.
- Platform `tsc --noEmit` — the same 213 errors before and after; none in changed files.
- ESLint on changed files: `network-catalog.tsx` keeps two existing unused declarations
  (`categories`, `ConnectorStateCard`); the two unused-expression errors from the old local
  toggle are gone. Prettier passes on new files and changed hunks. `git diff --check` is clean.

## What this does not prove

- The signed-in Console was not opened in a browser.
- The Composio broker is source-wired but not published. Until it is, Connect reaches the
  Integration Manager, which reports the broker as unavailable rather than connecting.
- Tiers come from the generated snapshot; the broker still checks each auth config at runtime.
- The Manage tab still lists seeded connectors as connected (18) or degraded (2). It is not
  changed here.
