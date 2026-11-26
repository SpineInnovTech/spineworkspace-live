# Platform Console — production / preview D/V runbook

Date: 2026-11-25 · Trace: SPINE-OPS, SPINE-AUTH

**Purpose:** Steps when Vercel preview or production Console hosts are reachable. Does not replace the **L-level** loopback path in [platform-console-local-demo-path.md](./platform-console-local-demo-path.md).

## Preconditions

- Deployed `apps/platform` (preview or production) with `IW_GATEWAY_URL` / `GATEWAY_URL` pointing at a live Gateway for the target tenant.
- Admin user with One Access session (not the loopback fixture JWT).
- Govern bindings satisfied for matrix PL-08 when testing Govern read paths.

## Manual browser D/V (any entitled admin workspace)

1. Sign in at the Console login host (`ONE_ACCESS_LOGIN_URL` / platform login flow).
2. Confirm scope chip shows the intended tenant + workspace (not fixture `tenant-demo` unless that is the target).
3. Walk the journey in [platform-console-local-demo-path.md](./platform-console-local-demo-path.md) steps 1–6 on the **hosted** base URL.
4. Capture screenshots or short recording; store under `docs/evidence/YYYY-MM-DD/` (redaction-first — no tokens).

## Optional hosted Playwright (future)

When a stable preview URL and signed-in storage state exist:

```bash
export PLATFORM_BASE_URL="https://<preview-host>"
# export PLAYWRIGHT_CONSOLE_STORAGE_STATE=path/to/storage.json  # from prior manual sign-in export
pnpm exec playwright test --config tests/playwright/platform-console.config.ts
```

Today the default config always starts mock `:8786` + loopback `:3002`. Hosted D/V remains **manual** until a separate config ships.

## Failure triage

| Symptom | Likely cause |
| --- | --- |
| Govern panels empty / unavailable | PL-08 bindings or Gateway 503 on `governance-console/*` |
| KPI strip stuck on fixture copy | Board overview not bound or session scope 409 |
| 401 on all routes | Session cookie not established; repeat One Access handoff |

## Status vocabulary

Hosted readback = **D** when Gateway responses are read back in the browser with a real session. **V** requires founder-approved production tenant + rollback notes per release policy.