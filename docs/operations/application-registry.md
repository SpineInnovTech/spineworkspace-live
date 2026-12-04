# Application Registry

`config/applications/` holds one JSON record per registered application: OAuth apps, API apps, service
accounts, machine identities, webhook registrations and host applications. Shape: `schema.json`.
Checks: `scripts/applications/validate-registry.mjs` (`pnpm check:applications`).

## The rule that shapes the contract

Registration, credential availability, authorization, tenant binding and operational verification are
**five independent facts**. A record may state any one of them without implying the others, and the
validator refuses the specific ways they get conflated:

| Conflation                                                         | Refused because                                                                         |
| ------------------------------------------------------------------ | --------------------------------------------------------------------------------------- |
| `lifecycle.state: active` with `verification.status: not_verified` | Being switched on is not being proven to work                                           |
| `verification.status: invoked` without `evidenceRef`               | An invocation claim needs an artifact behind it                                         |
| `bindings[].status: bound` without `evidenceRef`                   | A binding without evidence is an assertion                                              |
| Active, customer-facing, no bindings at all                        | A customer audience requires a binding record to exist                                  |
| `environment: dev` with `customer_zero` or `external`              | Development credentials must not reach customer tenants                                 |
| A credential value in `authentication.secretRef`                   | Only references are allowed: `infisical://`, `vault://`, `keychain://`, `secret-ref://` |

Git holds the registration, client identifiers where they are not secret, scopes, redirect URIs and
secret _references_. It never holds a client secret, private key, access token or refresh token.

## Current state

**Zero records.** No provider-side application registration has been verified in this repository, so
the registry is empty and the validator reports `0 record(s) valid`. That is the honest count, not a
gap to fill with placeholders.

## Bitbucket registration — the correction that matters

App Passwords are deprecated by Atlassian with a June 2026 disablement date, so this repository must not
create one. The supported paths are OAuth 2.0 consumers, scoped API tokens, or repository access
tokens. Two further rules apply to whatever is created:

- Separate read-only inspection from deployment authority. The `pipeline` scope allows inspecting
  pipeline state; triggering a run needs `pipeline:write`.
- Atlassian ships a Bitbucket Cloud MCP surface inside Agentic Pipelines using short-lived,
  repository-scoped OAuth tokens. Evaluate it before implementing an equivalent server here.

## What is blocked, and exactly what unblocks it

| Item                                     | Provider                  | Registration needed                                         | Scopes                                                                                                           | Secret reference                                              | Human step                                              |
| ---------------------------------------- | ------------------------- | ----------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------- | ------------------------------------------------------- |
| Bitbucket source + Pipelines integration | Atlassian Bitbucket Cloud | OAuth consumer (or scoped API token) owned by the workspace | `repository:read` for inspection; `repository:write` and `pipeline:write` only for the operations that need them | `infisical://iw-providers/prod/BITBUCKET_CLIENT_SECRET`       | Workspace admin approves the consumer and grants access |
| Clerk identity administration            | Clerk                     | Backend application for the tenant                          | organisation read, membership read                                                                               | `infisical://iw-providers/prod/CLERK_SECRET_KEY`              | Clerk instance admin authorises the application         |
| Linear / Jira                            | Atlassian, Linear         | OAuth app per provider                                      | issue read/write                                                                                                 | `infisical://iw-providers/prod/<PROVIDER>_CLIENT_SECRET`      | Provider admin installs the app                         |
| Grafana                                  | Grafana                   | Service account                                             | viewer                                                                                                           | `infisical://iw-providers/prod/GRAFANA_SERVICE_ACCOUNT_TOKEN` | Grafana org admin issues the service account            |

Each of these lands as a record at `lifecycle.state: registered` with
`verification.status: not_verified`. Promotion to `authorized`, `bound` and `invoked` happens only when
the corresponding evidence exists.

## Adding a record

1. Create `config/applications/<id>.json` following `schema.json`.
2. Run `pnpm check:applications`; fix every `✗` line.
3. Add the record to the same commit as the evidence it relies on, or leave `verification.status` at
   `not_verified` and say so in the commit's `Boundary:`.
