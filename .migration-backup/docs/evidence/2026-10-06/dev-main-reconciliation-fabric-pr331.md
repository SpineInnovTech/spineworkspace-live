# Dev ↔ main reconciliation (Configuration Fabric PR #331)

**Date:** 2026-10-06
**Scope:** Step 0 for Fabric track — **does not** modify `remediation/uat-certification`.

## Observed remote SHAs

| Branch | SHA |
| --- | --- |
| `origin/main` | `58e3cb394ffadf61edf019dc60e26367375fd5e2` |
| `origin/dev` | `829a68165b9cea3d880227af1a89f547fa67333f` |
| `origin/feat/platform-config-yaml` | `986101f05514156427aaaff91f81d2f368d09be2` (pre-F0/F2 work) |

## Divergence summary

**`main..dev` (dev-only, 6 commits):**

| Commit | Summary |
| --- | --- |
| `829a68165` | Merge PR #307 — dep vuln / node-tar removal |
| `bd34b6380` | Merge PR #308 — proof echo CI / UAT |
| `d9fc1078a` | CircleCI Node 22.19 for Vitest ESM |
| `ed7fe199b` | Capability proof echo contract + regression gate |
| `4d655c249` | Remove deprecated node-tar from root |
| `e4d9d17cb` | Web closure helper — executed-without-verified effect |
| `035b4a900` | Web Work projections — governed capability invoke/approve |

**`dev..main` (main-only, includes PR #330 marketing URL estate + web/test lanes):** 15+ commits — certification-relevant marketing fix, web Cloudflare test, topology, gateway CORS, etc.

## Merge preview (`git merge-tree`)

- **Conflicts expected** in `.circleci/config.yml` (Node image 22.11 vs 22.19 + proof echo gate from dev).
- Additional merged files in preview without conflict markers (deploy/rollback node image bumps).

## Required operator sequence (do not reset dev)

```bash
git fetch origin
git checkout dev
git pull origin dev
git merge origin/main
# Resolve conflicts — preserve dev CI gates AND main marketing/url-estate fixes
pnpm install --frozen-lockfile
# targeted validation per touched areas
git push origin dev
git checkout feat/platform-config-yaml
git merge origin/dev   # or rebase after dev is green
git push origin feat/platform-config-yaml
```

**Do not:** `git reset --hard origin/main` on `dev`, force-push away dev-only commits, or merge Fabric into `remediation/uat-certification`.

## PR #331 note

`feat/platform-config-yaml` was cut from `main@58e3cb394` for UAT alignment. After `dev` reconciliation, merge `dev` into the feature branch before merging PR #331.

## Executed (2026-10-06)

| Action | Result |
| --- | --- |
| `git merge origin/main` on `dev` | Auto-merge (marketing middleware, lockfile); pushed `origin/dev` → `1d4af962e` |
| `git merge origin/dev` on `feat/platform-config-yaml` | Auto-merge (proof-echo, governed-capability-flow, CircleCI); pushed with Fabric commit `d311879b6` |
| Post-merge `pnpm run fabric:check` | PASS |
