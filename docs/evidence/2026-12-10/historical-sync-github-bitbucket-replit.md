# Historical sync: GitHub, Bitbucket and Replit (2026-12-10)

Requested by the founder ("Historical sync" for `SpineInnovTech/spineworkspace-live`). Goal: GitHub `main` carries every piece of work that had reached Bitbucket `iworg/spineworkspace-live` or a Replit workspace but not GitHub. Carried in PR #914 (branch `claude/project-thread-2gfz6h`).

## How it was read

- GitHub: full clone, 102 branches, `main` at `85430ae24`.
- Bitbucket: read-only through the Bitbucket REST API (branch list, commit lists, `/patch/{sha}`). This container has no Bitbucket git credentials, so commits were moved as patches and replayed with `git am --committer-date-is-author-date`. Authors, author dates and messages are unchanged. SHAs differ unless committer and commit date also matched (one did: `1a4b95b16`).
- Replit: read-only file reads. No Repl was changed.

## Bitbucket compared with GitHub (100 Bitbucket branches)

| Bitbucket branch | State before the sync | Outcome in PR #914 |
|---|---|---|
| `main` `792b040c3` | 9 commits ahead of GitHub `main`, 0 behind; the 9 were on GitHub branch `cursor/complete-marketing-platform-638e` with no PR | Fast-forwarded, original SHAs |
| `replit/headless-platform-sync` `9ee699600` | Bitbucket only, 1 commit on `85430ae24` | Replayed as `f57bcaf96` |
| `fix/app-acceptance-gates` `85755a270` | 40 commits on `e0f02aec7`; GitHub had the first 5 (to `6337ff3f3`), 35 were Bitbucket only; never merged | Replayed (table below), merged in `e12011f8b` with 4 conflicts resolved |
| `cursor/fix-web-not-found-638e` `c83398f52` | 2 commits; the not-found fix is redone on GitHub as open PR #912; "point My Connections at the shared connections target" was Bitbucket only | My Connections commit cherry-picked as `66ada6732`; not-found left to #912 |
| `claude/festive-brown-9uuh5j` `1a4b95b16` | 1 commit, superseded on `main` by #890 | Recorded with an `ours` merge (`07e8b659f`), no content change; same SHA as Bitbucket |
| `feat/uxpilot-enterprise-frames` `1632a9ad3` | 1 commit, superseded on `main` by #911 | Replayed as `1eee0eec0`, recorded with the same `ours` merge |
| `replit/spineworkspace-import` `b64502546` | Replit app spineworkspace-live (1) history; no shared history with `main`; adds Replit Auth and its own database, which ADR-2026-12-02-04 and ADR-2026-12-04-01 rule out | Not landed; it stays on Bitbucket and on GitHub `replit/spineworkspace-import` |
| 93 others | Already on GitHub (66 merged into `main`, 27 unmerged GitHub branches with identical heads) | No action |

## Hermes commits replayed from Bitbucket `fix/app-acceptance-gates`

| Bitbucket | GitHub | Subject |
|---|---|---|
| `e595c7cce17f` | `de2595f408e1` | docs(ops): record the canonical goal tracker and the live rollback targets |
| `28e3ec3fcf73` | `1d0efdb18cfd` | docs(ops): all six applications package from one commit |
| `298d1b03c2c7` | `e353733d52ef` | test(docs): add the documentation integrity gate the app never had |
| `4b9c28ce5aa3` | `cbae76b2557d` | docs(ops): classify every production hostname by responsibility, not by current Worker |
| `a4841a4c66d1` | `d7ac69b6ba45` | feat(release): make the five public interface packages actually consumable, and gate the rest |
| `7793da3cd83c` | `ea8f2458f2ea` | docs(nav): publish what exists, keep internal canon out, and prove publishability |
| `1275f22be63b` | `44df6de5194a` | ci(bitbucket): make the documentation integrity gate required |
| `90c19cc5a094` | `b23635cc1060` | docs: correct current-state identity wording and close the archive publication hole |
| `3dda29ba9d55` | `67cb88515cf4` | ci(bitbucket): bring the deploy pipelines onto the release branch |
| `3b143c28d1a5` | `e44d3b642d56` | docs(links): resolve every outbound link in the public surface, and make the gate see them |
| `553c89d8be72` | `515176acb206` | docs(gateway): measure the existing auth implementation before changing it |
| `2607b9f37828` | `b71e700d8598` | test(gateway): pin Clerk's rejection paths — they were correct and untested |
| `883347a80303` | `c45c45e4525c` | test(gateway): prove cross-tenant isolation at the layer that is actually reachable |
| `72da38d3f679` | `259fb4e615d2` | test(gateway): prove the real request handler is reachable without a deployed Worker |
| `c0306e22a9e4` | `c6ba9b007428` | docs(ops): record the remaining plan from local verification to go-live |
| `32dbcfe0220a` | `d60a2ed4ef57` | test(gateway): classify all 212 routes and drive the real handler for auth invariants |
| `363954b208bd` | `c45accda765f` | fix(projection-contracts): make the package resolvable from outside the monorepo |
| `778a0dcb9fbb` | `0b468bd34c1f` | fix(connector-contracts): ship declarations, not source, to consumers |
| `64abbf9b4762` | `e5779bdadfcb` | docs(ops): re-classify every open blocker by kind, not by optimism |
| `b4336f9c0912` | `a96cd6fd1ccd` | fix(pipeline): put the dead-letter table in the lane that actually creates it |
| `3156fd069587` | `d9fed66421c4` | docs(ops): make the ops-dlq cutover executable rather than re-derived |
| `77427aa697d3` | `02c04e48250b` | docs(console): measure what reconciling the Lovable Console actually involves |
| `2445c794e49b` | `9cb96b30aeb0` | feat(validate): make hostname ownership a gate instead of an inventory |
| `6dd72be9f26c` | `a0089462216a` | ci(bitbucket): enforce hostname ownership in the required gates |
| `565231af4da5` | `7897b4dc1299` | fix(gateway): never derive a quota from a client-supplied identity header |
| `4f45d557e635` | `2342a3778774` | fix(gateway): make /metrics/signals operator-only through the existing grant model |
| `3588f4dd3ead` | `edeee04da854` | test(gateway): prove a spoofed x-user-id cannot move the pre-auth throttle key |
| `392e2c184dfa` | `781ec20b6f85` | fix(gateway): make the AI throttle fail closed when its limiter is unavailable |
| `4abed984800c` | `fb96e6f9c8c3` | docs(continuity): hand off go-live state so the next session does not re-derive it |
| `9d9382e706ec` | `4492ce9d9636` | docs(security): record that the AI throttle may never execute |
| `13f2cce3a106` | `47ba674ff5e5` | docs(security): AI throttle is dead code — the forward runs 880 lines before it |
| `7db00b31b782` | `4a3d8976b5d5` | feat(release): publish projection-contracts under the live @integratewise scope |
| `84be6610a2f7` | `06bbb6e832e5` | fix(release): stop advertising an ESM file the build never emits |
| `b7128ed79cef` | `2839f1320a79` | fix(marketing): stop the spread-then-override duplicate-key warning that blocks release |
| `85755a270864` | `84716dc18737` | docs(ops): first verified deployment — Marketing live in the Test lane |

## Replit

- **spineworkspace-live (2)** `3f320076`: on `main` at `2640b6b` ("Update capability registry and integrate new MCP connectors"). That commit is not on Bitbucket or GitHub, and its Agent was busy during the sync, so it is not in this PR yet.
- **SpineWorkspace Monorepo** `f778856b`: uncommitted W2 sign-in work. `services/gateway/src/auth-host-browser-entry.ts` and its test were copied as they are; the `index.ts` call site was reconstructed (the file is too large for the Replit file tool). It's in commit "feat(gateway): recover the uncommitted One Auth browser entry (W2) from the Monorepo Repl". Its 2 unpushed commits (a Vercel config, which conflicts with Cloudflare-only hosting, and a marketplace page) could not be read without git and are not recovered.

## Verification

- `services/gateway` `npx vitest run`: 170 files passed, 6 skipped; 1887 tests passed, 5 skipped, 11 todo. `npx tsc --noEmit -p .`: exit 0.
- `services/admin` `npx vitest run src/admin.test.ts`: 31/31.
- `apps/web`: the 4 test files touched by the My Connections commit, 62/62.
- `apps/marketing` `npx vitest run`: 547 passed, 2 failed. Both failures come from Bitbucket `main` commit `9c22272cc` (a 74th apex route; the apex title changed to "Spine, the governed record of your business"). They fail on Bitbucket `main` too, and pass on GitHub `main` `85430ae24`.

## Not proven

- No Bitbucket Pipeline or GitHub Actions run of the merged branch.
- No deploy, DNS, secret or Clerk change. Live sign-in through Clerk was not exercised.
- Bitbucket was not written to. After #914 merges, Bitbucket `main` is behind GitHub `main` until someone with Bitbucket push access fast-forwards it.
