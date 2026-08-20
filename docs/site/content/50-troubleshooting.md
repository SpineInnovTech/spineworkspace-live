# Troubleshooting

| Symptom | Cause | Fix |
|---|---|---|
| `code 10021` on deploy | Token lacks Secrets Store: Edit | Create token with `Account→Secrets Store: Edit`; update `.env.local` + `SecretStore` file |
| `hermes-test` degraded | Missing `SERVICE_SECRET` in test env | Expected — prod has bindings at `services/hermes/wrangler.toml:146-224` |
| `site/content/*.md` missing → mkdocs fails | 15 nav targets not generated | This release adds `00-` through `52-` + `14a-` |
| `AGENTS.md` authority `INTEGRATEWISE_ARCHITECTURE.md` missing | Manual v1.1 not yet copied to `docs/architecture/` | Now at `docs/architecture/14A_ADAPTIVE_SPINE_EXPANSION_ALGORITHM.md` + Manual v1.1 |
| D1→Neon write goes to wrong plane | R12 boundary missing | Enforce `validateBoundaryGuard()` in `services/pipeline/src/canonical/canonical-writer.ts:1094` |
| Stale fields shown as deleted | Misinterpreting `STALE`/`degraded` | 14A Stage 16: never treat hidden fields as deleted; show provenance & freshness |
| Twin proposes without approval | Governance bypass | Governance is hard gate — `allowed` vs `approval_required` vs `blocked` must be evaluated before Hermes |

## Useful Commands

```bash
pnpm release:check
pnpm check:architecture --strict
pnpm typecheck
pnpm test
pnpm --filter @integratewise/adaptive-spine typecheck
pnpm --filter @integratewise/context typecheck
```
