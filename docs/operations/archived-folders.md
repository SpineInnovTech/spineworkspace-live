# Archived folders and files

Items removed from the tree during the repository layout work (plan approved 2026-11-26; ADR-2026-11-26-04). Git
history keeps every one of them. Tags cannot be pushed from the agent sessions, so the commit below is the restore
point:

```bash
git checkout <commit> -- <path>
```

Each item was checked for live consumers before removal. "Consumers" lists what referenced it and what was done about
it.

## Removed

| Path                                                            | Last commit              | Files | Why                                                                                     | Consumers                                                                                             |
| --------------------------------------------------------------- | ------------------------ | ----- | --------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| `mcp/`                                                          | `c886d706d`              | 2     | Deprecated standalone `server.json`, superseded by `services/mcp-connector/server.json` | `mcp-pool.parity.test.ts` now asserts the file is gone and the remote runtime definition is current   |
| `mcp-export/`                                                   | `8c07f3d03`              | 11    | One-off exports of local IDE MCP configs                                                | Only its two export scripts (removed with it); agent configs are rendered by `pnpm mcp:agents` (#871) |
| `scripts/export-mcp-configs.sh`, `scripts/merge-mcp-configs.sh` | `f2f591394`, `8c07f3d03` | 2     | Wrote `mcp-export/`                                                                     | None                                                                                                  |
| `docs-triage-agent/`                                            | `88bd8fcc2`              | 12    | Standalone package, not a workspace member, not in the lockfile                         | Only a `knip.json` ignore                                                                             |
| `configs/root/{turbo.json,pnpm-workspace.yaml,firebase.json}`   | `5e16918cb`              | 3     | Old copies that no longer match the live root files                                     | None                                                                                                  |
| `configs/README.md`, `configs/scripts/validate-configs.sh`      | `88bd8fcc2`              | 2     | Described and checked the old `configs/` layout                                         | None                                                                                                  |
| `.agent-lock/`                                                  | `062262dcb`              | 1     | Manual writer lock, released 2026-11-03                                                 | None                                                                                                  |
| `.augment/`, `.clinerules/`, `.roo/`, `.windsurf/`, `.idx/`     | `9577b2fc2`              | 5     | One-line Perplexity MCP rule snippets; `.idx` held a path on one laptop                 | None                                                                                                  |
| `.zed/`                                                         | `65db4fcb8`              | 1     | `settings.json` containing `{}`                                                         | None                                                                                                  |
| `.descope/`                                                     | `6e8857b51`              | 1     | Placeholder-only config; Descope is superseded by One Auth                              | None                                                                                                  |
| `x.js`, `commit_message.txt`                                    | `9577b2fc2`              | 2     | Scratch files                                                                           | None                                                                                                  |
| `migration_output.txt`, `.gitignore.bak`                        | `21fefd6b1`              | 2     | Command output and a backup copy                                                        | None                                                                                                  |
| `q1.sh`                                                         | `518843323`              | 1     | Scratch query script                                                                    | None                                                                                                  |

## Moved, not removed

| From                                                                                                   | To                                                   | Notes                                                                                                         |
| ------------------------------------------------------------------------------------------------------ | ---------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| `deploy/docker/`                                                                                       | `infra/docker/`                                      | AWS workflows and `scripts/aws/deploy-affected.sh` updated                                                    |
| `infrastructure/secrets/`, `infrastructure/config/`, `infrastructure/README.md`                        | `infra/secrets/`, `infra/config/`, `infra/README.md` | The URL-P2-A config-fabric gates and their tests, the external coverage gate and `secrets-manager.sh` updated |
| `configs/root/tsconfig.base.json`                                                                      | `config/tsconfig/legacy-base.json`                   | Five tsconfigs repointed; effective compiler options unchanged (identical `tsc --showConfig`)                 |
| `configs/templates/`                                                                                   | `config/templates/`                                  | `deployment-ownership.json` updated                                                                           |
| `migrations/`                                                                                          | `sql-migrations/legacy/postgres/`                    | Provenance strings in `apps/platform-console/src/lib/estate/spine-db.ts` repointed                            |
| `supabase/migrations/`                                                                                 | `sql-migrations/legacy/supabase/`                    | `scripts/apply-spine-migrations.mjs` repointed                                                                |
| `create_kpi_signal_links.sql`                                                                          | `sql-migrations/legacy/adhoc/`                       | The two idempotency test scripts repointed                                                                    |
| `public/`                                                                                              | `docs/brand-assets/`                                 | Brand assets (logos, `llm.txt`, sitemaps); no app served the root folder                                      |
| `marketing-kit/`                                                                                       | `docs/marketing-kit/`                                |                                                                                                               |
| `content-lifecycle-bundle/`, `Claude outputs/`, `SpineInnovLabs - Memory/`                             | `docs/archive/…`                                     | Superseded content and agent handoff notes, kept as documents                                                 |
| Root notes, screenshots and configs (`## User.md`, `GOAL.md`, `MEMORY.md`, `LESSONS.md`, `plan.md`, …) | `docs/archive/root-files/`                           | Nothing referenced them                                                                                       |
| Root one-off scripts (`run_migrations*.sh`, `run-neon-*`, `check_migrations.*`, `neon.ts`, …)          | `scripts/adhoc/`                                     | Nothing referenced them; kept for reference                                                                   |
