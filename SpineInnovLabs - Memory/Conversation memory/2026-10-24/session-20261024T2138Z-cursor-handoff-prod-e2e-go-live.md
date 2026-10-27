# Cursor handoff — Prod E2E go-live (GStack)

**When:** 2026-10-24
**Branch:** `feat/marketing-product-site-domain-doors` (WIP; not promotion-ready as-is)
**Goal:** GStack plan — external login → Workbench; **first projection = account-success** (not “first host”).

## Done

- Scope lock + evidence: `docs/evidence/2026-10-24/prod-external-workbench-go-live.md`
- Prod live probes: gateway health 200; `app` + `onboarding` login 200; `auth` login 404; unauth work route 307 → login
- Local T5: spine-schema 180 tests; web projection vitest 8/8; web typecheck clean
- Operator script: `scripts/uat/prod-gate-a-projection-smoke.ts` (`--confirm-prod` + `UAT_BEARER`)
- CHANGELOG + goals checklist cross-link

## Not proven (open)

- Gate A: authenticated prod API smoke + browser onboarding → Account Success projection
- Gate B: TEST dry-run + DEMO seed (runner could not resolve `gateway.test` from agent env)
- Prod deploy / promotion train execution (founder gate; PR #665 open)
- Neon migration 107 on prod
- IronBee browser QA (MCP not enabled in session)

## Next agent / founder

1. On machine with TEST DNS + vault: run `run-dry-run-with-descope-otp.ts` for `new` + `demo` personas.
2. Fresh Descope user on prod: `prod-gate-a-projection-smoke.ts --confirm-prod`, then IronBee login → `/workspace/work/account-success/accounts`.
3. Land workbench recovery (#665) → dev → staging → main → deploy web/gateway with evidence update.

## Files touched

- `docs/evidence/2026-10-24/prod-external-workbench-go-live.md` (new)
- `scripts/uat/prod-gate-a-projection-smoke.ts` (new)
- `docs/CHANGELOG.md`
- `docs/evidence/2026-10-24/goals-go-live-checklist.md`

**I have read the Spine InnovTech constitutional documents.**
