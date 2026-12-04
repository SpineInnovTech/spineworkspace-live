# SpineWorkspace Cross-Agent Continuity Handoff

> **Canonical Contract:** [`docs/canon/DEVELOPMENT-AGENT-CONTINUITY.md`](../canon/DEVELOPMENT-AGENT-CONTINUITY.md)
> **Read Command:** `pnpm continuity:read` · **Write Command:** `pnpm continuity:handoff`

## 1. Session Provenance

- **Last Active Host:** `claude-code`
- **Timestamp (UTC):** `2026-12-04T16:33:22.843Z`
- **Branch:** `claude/great-ptolemy-0lp047`
- **HEAD Commit SHA:** `687a2801d6fabeaea86134101e81ed31869f71a4`
- **Supermemory Container Tag:** `spineworkspace`

## 2. Goal Completed

Founder: commit and push to main, and align downstream. Landed #893, #899 and #900; retired apps/one-auth and apps/workbench (ADR-2026-12-04-01); GitHub main carries all of it. Bitbucket main and the spine-intelligence-platform mirror still need a session with Bitbucket access.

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
- **#900 merged into main as 427881ac8.**
  - The intelligence queue now acknowledges a message only after the sub-service accepts it.
  - The new test's TS2554, which failed Bitbucket build 71, is fixed in 0133c01cf.
  - All 19 required gates passed locally.
- **ADR-2026-12-04-01 (founder): One Auth is a Gateway capability, and the Platform monorepo keeps six applications.**
  - `apps/one-auth` and `apps/workbench` are removed, with their deployment registrations and release targets. Neither was live.
  - `apps/web` keeps its phased exit, with W2 retargeted to the Gateway.

## 4. Verification Gates Executed

- Bitbucket build 70 on main 53afa5c67: SUCCESSFUL. No Bitbucket build yet for anything after it (not synced).
- #893 (80f08cf01), #899 (merged with 27c21f353), #900 (0133c01cf) and the retirement branch: all 19 required gates PASS locally (pnpm 10.4.1, disposable PostgreSQL 16).
- Retirement: check-deployment-ownership passes (37 units, 0 unmanaged apps); release tests, Cloudflare bindings (64 workers), service inventory and screen registry are clean.
- Main heads 27c21f353, 53afa5c67 and 427881ac8 pass check-commit-proof on a checkout of main.

## 5. Open Items & Next Steps for the Next Host Agent

1. **Sync Bitbucket main.** Bitbucket main is still at 53afa5c67. GitHub main moves on with #900 (427881ac8) and with this PR, which retires `apps/one-auth` and `apps/workbench`. Fast-forward Bitbucket `iworg/spineworkspace-live` main to GitHub main from a session that can push to Bitbucket (your SSH-capable session, or Hermes, which pushed `chore/bitbucket-deployment-environments` at 13:12). This cloud container has no Bitbucket credentials. Then record the build number, SHA and per-step results.
2. **Refresh the downstream mirror.** Once Bitbucket main is synced, run the manual Bitbucket custom pipeline `mirror-downstream`. It force-pushes a single-commit snapshot to `SpineInnovTech/spine-intelligence-platform` main and needs `MIRROR_GH_TOKEN`. Check that repo first for any commits Lovable made there since the last snapshot: a force-push would discard them.
3. **W2: One Auth becomes a Gateway capability (ADR-2026-12-04-01).** `auth.spineworkspace.com` is already served by `spineworkspace-gateway`. Add the Gateway flows that meet the ADR's criteria:
   - sign-in initiation;
   - the Clerk callback;
   - session issuance;
   - sign-out that ends the Clerk session;
   - a destination registry;
   - the One Auth response headers.

   Then move sign-in presentation out of `apps/web`.
4. **#894 (frontend estate). Held for a founder ruling; do not merge it as-is.** It contradicts main:
   - its estate-unified ADR conflicts with main's separate applications;
   - its ADR-2026-12-02-01 id collides with an existing ADR;
   - its Clerk ADR duplicates ADR-2026-12-02-04;
   - its hosting check forbids main's per-app `netlify.toml` files.

   Recommendation: close it as superseded, and carry over only the `vercel.json` Git-deploy disable and the removal of the two ephemeral `id-preview--` Lovable origins.
5. **Consumer kit (ADR-2026-12-02-07 prerequisite 1).** `@spineworkspace/session`, `workbench-config` and `design-system` are still private, and the proposal/approval contract is missing: the Workbench adapter's `submitAction` throws `ContractUnavailableError`. This is the critical path for the Account Success reference Workbench.
6. **Production findings.**
   - (a) No service serves `/govern/dlq-review`.
   - (b) `services/pipeline` and `services/intelligence` both declare a consumer for `ops-dlq` and `ops-dlq-test`; pick one owner.
   - (c) The stale `spineworkspace-workbench` Worker (no hostname, last modified 2026-10-23) can be deleted with approval.
   - (d) The `dev` branch is retired under ADR-2026-11-26-01 (`main` is the only long-lived branch). It is 127 commits behind; delete it with approval rather than aligning it.
7. **Rules learned.**
   - Merge commits need a conventional title plus a proof footer.
   - Never pipe a check's output before `&&`: `cmd | head` hides the failing exit.
   - Run commit-proof against a checkout of the commit, because Evidence paths are resolved against the working tree.
   - The local gate run needs `SPINE_LOCAL_STORAGE_TEST_OWNED=true SPINE_STORAGE_TEST_PORT=<port>` for runtime-boundaries, `NODE_OPTIONS=--max-old-space-size=3072` for web-authority, and `pnpm -r --filter './packages/*' build` first.
8. **Backlog.**
   - Gateway release: propose a manual Bitbucket release pipeline that reuses the circleci-production.sh guards. It needs approval.
   - apps/web exit, phases W1, W3 and W4.
   - Decouple deployment ownership from the retired CircleCI planner. `scripts/release/circleci-release-plan.mjs` still feeds the release registry.
   - Harvest the Agentic Home pages from closed #896.
   - OpenRouter key.
