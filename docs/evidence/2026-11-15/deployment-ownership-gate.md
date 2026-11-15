# Deployment ownership gate

Date: 2026-11-15 · Trace: SPINE-OPS, SPINE-GOV
Redaction: file paths, names, counts and statuses only. No credentials, account, team or project IDs.

## Change

- `config/deployments/deployment-ownership.json`: 25 units (19 Platform Workers, 6 frontends),
  15 deployers, 36 Wrangler configs and 9 apps with no deployer, each with a reason.
- `scripts/check-deployment-ownership.mjs` and its test.
- `package.json`: `check:deployment-policy` and `test:deployment-policy` now also run the ownership
  check and its tests; `check:deployment-ownership` and `test:deployment-ownership` run them alone.
- `docs/operations/deployment-ownership.md` and proposed
  `docs/canonical/adr/ADR-2026-11-15-02-platform-central-workbench-pairing.md`.

## Checks run

Base: `dev` at `106d59ad` plus this change. Node 22.23.4, pnpm 10.4.1, root dependencies only.

| Command                                                                                           | Result                                                                  |
| ------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| `node --test scripts/check-deployment-ownership.test.mjs`                                         | 11/11 pass                                                              |
| Same tests with one rule removed: frontend-tool rule, Wrangler coverage, automatic-deployer limit | Each removal fails exactly its own test (2, 6 and 5)                    |
| `pnpm run test:deployment-policy`                                                                 | 17/17 pass (6 existing, 11 new)                                         |
| `pnpm run check:deployment-policy`                                                                | Pass. Ownership: 25 units, 15 deployers, 13 open items printed as notes |
| `node --test scripts/vercel-ci/config.test.mjs`                                                   | 7/7 pass                                                                |
| `node --test scripts/circleci/required-gates.test.mjs`                                            | 10/10 pass                                                              |
| `node --test scripts/circleci/node-junit-reporter.test.mjs`                                       | 5/5 pass                                                                |
| `pnpm run test:external-hosting` and `check:external-hosting`                                     | 11/11 pass; pass                                                        |
| `node --test scripts/check-evidence.test.mjs` and `node scripts/check-evidence.mjs`               | 8/8 pass; clean                                                         |
| `node --test scripts/github/gate-parity.test.mjs`                                                 | 15/17. The same 2 tests fail on unmodified `dev`                        |

## Pre-existing failure

`scripts/github/gate-parity.test.mjs` fails on `dev` without this change. `.github/workflows/gate.yml`
lacks the "Product surface ownership and shared design system (hard gate)" step that the CircleCI
gate and `scripts/vercel-ci/gates.json` gained on 2026-11-15. The fix is a workflow edit, which
this integration cannot push.

## Integration

The scripts run wherever `check:deployment-policy` and `test:deployment-policy` already run: CircleCI
`gate`, `release-validate` and `vercel-dev-validate`; `.github/workflows/gate.yml` and `ci.yml`;
`scripts/vercel-ci/gates.json`; and `scripts/release/circleci-production.sh`. No CI config, gate
list or workflow changed, so CircleCI, GitHub and Vercel command parity is unchanged.

## Rollout and rollback

- Rollout: additive. The check fails only when the repository and the manifest disagree, for
  example a new Wrangler config with no owner. Open items never fail it.
- Rollback: revert the commit. `check:deployment-policy` returns to the push-trigger check alone.

## Not proven

- The live settings of dashboard-configured deployers: the `apps/platform` Vercel project, Cloudflare
  Workers Builds connections, Mintlify and Lovable Cloud.
- Whether the legacy GitHub publishers are still used.
- Runtime enforcement of the Platform contract. The check reads repository files only.
- The Beacon Discovery & Pairing Protocol. It is a proposal; nothing is implemented.
