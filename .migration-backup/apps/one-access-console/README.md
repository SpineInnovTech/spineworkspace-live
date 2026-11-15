# One Access Console entry compatibility

`/grants` and `/connections` delegate to the authenticated Platform Console. Configure `PLATFORM_APP_URL` as an HTTPS origin (HTTP loopback is permitted only outside production). Missing or invalid configuration displays an unavailable state, never sample grants or a successful mutation.

- `/grants` opens `/account#host-consent`: current organization-wide continuity consent owned by Tenants, with durable revocation and independent readback.
- `/connections` opens `/integrate`: current provider connection controls.
- Actual MCP OAuth authorization remains with the MCP authorization service and its existing request/PKCE flow. Continuity consent is not an OAuth token inventory or token revocation control.

Other routes in this legacy app retain prototype content and are not the production access authority. They are outside this bounded retirement; use the Platform Console for supported workflows.

Local validation: `pnpm --filter @spineworkspace/one-access-console test` and `pnpm --filter @spineworkspace/one-access-console typecheck`.
