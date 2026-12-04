# Developer integration inventory — 2026-12-02

What the development toolchain actually declares, parsed from `.mcp.json` and `.cursor/mcp.json`.
Presence in a config file is not a working connection: nothing here has been called.

Machine-readable form: `config/developer-integrations.json`.

## Counts

| Measure                                 | Value |
| --------------------------------------- | ----- |
| Unique MCP servers declared             | 27    |
| Remote (URL) servers                    | 22    |
| Local stdio (command) servers           | 5     |
| Declared in both configs                | 5     |
| Bitbucket / Bitbucket Pipelines entries | 0     |
| Verified callable entries               | 0     |

## Coverage against the required developer categories

| Category             | Present                                                                                                                            | Missing                                                              |
| -------------------- | ---------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| Source control       | GitHub (Copilot MCP endpoint), GitHub code search                                                                                  | **Bitbucket** — the canonical source has no agent-accessible surface |
| CI/CD                | none as MCP; `bitbucket-pipelines.yml` only                                                                                        | **Bitbucket Pipelines**                                              |
| Cloud infrastructure | Cloudflare × 7 (`cloudflare-api`, `-docs`, `-bindings`, `-builds`, `-observability`, `-browser`, `-containers`), Terraform, Vercel | —                                                                    |
| Database             | Neon (`mcp-server-neon`)                                                                                                           | —                                                                    |
| Secrets              | Infisical (MCP + CLI)                                                                                                              | macOS Keychain (host-local, not a repo concern)                      |
| Identity             | none                                                                                                                               | **Clerk / One Auth** administration                                  |
| Package management   | pnpm/npm CLI only                                                                                                                  | npm registry publishing credentials path                             |
| Project management   | none                                                                                                                               | **Linear, Jira**                                                     |
| AI development hosts | Devin, Lovable, Exa code search, OpenAI developer docs                                                                             | Cursor/Claude/Codex/Grok appear as hosts, not as entries             |
| AI providers         | none                                                                                                                               | **OpenRouter, Hugging Face, Ollama, Model Gateway**                  |
| Design               | Figma, Lovable, Mintlify                                                                                                           | UX Pilot                                                             |
| Documentation        | Context7, DeepWiki, Mintlify, spineworkspace-docs                                                                                  | Confluence                                                           |
| Observability        | cloudflare-observability                                                                                                           | **Grafana**                                                          |
| Testing              | Playwright                                                                                                                         | Vitest (runtime dependency, not MCP)                                 |
| Security             | GitGuardian runs in CI (GitHub workflows)                                                                                          | dependency scanning as a local tool                                  |

## Findings

1. **The canonical source and CI engine have no integration at all.** Bitbucket appears in neither
   config: no repository operations, no pipeline status, no deployment trigger. Every other decision
   in this repository now points at Bitbucket, so this is the largest single gap in the developer
   toolchain.
2. **One duplicate endpoint.** `iw-spine` and `spine-network` both target
   `https://mcp.spineworkspace.com/mcp`. Two names for one server means two independent grant
   requests for the same resource.
3. **Dev MCP still assumes GitHub.** `services/dev-mcp/README.md` requires `GITHUB_TOKEN` (a
   fine-grained token or GitHub App installation token) and a development branch prefix. That
   contradicts the Bitbucket-canonical / main-only policy and has not been reconciled in code.
4. **Seven categories have no entry at all**: Bitbucket, Bitbucket Pipelines, Clerk, Linear, Jira,
   Grafana, and the AI provider group. Terraform and Vercel are present; Docker is not.
5. **Nothing is verified.** No entry has been invoked from this environment. The marketplace's rule
   applies unchanged: a declaration is evidence level 1, and a working integration is level 5.

## What this does not establish

- Whether any of the 27 servers is reachable, authorized or callable.
- Whether the Cloudflare, Neon or Figma entries point at current endpoints.
- Anything about the AI hosts' own configurations; those live outside this repository.
