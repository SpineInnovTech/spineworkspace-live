# HubSpot nonproduction runtime on PR #794

The existing Nango Production connection uses the workspace integration key `hubspot`. The personal company grant path requires a dedicated integration and versioned owner tags. The Loader smoke test used the workspace path and synthetic broker and provider responses.

Read-only checks on `spineworkspace-spine-test` matched all seven objects from migrations `031` and `033` and confirmed the columns needed for workspace admission and company intake. The database contained zero HubSpot workspace bindings, personal intents and company grants. The `entity_spine` table that the personal prepare, approve and resume routes read was absent.

The Loader smoke test used a Wrangler dry-run bundle with the service's compatibility settings. A local workerd process used a disposable D1 database initialized from the hosted test schema definitions. It rejected a bad webhook signature and a mismatched broker identity. Replay kept one workspace binding and one connector projection. The binding stored both company scopes from HubSpot's raw token response. A request from a different workspace received `403`, and the authorized workspace queued one synthetic company. All outbound requests in the smoke test went to fixtures.

The Gateway, Connector and Loader integration suites passed 36 tests. The revenue connector suite passed seven tests. The personal fixture verified intake, Govern approval, a separate provider readback and the same Work ID. The lint task passed with existing connector warnings. Loader's typecheck passed with declaration emit and composite mode disabled, while the project-default check reported Hono declaration portability errors in untouched handlers.

The hosted test database was read-only during verification. Work resumption was exercised in the cross-service fixture. Hosted execution requires an admitted test workspace binding and a nonproduction runtime. The current legacy workspace connector path supports intake, while the personal fixture covers the governed company update.
