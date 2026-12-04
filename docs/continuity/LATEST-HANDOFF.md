# SpineWorkspace Cross-Agent Continuity Handoff

> **Canonical Contract:** [`docs/canon/DEVELOPMENT-AGENT-CONTINUITY.md`](../canon/DEVELOPMENT-AGENT-CONTINUITY.md)
> **Read Command:** `pnpm continuity:read` · **Write Command:** `pnpm continuity:handoff`

## 1. Session Provenance

- **Last Active Host:** `claude-code`
- **Timestamp (UTC):** `2026-12-04T16:09:55.773Z`
- **Branch:** `claude/great-ptolemy-0lp047`
- **HEAD Commit SHA:** `40394150067139f9731309bc96b940cd64a63c1f`
- **Supermemory Container Tag:** `spineworkspace`

## 2. Goal Completed

Founder: merge all open PRs, then understand things and do it. Merged #893 and #899 into main with proof-compliant merge commits; Bitbucket main is synced and build 70 passed; closed #896 as superseded; fixed and re-verified #900 (pushed, not merged); held #894 for a founder ruling.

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

- Bitbucket build 70 on main 53afa5c67: SUCCESSFUL (Required gates and Web authority).
- #893 at 80f08cf01: all 19 required gates pass locally (pnpm 10.4.1, disposable PostgreSQL 16; 80 storage proofs). vault-check not run (no INFISICAL_TOKEN).
- #899 merged with main 27c21f353: all 19 pass locally.
- #900 at 0133c01cf: all 19 pass locally. Bitbucket build 71 on the previous head failed on a TS2554 in the new test; 0133c01cf fixes it.
- Main heads 27c21f353 and 53afa5c67 both pass check-commit-proof.

## 5. Open Items & Next Steps for the Next Host Agent

1. **#899 (Dev MCP Bitbucket). Merged into main as 53afa5c67.** Every required gate passed on its merge with main 27c21f353.
2. **#900 (One Auth and ingress guards).** Still a draft. Its head is **0133c01cf** on `integration/one-auth-ingress-candidate`. Bitbucket build 71 failed on the previous head, f8666df42: the new queue test called `queue(batch, env, ctx)`, but the handler takes `(batch, env)`, so the intelligence typecheck failed with TS2554. Vitest does not type-check, which is why the local test run passed. 0133c01cf fixes the test, and every one of the 19 required gates passes on it locally. Next:
   - confirm the Bitbucket build for 0133c01cf is green;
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
4. **Bitbucket is in sync, and main is green.** Bitbucket `iworg/spineworkspace-live` main is at 53afa5c67, the same as GitHub main. **Build 70 on main passed**, both "Required gates" and "Web authority". This is the first green Bitbucket run on main. vault-check still needs INFISICAL_TOKEN set as a secured repository variable. Build 72, on `chore/bitbucket-deployment-environments`, failed; that branch is another session's work and was not investigated here.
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
