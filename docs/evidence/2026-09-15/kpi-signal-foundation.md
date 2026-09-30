# Evidence — 2026-09-15 — KPI Signal Foundation

Backs `docs/CHANGELOG.md` entry `2026-09-15 — KPI Signal Foundation`.
Trace: `SPINE-KPI → SPINE-SIG → SPINE-WORK → SPINE-UI`.

## Test evidence

| Check                              | Command                                                                               | Result                                                |
| ---------------------------------- | ------------------------------------------------------------------------------------- | ----------------------------------------------------- |
| KPI evaluator + policy             | `pnpm --filter @spineworkspace/spine-schema exec vitest run src/kpi-evaluator.test.ts` | 23/23 pass                                            |
| Pipeline canonical writers + chain | `pnpm --filter ./services/pipeline exec vitest run src/canonical/`                    | 62/62 pass                                            |
| Signals typecheck                  | `pnpm --filter ./services/signals exec tsc --noEmit`                                  | clean                                                 |
| Web typecheck                      | `pnpm --filter ./apps/web exec tsc --noEmit`                                          | clean                                                 |
| Spine typecheck                    | `pnpm --filter ./services/spine exec tsc --noEmit`                                    | clean                                                 |
| Pipeline typecheck                 | `pnpm --filter ./services/pipeline exec tsc --noEmit`                                 | 21 pre-existing errors; 0 new (verified against HEAD) |
| Architecture gate                  | `node scripts/check-architecture-boundaries.mjs --strict`                             | 22/22 pass                                            |

## Negative coverage (proven non-behavior)

- Stale-quality "healthy" evidence produces no `resolution` — a signal cannot
  be closed on old data.
- Resolving a nonexistent `signal_id` returns `resolved: false` and inserts
  no row — update-only, no phantom records.
- `mode: "resolve"` without a trusted service identity or resolver role
  returns 403 — a Workbench-side caller cannot close a condition.
- Completing linked Work does not change signal status — the condition
  persists until re-evaluated evidence says otherwise.
- Chain updates (`linkSignalToWork`, `markChainVerified`) are tenant-scoped —
  `WHERE signal_id AND tenant_id`.

## History audit

- `scripts/audit-commit-proof.mjs` over 1965 commits:
  0 proof blocks · 77 verification claims · 227 test-touching ·
  466 docs-only · 1195 no-evidence.
- Artifacts: `docs/canonical/commit-proof-audit-2026-09-15.{json,md}`.

## Unproven at this checkpoint

- No live runtime traffic has exercised the trigger → evaluate → signal →
  work path (no deployment performed).
- `assembleEntityKpiContext` is record-scoped, not account-scoped.
- No render-matrix/screenshot evidence for `AccountAttentionPanel`.
