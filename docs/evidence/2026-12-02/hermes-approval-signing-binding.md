# Hermes approval signing — bound, and healthy

Date: 2026-12-02
Status: Proven locally (runtime health), Blocked (governed execution end-to-end)
Trace: SPINE-EXEC

## What was wrong

`spineworkspace-hermes` held exactly one secret — `SERVICE_SECRET`. Its source reads
`APPROVAL_SIGNING_SECRET` to verify execution authority, so `/health` answered
`status: "degraded"` with `missing_bindings: ["APPROVAL_SIGNING_SECRET"]`, and `POST /execute` returned
`503 governance_unavailable` before checking any authority.

## What was done

The value was already in the Infisical `prod` vault. It was piped from the vault into the Worker with
`wrangler secret put APPROVAL_SIGNING_SECRET -c services/hermes/wrangler.toml --env prod`; the value was
never printed, echoed or written to disk.

## Observed result

Secret inventory for `spineworkspace-hermes` after the write (names only, Cloudflare never returns
values): `APPROVAL_SIGNING_SECRET` (secret_text), `SERVICE_SECRET`.

Live health, `GET https://spineworkspace-hermes.nirmpapri.workers.dev/health`:

```json
{
  "service": "hermes",
  "version": "2.0.0",
  "status": "healthy",
  "missing_bindings": [],
  "timestamp": "2026-12-02T11:06:49.440Z"
}
```

Before the binding the same endpoint reported `degraded` with the missing binding listed. The
`status` and `missing_bindings` transition is the evidence; it is the Worker's own contract, not an
inference.

## What this does not prove

- No governed execution was run. `POST /execute` now passes its precondition check, but an authorized
  execution needs a Governance decision, an approval token and a connected capability — none of which
  exist yet in an authenticated session.
- Provider readback and reconciliation are untouched.
- The secret binding is verified by name and by the health contract, not by a signature round-trip.

## Note on the earlier OAuth finding

A `401 invalid_token` from the MCP endpoint does **not** establish that the deployed
`OAUTH_HS256_SECRET` differs from the vault copy. That remains a hypothesis; the supported OAuth
authorization journey is the way to settle it. No signing secret was replaced here.
