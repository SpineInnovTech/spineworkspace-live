# Spine Dev MCP

Free-model development connector for SpineWorkspace. Registry entry: `dev-mcp` in
`config/capabilities/mcp-global.json` (state `registered`).

## Source, CI and commits

- **Bitbucket is the canonical source and CI.** `iworg/spineworkspace-live` holds the code and
  `bitbucket-pipelines.yml` runs the required gates. GitHub (`SpineInnovTech/spineworkspace-live`)
  is a mirror and the public distribution destination; a pull request opened there is a review
  convenience, not the merge path.
- **The runner's pull requests follow the source of record.** `RUNNER_GIT_PROVIDER=bitbucket`
  opens draft pull requests through the Bitbucket Cloud API; the default `github` keeps the
  existing mirror flow. Nothing merges, deletes a branch, force-pushes or deploys.
- **Main only.** Branches are short-lived and deleted after merge; a dev branch exists only for
  the review of a proposed change. The runner writes only `DEV_BRANCH_PREFIX*` branches.
- **Every commit carries Proof, Boundary, Trace and Evidence** (`AGENTS.md`;
  `scripts/validate/check-commit-proof.mjs`). A commit the runner makes follows the same rule.

## Shape

```
MCP client (Claude Code, Cursor, Lovable, …)
  → authenticated ingress (One Auth session; One Access grants dev:read / dev:write)
  → MCP Pool  (binding DEV_MCP; capability routing)         POST /invoke
  → Spine Dev MCP Worker (this service; no public route)    POST /mcp
       ├─ policy: tenant allowlist, permission tier, repository allowlist,
       │          dev-branch prefix, denied paths, secret scrubbing, audit
       ├─ free models: model-gateway FreeModelRouter (OpenRouter :free, Ollama,
       │          declared-free OpenAI-compatible endpoints; never a paid fallback)
       ├─ read-only deployment state: Cloudflare, Vercel
       └─ sandboxed runner (container)                       POST /v1/<op>
              checkouts, patches, allowlisted checks, dev-branch pushes, pull requests
```

The Worker never runs a shell command. The runner runs fixed command arrays only: no shell,
and never a command a model wrote.

## Tools

| Tool                                                                               | Capability             | Tier   |
| ---------------------------------------------------------------------------------- | ---------------------- | ------ |
| `repo_list`, `repo_branches`, `repo_tree`, `code_search`                           | `dev.repo.discover`    | read   |
| `file_read`                                                                        | `dev.code.read`        | read   |
| `patch_propose` (task → context → free model → diff, checked against the base)     | `dev.code.edit`        | read   |
| `patch_apply`                                                                      | `dev.code.edit`        | write  |
| `branch_create`, `commit_push`                                                     | `dev.git.action`       | write  |
| `pull_request_create` (draft, for human review)                                    | `dev.git.action`       | review |
| `checks_run` (lint, typecheck, test, build of one package)                         | `dev.checks.run`       | write  |
| `model_free_list`, `model_free_chat`                                               | `dev.model.free_infer` | read   |
| `lovable_projects` (Spine's paired Lovable records)                                | `dev.lovable.inspect`  | read   |
| `deploy_status` (Cloudflare, Vercel; Replit and Lovable answer unsupported)        | `dev.deploy.inspect`   | read   |
| `design_read` (packages/design-system, packages/ui; Figma summary when configured) | `dev.design.inspect`   | read   |
| `deploy_manifest_prepare` (manifest and rollback plan; deploys nothing)            | `dev.manifest.prepare` | read   |

`read` needs `dev:read`; `write` and `review` need `dev:write`. No tool merges, deletes a
branch, force-pushes or deploys. Production deployment stays with the release authority after
human approval.

## Security

- **Identity.** Comes only from the ingress (headers on `/mcp`, `context` on `/invoke`).
  `/mcp` also requires `x-dev-mcp-ingress` to equal `DEV_MCP_INGRESS_SECRET`.
- **Tenants.** Isolated by `DEV_ALLOWED_TENANTS`. An empty list means no tenant may use Dev MCP.
- **Repositories.** Limited to `DEV_REPO_ALLOWLIST`. Writes go only to branches starting with
  `DEV_BRANCH_PREFIX`, never to a default branch.
- **Denied paths.** These are never read or changed:
  - `.env*` and `.dev.vars*`
  - keys and certificates
  - `.npmrc` and `.netrc`
  - `.git/`
  - `.github/`, `.husky/` and `.circleci/`
  - anything under `secret/` or `secrets/`
- **Patches.** Binary patches, symbolic links and submodules are refused. A proposed patch may
  only touch the files it was given.
- **The runner.** Commits only files changed by validated patches, so build output stays out.
  Child processes run with a minimal environment that has no runner secrets.
- **Secret scrubbing.** Credential-shaped values (GitHub, OpenRouter and similar keys, JWTs,
  bearer headers, URL credentials) are removed from every result before it reaches a client or
  a model.
- **Audit.** Every call records tenant, user, tool, tier, outcome, duration and a SHA-256 of the
  arguments (not the arguments) to the log, and to D1 when `AUDIT_DB` is bound.
- **Credentials.** All credentials are Worker or runner secrets. None is returned to clients or
  sent to models.

## Configuration

Worker variables are in `wrangler.toml`. Set these Worker secrets with `wrangler secret put`:

- `DEV_MCP_INGRESS_SECRET`
- `DEV_RUNNER_SECRET`
- `OPENROUTER_API_KEY`
- `CLOUDFLARE_API_TOKEN` (Workers Scripts: Read)
- `VERCEL_TOKEN` and `FIGMA_ACCESS_TOKEN` (optional)

Runner environment:

- `RUNNER_SECRET`
- `RUNNER_WORKSPACE`
- `RUNNER_REPOS`, as JSON: `{"owner/name": {"source": "/path/to/clone"}}`
- `RUNNER_BRANCH_PREFIX`
- `RUNNER_GIT_PROVIDER`: `bitbucket` for the canonical source, `github` (default) for a mirror
- `BITBUCKET_TOKEN`: a workspace or repository access token with `pullrequest:write`, or a
  repository/workspace app password paired with `BITBUCKET_USERNAME`
- `BITBUCKET_USERNAME`: only for app-password auth (Basic); an access token uses Bearer alone
- `GITHUB_TOKEN`: optional, only when opening pull requests against the GitHub mirror; a
  fine-grained token or GitHub App installation token limited to the allowlisted repositories
- `PORT`

## Connecting

Dev MCP has no public endpoint: no route and `workers_dev = false`. Its only reachable path is
the MCP Pool's `DEV_MCP` binding. Meanwhile:

- **Local (verified).** Run the acceptance harness, which drives the real handler and runner:

  ```bash
  NODE_USE_ENV_PROXY=1 node_modules/.bin/tsx services/dev-mcp/scripts/acceptance.ts --source . --workspace /tmp/devmcp-work --branch dev-mcp/example --prefix dev-mcp/ --out /tmp/devmcp-evidence.json
  ```

- **Through the MCP Pool.** Once `DEV_MCP` is bound, call
  `POST /invoke {"capability":"dev.code.read","args":{"tool":"file_read","arguments":{…}},"context":{"tenantId":"…","userId":"…","devPermissions":["dev:read"]}}`.
- **MCP clients (Claude Code, Cursor, Lovable).** These need the proposed ingress
  `https://gateway.spineworkspace.com/api/v1/dev-mcp/mcp`. It must authenticate the person
  with One Auth, take `dev:*` from One Access, and forward identity and the ingress secret. It
  is not built yet. Lovable can add a custom MCP server only once that URL is live; Lovable's
  own AI agent stays Lovable's own, because Dev MCP gives it tools, not a model.

## Deployment state (read back 2026-12-02)

The Worker is deployed, but not usable yet:

- `spineworkspace-dev-mcp` has 8 deployments; the latest (2026-11-28T09:38Z) serves 100% of
  traffic. `workers_dev = false` and it has no route.
- Bound secrets: `DEV_MCP_INGRESS_SECRET`, `OPENROUTER_API_KEY`, `CLOUDFLARE_API_TOKEN`,
  `SERVICE_SECRET`. `DEV_RUNNER_SECRET` is absent and `DEV_RUNNER_URL` is empty.
- `services/mcp-pool/wrangler.toml` already declares `[[services]] binding = "DEV_MCP"` at top
  level and in `[env.dev]`, `[env.test]` and `[env.prod]`.
- Because no runner is configured, every runner-backed tool (`repo_*`, `file_read`,
  `patch_*`, `branch_create`, `commit_push`, `pr_create`, `checks_run`) fails closed with
  `runner_unavailable`. `model_free_*`, `deploy_status`, `design_read` and `lovable_projects`
  do not need it.

## Remaining work (needs approval)

1. **The sandboxed runner**, which does not exist yet. It needs a host that the Worker can reach
   (`DEV_RUNNER` service binding, or an HTTPS `DEV_RUNNER_URL`), `RUNNER_REPOS` with the canonical
   Bitbucket clone, and `BITBUCKET_TOKEN` for pull requests. A container inside the agent
   environment cannot be reached from a Worker, so this is a provisioning decision, not a code one.
2. **An authenticated ingress for `/mcp`** — the Gateway route stays unbuilt. MCP Pool
   `POST /invoke` is the only working path meanwhile.
3. **Move the registry entry to `available`** only after a real tool call has succeeded through
   the Pool and the evidence is recorded. Configuration presence is not availability.
