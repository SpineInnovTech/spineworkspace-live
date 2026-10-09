# Deployment access recovery preparation

The cloud task had working GitHub read/push access, no callable Cloudflare or Neon
tools, and an unauthenticated prescribed Wrangler identity check. Infisical's MCP
authentication variables were absent. The default vault host also returned a proxy
CONNECT denial before its destination was added to the environment draft.

Installed `@infisical/mcp@0.0.24` outside the checkout through npm with normal
integrity/TLS verification. Saved secure authentication requirements for
`INFISICAL_TOKEN`, non-secret access-token/host settings and the `app.infisical.com`
destination. No credential values were supplied, inspected or committed.

The retained diagnostic is now `scripts/check-infisical-access.mjs`, with setup
instructions in `docs/operations/deployment-access-recovery.md`. It restricts the
MCP tool set, masks secret values and emits only status metadata. Checks cover
syntax, actual SDK module resolution and missing/invalid authentication handling.
The missing-authentication path reports only variable names and exits 2.

Boundary: this is a committed recovery path, not repaired live authentication.
Secure value entry and environment application/publication require the platform
workflow. Authenticated MCP calls, vault identity, Cloudflare/Neon operations and
live deployment remain unverified. No deployment or credential rotation occurred.

Rollback: revert the source commit to remove the diagnostic. Environment draft
requirements are separate platform state; remove them through environment settings
if this path is abandoned, without deleting or rotating existing vault credentials.
