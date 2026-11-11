# Signup membership and plan compatibility — PR 800 review repair

This proof is local, with fixture identities and SQLite only. It applies after `f455164cf`; no hosted schema, provider connection, customer data or serving application was changed.

## Failures reproduced

- The real Gateway/Types membership generator produces `mem:<tenant>:<principal>`. The Console encoded that value, but its BFF, Gateway adapter and Tenants owner accepted only word/hyphen identifiers. Updating the mounted JWT/SQLite regression to use the production generator reproduced HTTP 404 on a valid role decision.
- Gateway signup stores plan `free`; Tenants usage rejected it with HTTP 503. A second regression proved tenant context still exposed an unrecognized plan instead of failing closed. Both failed before source repair.

## Repair

- All three domain-role boundaries accept canonical colon-separated IDs. Next route parameters are validated as decoded IDs, then encoded for forwarding. Gateway and Tenants accept only safe identifier characters and the colon escape, decode exactly once, bind the signed owner path to the encoded form and validate acknowledgement IDs against the decoded membership. Encoded slash, backslash, query, fragment, control character, malformed/double escape and oversized IDs are rejected.
- Tenants resolves the persisted `free` alias to its existing `personal` entry tier for usage/context and SSO entitlement. It keeps the stored row unchanged, preserves the one-user limit, denies paid SSO and refuses unknown plan values. No pricing, paid entitlement or schema is changed.

## Verification

- Existing baseline: Gateway domain 5; Tenants affected owner tests 144; Console BFF 3 passed.
- Regressions before repair: mounted canonical-ID role write failed404; free usage failed503; unknown context improperly succeeded200.
- Final Gateway domain tests: **14 passed**, including real signed JWT and mounted Gateway→Tenants SQLite grant/revocation/readback.
- Full Tenants suite: **338 passed**. Console BFF route: **12 passed**.
- [Browser receipt](review-compatibility-browser.json): **7 groups**, no browser errors or external requests. Actual Console/BFF→Gateway adapter→Tenants owner exercised canonical encoded membership IDs, grant/downgrade/revoke, reload, stale review and lost-readback recovery. Browser identity remains synthetic, not hosted sign-in proof.
- Tenants and Platform typechecks and owned-file lint passed. Combined final candidate lint/types/CI are recorded separately.

Remaining domain-record provenance and unbound executable-plan restrictions remain documented in the domain and approval evidence; valid membership IDs do not grant wider execution authority.
