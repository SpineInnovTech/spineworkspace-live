# Role and cross-domain projection

Date: 2026-11-13

## What this proves

The composition rules of
[document 42](../../canonical/42-ROLE-AND-CROSS-DOMAIN-PROJECTION.md) hold as
executable checks, against the worked examples in the founder direction: a CSM,
a Sales manager and Finance on the same account and the same renewal Work.
"Acme" is a fixture, not a customer.

| Rule                                                                                                                           | Check                                                     | Result |
| ------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------- | ------ |
| Thirteen layers, with cross-domain between role and entity; fifteen engine dimensions                                          | `projection-composition.test.ts` › the frozen composition | Pass   |
| The example roles and domains match the role and domain registries                                                             | Same group                                                | Pass   |
| A CSM gets one projection: Account Success plus bounded sections from four other domains                                       | › one projection, not six dashboards                      | Pass   |
| The same account and Work compose differently for CSM, Sales and Finance; the entity id and Work id are identical in all three | Same group                                                | Pass   |
| A domain outside the current Work adds nothing                                                                                 | › cross-domain context is bounded                         | Pass   |
| A manifest cannot show what the role contract does not list                                                                    | Same group                                                | Pass   |
| Composition never widens what the authority boundary granted                                                                   | Same group                                                | Pass   |
| Nothing is disclosed when the primary domain is not visible                                                                    | Same group                                                | Pass   |
| A role on another domain's host has no projection there                                                                        | › a role is a responsibility lens, not a second system    | Pass   |
| The projection declared for the current Work is preferred; otherwise the standing one                                          | Same group                                                | Pass   |
| Actions follow role, effective capability and governance; approval is added and never removed                                  | › actions follow role, capability and governance          | Pass   |
| Contradictory contracts and manifests are reported                                                                             | › declared contracts are checked                          | Pass   |

## Commands run

First run on 2026-11-13 against `dev` at `285ead79`. Re-run on 2026-11-15 after
rebasing onto `dev` at `94197cc8`. The results below are from the re-run.

| Command                                                            | Result                            |
| ------------------------------------------------------------------ | --------------------------------- |
| `pnpm --filter @spineworkspace/workbench-config exec vitest run`   | 20 files, 242/242 pass (20 new)   |
| `pnpm --filter @spineworkspace/workbench-config exec tsc --noEmit` | Clean, after building `contracts` |
| `node scripts/check-architecture-boundaries.mjs`                   | All rules pass                    |

`packages/workbench-config/src/index.ts` already failed `prettier --check`
before this change. It was not reformatted here.

## Not proven

`ProjectionProfileResolver` still resolves one host to one domain manifest and
does not call the composition. No route, navigation or screen changed. Role
contracts and manifests exist only as the three fixtures. Work has no
participating-domains field. The 22 domain-name comparisons in `apps/web` remain.
These are gap `G-45`.
