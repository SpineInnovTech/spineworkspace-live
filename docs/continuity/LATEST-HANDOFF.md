# SpineWorkspace Cross-Agent Continuity Handoff

> **Canonical Contract:** [`docs/canon/DEVELOPMENT-AGENT-CONTINUITY.md`](../canon/DEVELOPMENT-AGENT-CONTINUITY.md)
> **Read Command:** `pnpm continuity:read` · **Write Command:** `pnpm continuity:handoff`

## 1. Session Provenance

- **Last Active Host:** `claude-code`
- **Timestamp (UTC):** `2026-12-04T12:05:11.338Z`
- **Branch:** `claude/great-ptolemy-0lp047`
- **HEAD Commit SHA:** `53afa5c678bb1946abba5e5843501fe232f1281b`
- **Supermemory Container Tag:** `spineworkspace`

## 2. Goal Completed

Founder: merge all open PRs, then understand things and do it. Merged #893 and #899 into main with proof-compliant merge commits; closed #896 as superseded; reconciled #900 (pushed, not merged); held #894 for a founder ruling.

## 3. Architectural & Implementation Decisions

- **#893 merged into main as 27c21f353.** The merge commit passes commit-proof. The previous head, "Merge PR #901…", did not.
  - Merging main into #893 broke R25: the published `@spineworkspace/sdk` imported the private `@spineworkspace/capability` package at runtime.
  - Fix (80f08cf01): the SDK carries its own descriptors for the 23 capabilities it wires, in `packages/sdk/src/governed/registry-descriptors.ts`. `registry-descriptors.test.ts` fails if they drift from `UNIFIED_MCP_REGISTRY_CATALOG`.
  - The capability package moved to devDependencies, and the SDK typecheck now uses the ES2022 library.
  - The SDK build output no longer references the private package.
- **#899 merged into main as 53afa5c67.** Every required gate passed (19 of 19) on its merge with main.
- **#896 closed as superseded,** with a comment.
  - Its gate fixes are already on main through #906 and #901.
  - Its wholesale lockfile regeneration conflicts with main's.
  - It would restore 10 Console pages that Pure Platform step 3 deleted on purpose.
  - Its Agentic Home pages in 8969aa19b are worth harvesting later.
- **#900 reconciled, not merged.** See open items.
- **#894 held.** See open items.
- **Safety-net task deleted.** human-workbench #2 is merged and the Codex review completed with no findings, so the scheduled re-check is gone.

## 4. Verification Gates Executed

- #893 at 80f08cf01: all 19 required Bitbucket gates PASS locally (pnpm 10.4.1, disposable PostgreSQL 16; runtime-boundaries 80 storage proofs). vault-check not run (no INFISICAL_TOKEN).
- #899 merged with main 27c21f353: all 19 PASS, including web-authority with a 3 GB heap.
- #900 at f8666df42: services/intelligence vitest 11 passed (5 new, which fail 5/5 against the old handler). Full suite NOT yet run.
- Main heads 27c21f353 and 53afa5c67 both pass check-commit-proof.
- Nothing has run on a Bitbucket runner: Bitbucket main has not been synced from GitHub main.

## 5. Open Items & Next Steps for the Next Host Agent

1. **#899 (Dev MCP Bitbucket). Merged into main as 53afa5c67.** Every required gate passed on its merge with main 27c21f353.
2. **#900 (One Auth and ingress guards).** Draft. The reconciled head f8666df42 is pushed to `integration/one-auth-ingress-candidate`. Main's `apps/one-auth` (Clerk, ADR-2026-12-02-04) is kept and the candidate's `src/` scaffold is dropped. The One Auth response headers are ported. The intelligence queue acknowledgement guards are kept, with `services/intelligence/src/queue-acknowledgement.test.ts`: 5 tests that fail against the old handler. f8666df42 was reconciled against main 27c21f353, so main now includes #899 as well. The full gate suite has not run on the result. Next:
   - run every gate;
   - mark the PR ready (`gh api -X POST repos/SpineInnovTech/spineworkspace-live/pulls/900/ccr/ready_for_review`);
   - merge with a `chore(merge): …` title and the proof footer.
3. **#894 (frontend estate). Held for a founder ruling. Do not merge it as-is.** It records a 2026-12-01/02 direction that main has since moved past:
   - Its ADR-2026-12-02-01, "estate unified frontend deployable", merges marketing, platform, agentic-home and docs into one Worker. Main built separate apps on `packages/app-shell` instead.
   - That ADR id is already used on main by "platform console role-scoped access".
   - Its ADR-2026-12-01-01 duplicates main's ADR-2026-12-02-04 (Clerk).
   - Its `check:external-hosting` forbids the per-app `netlify.toml` files that main ships.
   - Its billing board change conflicts with main's labeled-zero meter.
   - Its `clerk-auth.ts` change removes the Lovable workbench origins (account-success, archive-to-app-bridge-85) and adds apex and www.

   Recommendation:
   - Close #894 as superseded.
   - In a small PR, carry over only the `vercel.json` Git-deploy disable (main and dev set to false, which matches ADR-2026-12-03-01: Bitbucket is the release authority) and the removal of the two ephemeral `id-preview--` Lovable origins.
   - Keep the two named Lovable workbench origins until their custom domains exist, and do not add apex or www.
   - Renumber its ADRs only if the founder adopts any of them.
4. **Sync to Bitbucket.** GitHub main is now 53afa5c67 (#893 merged as 27c21f353, #899 as 53afa5c67; #900 follows). Fast-forward Bitbucket `iworg/spineworkspace-live` main from GitHub main. This needs an SSH-capable session, because this container cannot push to Bitbucket. Then let Bitbucket Pipelines run, and record the build number, SHA, per-step results and logs. vault-check needs INFISICAL_TOKEN set as a secured repository variable.
5. **Production findings (not fixed, need an owner decision).**
   - (a) No service serves `/govern/dlq-review`. Dead-lettered messages sent to intelligence are refused. After #900 they are retried and logged instead of being acknowledged silently.
   - (b) `services/pipeline` and `services/intelligence` both declare a consumer for `ops-dlq` (prod) and `ops-dlq-test`. Cloudflare allows one consumer per queue, so pick one owner and remove the other declaration.
6. **Rules learned.**
   - GitHub's default "Merge pull request #…" subject fails commit-proof. Always pass a conventional `commit_title` plus a proof footer, because main's HEAD is checked.
   - The local gate run needs these extras:
     - `SPINE_LOCAL_STORAGE_TEST_OWNED=true SPINE_STORAGE_TEST_PORT=<port>` for runtime-boundaries;
     - `NODE_OPTIONS=--max-old-space-size=3072` for web-authority;
     - `pnpm -r --filter './packages/*' build` before the gates.
7. **Backlog carried forward.**
   - Gateway release: propose a manual Bitbucket release pipeline that reuses the circleci-production.sh guards. It needs founder approval.
   - apps/web exit, phases W1–W4.
   - Publish the repository status page, and the answer on UX Pilot design coverage.
   - OpenRouter key: the user must replace it, because it is in the wrong format.
   - Decouple check-deployment-ownership from the retired CircleCI planner.
   - Harvest the Agentic Home pages from closed #896 (commit 8969aa19b).
