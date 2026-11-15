# Go-live gate and acceptance defects

Date: 2026-10-28. Base: `6c8d0813e` on dev. Status: **Proven locally** for the checks below. Not deployed. Not a live journey.

## Why the promotion gate is red

- PR #693 job `f66f949f-e89b-4b8b-a533-31e68a2554f1` ended `timed_out` on step "Install dependencies (frozen)" between 10:16 and 10:27 UTC. The install step had no `no_output_timeout`.
- PR #696 job `6bf8e501-a725-49ed-b03a-6b2a26786e55` passed that install, then failed step "Runtime identity and continuity (hard gate)" with exit 2. The only TypeScript error in that log is `services/gateway/src/gateway.test.ts:112` (`workspace` possibly undefined). The same line is on `6c8d0813e`.

## Source repairs

- `POST /signals` completes or rejects the envelope before Pipeline and `SIGNAL_QUEUE`. Missing `source_service` or a non-object `event_data` returns 400. A missing id is generated.
- A connector-sync admission whose delivery is `sent` and whose KV status is gone is delivered again under the same job id.
- `wrangler.external-users.toml` no longer declares `app.spineworkspace.com`, `api.spineworkspace.com`, `mcp.spineworkspace.com`, or `*.spineworkspace.com/*`.
- The frozen install step sets `no_output_timeout: 20m`.

## Checks actually run

- `vitest run --config services/signals/vitest.config.mts src/authority.integration.test.ts` — 39 passed.
- `vitest run services/connector-sync/src/initial-data.integration.test.ts` — 5 passed.
- `circleci config validate .circleci/config.yml` — valid.
- A worktree `tsc --noEmit` in `services/gateway` did not resolve workspace packages, so it is not claimed as a clean gateway typecheck. `gateway.test.ts` was absent from that error list.

## Not proven

Descope sign-in, ChatGPT consent, provider execution and readback, return/resume, Marketing/Web host cutover, and a green CircleCI gate on `dev`. No production resource was changed.
