# Connection Fabric and Account/Entity Fabric

Date: 2026-11-13

## What this proves

The two fabrics are separate contracts, and the laws of
[document 41](../../canonical/41-CONNECTION-FABRIC-AND-ACCOUNT-ENTITY-FABRIC.md)
hold as executable checks. "Acme" in the tests is a fixture, not a customer.

| Law                                                                                                                                                   | Check                                                                           | Result                                                         |
| ----------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- | -------------------------------------------------------------- |
| A source record is keyed by its provider account, not by the connection that reached it                                                               | `account-entity-fabric.test.ts` › three identities stay apart                   | Pass                                                           |
| The tenant's own provider account is not a customer record                                                                                            | Same group                                                                      | Pass                                                           |
| A weak match is never confirmed silently                                                                                                              | › resolution uses the evidence ladder                                           | Pass: a 0.99 match on name and similarity alone is `suggested` |
| A strong match at the policy threshold is confirmed; below it goes to review                                                                          | Same group                                                                      | Pass                                                           |
| Two close candidates are `ambiguous`; weaker evidence cannot unseat stronger                                                                          | Same group                                                                      | Pass                                                           |
| A rejected pair is not proposed again                                                                                                                 | Same group; › unifying keeps every source record                                | Pass                                                           |
| Four tools' records link to one canonical account and all four are kept                                                                               | › unifying keeps every source record                                            | Pass                                                           |
| A confirmed link is not moved by a new match; a strong contrary match asks for a split                                                                | Same group                                                                      | Pass                                                           |
| Re-pointing a record takes two recorded human decisions                                                                                               | Same group                                                                      | Pass                                                           |
| One source record cannot be confirmed to two accounts in a tenant                                                                                     | Same group                                                                      | Pass                                                           |
| Facts keep their source; a suggested source supplies none                                                                                             | › facts keep their source                                                       | Pass                                                           |
| Disagreeing sources are kept side by side and marked; an authoritative source is not substituted                                                      | Same group                                                                      | Pass                                                           |
| Two workspaces with different connections resolve the same account id                                                                                 | › workspace permissions differ; account identity does not                       | Pass                                                           |
| A write resolves from the canonical account to one source record and a usable connection                                                              | `account-source-target.test.ts` › a write is addressed to the canonical account | Pass                                                           |
| An unconfirmed link is never a write target; two eligible sources are not guessed between; an unusable connection is not replaced by another provider | › it fails closed                                                               | Pass                                                           |
| Host-connected and direct-connected connections resolve the same target                                                                               | › connections come from the Connection Fabric's own records                     | Pass                                                           |

## Commands run

First run on 2026-11-13 against `dev` at `285ead79`. Re-run on 2026-11-15 after
rebasing onto `dev` at `94197cc8`. The results below are from the re-run.

| Command                                                                           | Result                               |
| --------------------------------------------------------------------------------- | ------------------------------------ |
| `pnpm --filter @spineworkspace/spine-schema exec vitest run`                      | 19 files, 216/216 pass (33 new)      |
| `pnpm --filter @spineworkspace/capability exec vitest run`                        | 40 files, 323/323 pass (13 new)      |
| `pnpm --filter @spineworkspace/spine-schema exec tsc --noEmit`                    | Clean                                |
| `pnpm --filter @spineworkspace/capability exec tsc --noEmit`                      | Clean, after building `spine-schema` |
| `pnpm --filter @spineworkspace/conformance exec vitest run src/ownership.test.ts` | 7/7 pass                             |
| `node scripts/check-architecture-boundaries.mjs`                                  | All rules pass                       |

## Not proven

No service calls either contract. The pipeline's identity resolution, the
`spine_entity_resolution` table, the merge-candidate review API and the governed
Account write path are unchanged. No table was migrated, no stored link was
changed, and no provider was called. The nine observed differences are gap
`G-44`. ADR-2026-11-12-02, the connection-ownership decision this pairs with, is
not on `dev`.
