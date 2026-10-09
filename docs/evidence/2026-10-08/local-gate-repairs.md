# Evidence — local CI-gate repairs (2026-10-08)

Redaction-first. Reproduces the CircleCI `gate` job locally because the org's CircleCI credits are exhausted (GitHub Actions unusable since 2026-07-22 — see `.circleci/config.yml` header). Commit under test: branch head with the identity-trust + membership commits.

## Hard gates — all green

| Gate | Result |
| --- | --- |
| deployment-policy tests + check | pass |
| external-hosting tests + check | pass |
| capability catalog-proof-echo | 3/3 pass |
| `pnpm run fabric:check` | full pass (validate 9 manifests, compile `effectiveConfigSha=f32be684972d…`, equivalence PASS, governed-url-literals OK, wrangler-platform-urls OK, infrastructure-config-fabric OK, developer-entry-points-alignment OK, config-fabric 20/20) |
| `turbo build` minus six known-red packages | **44/44 tasks succeed** |

## Repairs made this pass (all regressions from `3ac820b9c`, pre-existing on `dev`)

| Repair | Effect |
| --- | --- |
| `packages/config/src/index.ts` — removed the dead `resolveVaultSecretName` re-export (zero consumers; `scripts/vault-get.ts` uses the subpath) | Severs the `platform-config.ts → node:fs/node:url` edge from every `@spineworkspace/config` importer; platform `next build` compiles again |
| `apps/web/lib/spine/fetch-business-context.ts` — parenthesized `??` mixed with `||` | SWC syntax error fixed; web build compiles |
| `packages/config-fabric/src/wrangler-bindings.test.ts` — asserts PROJECTION_AUDIENCE loopback + CONTEXT_FETCH → context-fetch-test | Stale test aligned with the deliberate wrangler removal; `fabric:check` green end-to-end |
| `packages/config` typecheck debt (unused import, unused param, test narrowing) | `@spineworkspace/config` `tsc` clean |
| `services/gateway/src/generated/effective-config-embedded.ts` regenerated | `provenance.codeSha` now the branch head; `envConfigSha`/`effectiveConfigSha` unchanged; `fabric:verify-equivalence` PASS |

## Soft signals — honest baseline

| Signal | Result |
| --- | --- |
| `turbo typecheck` | Only `workbench-edge` fails (3 pre-existing errors; branch diff on `services/workbench` is empty). Platform + config now clean |
| `turbo lint` | `apps/portfolio` `next lint` CLI breakage (pre-existing tooling debt, Next 16 removed the subcommand) |
| `turbo test` (minus store-service, loader, integration-tests) | 73/81 packages pass. Failures match known debt: capability spine anchors, mcp-connector discovery tools, gateway gateway.test.ts loopback test (verified pre-existing by stash-baseline run), web suite incl. `create-canonical-work-record` (branch diff empty, last touched by `3ac820b9c`), session-logs, intelligence, conformance, workbench-edge |
| `pnpm run check:architecture` | pass (all boundaries) |
| `pnpm run test:governed-chain` | fails on the documented known-red set (capability anchors + mcp-connector discovery), unchanged from the CI config comment |

## Not proven

- CircleCI remains unpaid; the remote gate did not run on this head.
- The full apps/web unit-suite failure list was not fully triaged (the baseline run was killed after 22 minutes); the targeted marketplace/spine/API surface run shows 13/14 with the one failure pre-existing per `git diff` on both files.
- No deployment performed; T1–T3 remain NO-GO.