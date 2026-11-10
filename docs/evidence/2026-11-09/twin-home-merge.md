# Twin Home merge closure — PR #794

Merge `099189ff07502fc229c88d9e97b39d3df699612e` into the existing PR #794
parent `5e03b92364c9150c93f0e2779c1ca7eee2c68e67` without replacing either
branch's intended behavior.

The combined Home preserves authorized business-record selection, server-returned
context freshness, exact HubSpot Work readback links, and the incoming unified
objective/history/inspection layout. The rail opens this same Home; it does not
create a second composer or session store. Operator Control Board remains separate.

History is scoped by tenant, principal and workspace at the ledger boundary and
again before presentation. Cursor pagination uses the existing scoped ledger API.
Unknown POST outcomes are not retried automatically. Evidence text stays within
the server's 4,000-character bound. No database URL means request-scoped ephemeral
history, which the UI reports explicitly.

Verification on the combined source:

- 21 Platform Vitest files, **141 tests passed**.
- Native Node 22 Twin suites, **42 checks passed**, including cross-workspace
  exclusion, scoped ledger calls, pagination, record selection and uncertain outcomes.
- Platform typecheck and Next.js production build passed.
- Changed Twin TypeScript ESLint and whitespace checks passed.
- `apps/platform` now exposes the same suites through its standard `test` command.

This is source/build/fixture evidence. No signed-in live browser, real model
execution, provider action or production deployment is established by this merge.
The following SDK integration increment records its separate nonproduction
activation and frontend-contract proof in `cs-tam-platform-integration.md`.
