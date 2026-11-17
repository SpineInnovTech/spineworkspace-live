# Spine Dev MCP — acceptance run (2026-11-17)

A real development task against `SpineInnovTech/spineworkspace-live`, driven through Spine Dev
MCP with a free model. Raw record: [`dev-mcp-acceptance.json`](dev-mcp-acceptance.json).
Harness: `services/dev-mcp/scripts/acceptance.ts`.

## Setup

- **Dev MCP Worker handler** (`services/dev-mcp/src/index.ts`). Driven as an MCP client over
  JSON-RPC: `initialize`, `tools/list` (17 tools) and `tools/call`. It ran in Node in a cloud
  development container, not in workerd, and its outbound requests used the container's HTTPS
  proxy. The identity came from the ingress headers: tenant `acceptance-tenant`, permissions
  `dev:read,dev:write`.
- **Sandboxed runner** (`services/dev-mcp/runner/runner.mjs`). Ran on loopback with a repository
  clone as its source and its own worktree workspace.
- **Free model.** OpenRouter through `FreeModelRouter`, with the key added by the session
  proxy. The router listed 14 free models that support tool calling.
- **Nothing was deployed.** Spine Dev MCP has no production Worker, route or DNS record.

## Steps

| #   | Step                                            | Tool                                 | Result                                                                                                                                                                                                                                                                                                      |
| --- | ----------------------------------------------- | ------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Read the Workbench component                    | `file_read`                          | `apps/web/components/workbench/workbench-scoped-context-ribbon.tsx`, 149 lines at `main` (`32111e13b`)                                                                                                                                                                                                      |
| 2   | Generate a patch with a free model              | `patch_propose`                      | See the model usage section. The patch applies to `main` and touches only the given file.                                                                                                                                                                                                                   |
| 3   | Apply it on an isolated dev branch              | `branch_create`, `patch_apply`       | `claude/dev-mcp-acceptance-ribbon-steps` in its own worktree; 7 insertions and 5 deletions in one file                                                                                                                                                                                                      |
| 4   | Run the checks before and after                 | `checks_run` ×2                      | Before and after: component tests 2/2 passed; `@spineworkspace/web` lint 0 errors (1,609 warnings, all already on `main`)                                                                                                                                                                                   |
| 5   | Commit, push and open a reviewable pull request | `commit_push`, `pull_request_create` | Commit `cfec646` contains only the patched file. The runner has no GitHub credential here, so it returned a compare link; the draft PR [SpineInnovTech/spineworkspace-live#832](https://github.com/SpineInnovTech/spineworkspace-live/pull/832) was opened through the Claude Code session's GitHub access. |
| —   | Deployment state, read only                     | `deploy_status`                      | Cloudflare `spineworkspace-web`: latest deployment 2026-11-10, one version at 100%                                                                                                                                                                                                                          |

## Model usage

- **Answered by:** `nvidia/nemotron-3-ultra-550b-a55b:free` (OpenRouter), on attempt 2 of a
  budget of 3.
- **Attempt 1:** `google/gemma-4-31b-it:free` was rate-limited upstream (429). The router moved
  to the next free candidate; it never considered a paid model.
- **Tokens:** 1,637 prompt and 1,154 completion (2,791 total).
- **Cost:** $0. OpenRouter reported zero cost and the model id ended in `:free`; the router would
  have discarded the answer otherwise.
- **The patch:** moves the inline setup-steps array into a module-level `SETUP_STEPS` constant
  (`as const satisfies readonly {…}[]`) and maps over it. Every string, link and class name is
  unchanged.

## Tool calls and audit

There were 10 `tools/call` invocations, and every one produced an audit record with outcome
`allowed`. Each record holds the tenant, user, tool, tier, duration and the SHA-256 of the
arguments; the arguments themselves are not stored. No credential appears in the record.

## What this run does not prove

- **Production behaviour.** That needs the approved deployment: the Worker, its secrets, the
  runner container, the Pool `DEV_MCP` binding and the Gateway ingress.
- **Pull request creation by the runner.** It needs a least-privilege `GITHUB_TOKEN` on the
  runner. The code path is covered by the runner tests.
- **Lovable as a client.** Lovable can add Dev MCP as a custom MCP server only once a public,
  authenticated endpoint exists.
- **Type checking.** The `apps/web` typecheck was not among the requested checks.
