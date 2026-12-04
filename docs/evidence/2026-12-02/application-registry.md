# Application Registry — contract and current count

Date: 2026-12-02
Status: In progress
Trace: SPINE-AUTH

`config/applications/` now carries a schema and a dependency-free validator
(`pnpm check:applications`) for OAuth apps, API apps, service accounts, machine identities, webhook
registrations and host applications. Nine tests cover the conflations the validator refuses:
active-without-verification, invoked-without-evidence, bound-without-evidence, customer-facing without
a binding, dev environment reaching customer profiles, credential values in `secretRef`, duplicate ids.

**Records: zero.** No provider-side application registration has been verified here, so the registry is
empty and the validator reports `0 record(s) valid`. Bitbucket App Passwords are not an option — Atlassian
deprecates them with a June 2026 disablement date — so the integration waits on an OAuth consumer or
scoped API token owned by the workspace, with `pipeline` for inspection and `pipeline:write` only where a
run must be triggered.

Contract and blocked-item table: [application registry](../../operations/application-registry.md).

No credential was read, no application registered, and no integration called.
