# Personal continuity consent controls

The Platform account page at `/account#host-consent` reads and revokes the signed-in principal’s existing **organization-wide host continuity consent**. This is the retained Tenants `host_consent_records` ledger; no second grant authority or workspace scope was introduced. A selected workspace is a current-session guard and must still belong to the active organization.

## Retained owner path

Browser → Platform BFF `/api/v1/access-grants` → verified Gateway `/api/v1/access/grants` → private Tenants `/internal/access-grants`. GET lists at most 100 latest client decisions, or independently reads the exact original grant by ID. POST `/{id}/revoke` takes only `{requestKey: UUID}`. Each hop validates scope; mutations require a same-origin browser request with JSON, bounded input, and fresh request-bound Gateway assertion. Tenants rechecks active organization, membership and workspace and permits only the exact principal’s current effective grant to change.

Revocation and its audit write share one atomic D1 batch. Duplicate requests use the same deterministic receipt identity and cannot revoke a subsequently issued replacement grant. A lost acknowledgement stays unconfirmed until retry and readback. The browser first shows an organization-wide scope-impact review; cancel sends no mutation. Confirmation rechecks the exact current decision before submitting, and workspace or decision changes invalidate the review. The browser shows completion only after a separate GET confirms the original grant is revoked, no newer active client decision is present, and the current list agrees with that revocation. Denied or unavailable refreshes hide previous records; switching organization, workspace or viewer clears the previous state.

Existing `/v1/consent` and `/v1/continuity/decide` use the same deterministic latest-decision ordering. Actual local SQLite tests prove that active continuity access becomes approval-required after revocation, including same-millisecond grant/denial ordering. They also cover ownership, member removal at mutation and replay boundaries, audit rollback, duplicate commands, lost acknowledgements and replacement-grant races.

## Entry compatibility and boundaries

The old One Access Console `/grants` and `/connections` pages no longer show sample access or simulate mutations. They require a configured `PLATFORM_APP_URL` and delegate to `/account#host-consent` and `/integrate`; only HTTPS is accepted except local loopback outside production. Missing configuration displays an unavailable state.

The Web consent entry can preserve a bounded `returnTo` Console page so a person returns to the same Work query after reviewing access. Return parameters never supply client, scope, tenant or actor authority.

These controls do **not** revoke provider credentials, Nango connections, MCP OAuth access/refresh tokens, or other-device sessions. Provider access remains in Integrations; actual MCP OAuth requests remain with the existing MCP authorization service and its registry/PKCE flow. Other legacy One Access prototype routes are not promoted by this change.

## Verification boundary

Evidence is local: actual SQLite migrations/owner logic, signed request assertions, Gateway/BFF/DOM tests and TypeScript checks. No production mutation, OAuth provider request, paid CI, deployment or live authorization is implied. No new migration is required; retained Tenants migrations 0013 and 0014 plus the current membership schema are prerequisites in any deployed environment.
