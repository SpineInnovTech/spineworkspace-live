# Spine business-context read path (mock gateway)

**Date:** 2026-10-03  
**Branch:** `cursor/workbench-route-parity-a59a`  
**Profile:** Development Environment / Customer Zero local

## Scope

Prove the Workbench read chain:

`Tasks UI` → `GET /api/spine/business-context?mine=true` → `GET /api/v1/spine/{kpis,signals,work}` on gateway → normalized canonical envelopes in JSON.

Uses `.cursor/mock-gateway.mjs` canonical-shaped rows — **not** live Neon Hyperdrive rows.

## Change

- Mock gateway adds `/api/v1/spine/kpis`, `/api/v1/spine/signals`, `/api/v1/spine/work` (optional `Authorization: Bearer denied-token` → 403).
- `business-context` route uses `bearerFromRequestHeaders` for gateway forwards.
- Vitest integration tests for mine=true, 403 propagation, unknown domain fail-closed.
- Playwright suite 09: Home, Tasks, My Work, Queue, Notifications render spine rows; Tasks/My Work/Queue/Notifications surface mock gateway 403 as denied UI.
- My Work: 401/403 no longer misclassified as unavailable (second `then` no longer clears `denied`).
- Vitest: queue/notifications 403 → denied copy (not unavailable).
- `scripts/check-governed-wiring-bindings.mjs` — gateway `GOVERN`+`HERMES`, intelligence `CAPABILITY_GOVERN`+`HERMES` declared in wrangler (deploy runtime still unproven).

## Proof

```text
pnpm --filter ./apps/web exec vitest run app/api/spine/business-context/route.integration.test.ts — 3/3 pass

curl http://127.0.0.1:8786/api/v1/spine/work?mine=true — 2 canonical work rows

POST :3001/api/onboarding/state + GET :3001/api/spine/business-context?mine=true — source=spine, work[0].name=Confirm renewal owner

pnpm --filter ./apps/web exec vitest run components/workbenches/queue-notifications-read.test.tsx — 2/2 pass

node scripts/check-governed-wiring-bindings.mjs — OK gateway + intelligence bindings

BASE_URL=http://127.0.0.1:3001 npx playwright test suites/09-spine-business-context.ui.ts — 9/9 pass
```

## Boundary

- Live Neon tenant-scoped rows and signed Descope `iw_session` against deployed gateway/spine remain unproven.
- Ledger production surface rows stay **BLOCKED** until Hyperdrive read + authorized prod session evidence exists.
