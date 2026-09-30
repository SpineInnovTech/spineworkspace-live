# Cloudflare token exposure inventory — 2026-09-18

**Status:** Inventory complete · Rotation pending (manual, owner-performed)
**Scope:** All `cfut_` / `cfat_` Cloudflare API tokens and the R2 S3 keypair exposed via committed files and chat transcripts.
**Rule:** No token values are recorded in this document. Credentials are identified by prefix class and file location only.

## Exposed credentials (11 distinct literals → ~10 logical credentials)

| #   | Class                                            | Source of exposure                                                                             | Notes                                                                                                                        |
| --- | ------------------------------------------------ | ---------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| 1   | `cfut_`                                          | `scripts/deploy-mcp-gateway.sh` (committed)                                                    | Hardcoded `CLOUDFLARE_API_TOKEN` export, line 5                                                                              |
| 2   | `cfut_` (read-all)                               | `docs/zcode-sessions/v2-sessions/6ac2a0dc4410/claude-import-*.json` (committed)                | Session artifact, turn 6 paste                                                                                               |
| 3   | `cfut_` (Workers AI)                             | same JSON                                                                                      |                                                                                                                              |
| 4   | `cfut_` (zone DNS edit)                          | same JSON                                                                                      |                                                                                                                              |
| 5   | `cfut_` (Workers edit)                           | same JSON                                                                                      |                                                                                                                              |
| 6   | `cfut_` (Workers edit, 2nd)                      | same JSON                                                                                      |                                                                                                                              |
| 7   | `cfut_` (Tunnel + D1)                            | same JSON                                                                                      |                                                                                                                              |
| 8   | `cfat_` (account token)                          | same JSON                                                                                      |                                                                                                                              |
| 9   | `cfut_` (kimi)                                   | `docs/architecture/SPINEWORKSPACE_SUBDOMAIN_ARCHITECTURE.md` line 329 (committed) + chat paste | Chat-pasted literal differs from doc literal by one character — possibly transcription truncation; treat both as compromised |
| 10  | `cfut_` (gateway)                                | chat paste only                                                                                | Not found in any committed file                                                                                              |
| 11  | `cfat_` + R2 S3 keypair (access key id + secret) | chat paste only                                                                                | Standing R/W to object storage; does not self-expire                                                                         |

## Consumer / storage locations

| Surface                                                                   | Finding                                                                                                                    | Disposition                                                                                                               |
| ------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| `scripts/deploy-mcp-gateway.sh`                                           | Live token hardcoded                                                                                                       | **Scrubbed** — now requires `CLOUDFLARE_API_TOKEN` from environment                                                       |
| `docs/zcode-sessions/.../claude-import-*.json`                            | 7 token literals committed                                                                                                 | **Redacted in place**; literals remain in git history → rotation is the mitigation                                        |
| `docs/architecture/SPINEWORKSPACE_SUBDOMAIN_ARCHITECTURE.md`              | kimi literal                                                                                                               | **Scrubbed**                                                                                                              |
| `.env` / `.env.local` / `.envrc` / `.envrc.mise`                          | 0 exposed literals; `.env` holds `CLOUDFLARE_ACCOUNT_ID` + `AI_GATEWAY_ID` only; `.envrc` placeholder                      | Clean — verify at rotation time that the operator's env holds the _new_ token                                             |
| `~/.iw/secrets.env`                                                       | absent                                                                                                                     | —                                                                                                                         |
| Shell history (`~/.zsh_history`, `~/.bash_history`)                       | 0 matches                                                                                                                  | Clean                                                                                                                     |
| `~/.wrangler/config/default.toml`                                         | 0 matches                                                                                                                  | Clean                                                                                                                     |
| `~/.agents`, `~/.claude`                                                  | 0 matches                                                                                                                  | Clean                                                                                                                     |
| `~/.codeium/database/.../embedding_database.sqlite`                       | ≥1 `cf` token literal inside Windsurf IDE embedding index                                                                  | **Owner action** — purge/re-index IDE database                                                                            |
| `~/.local/share/devin/cli/summaries/history_5981*.md`, `history_e7d3*.md` | `cf` token literals in CLI session summaries                                                                               | **Owner action** — delete or redact summary files                                                                         |
| GitHub Actions secrets (`spineworkspace/spineworkspace-live`)               | `CLOUDFLARE_API_TOKEN` set 2026-07-14                                                                                      | **Update after rotation** — consumed by `ci-cd.yml`, `cleanup-workers.yml`, `deploy-cloudflare.yml`, `deploy-workers.yml` |
| Cloudflare Worker secrets                                                 | **Unverified** — API check (`GET /accounts/{id}/workers/scripts/{name}/secrets`) interrupted; credential scope unconfirmed | Owner: `wrangler secret list` per Worker, or dashboard → Workers → Settings → Variables                                   |
| AWS Secrets Manager / SSM                                                 | `aws` CLI not installed locally; target-state migration not yet landed                                                     | Owner action post-rotation                                                                                                |
| MCP/agent runtime configs (`~/.config/devin`)                             | 0 matches                                                                                                                  | Clean                                                                                                                     |

## Controlled rotation runbook (owner-performed)

For **each** credential, one at a time:

1. Roll or delete+recreate at https://dash.cloudflare.com/profile/api-tokens — `cfut_`/`cfat_` tokens live under the user profile; the R2 S3 keypair revokes at **R2 → Manage R2 API Tokens**.
2. Immediately update every consumer: `~/.iw/secrets.env` (create if adopting the `load-keychain.sh` convention), local env, `CLOUDFLARE_API_TOKEN` GitHub secret, any Worker secret.
3. Verify end-to-end before rotating the next:
   - Workers AI token → `POST /accounts/{id}/ai/v1/chat/completions` returns 200
   - Deploy token → `wrangler whoami` succeeds and `wrangler deployments list` works
   - Gateway token → gateway Worker health endpoint 200
4. Confirm old literal is dead: `GET /user/tokens/verify` → 401/9109.
5. Purge residual copies: IDE embedding DB, Devin summary files, any notes/chat exports.

**AWS target state (post-rotation):** `Cloudflare token → AWS Secrets Manager → ECS task/agent runtime`; GitHub Actions authenticates via AWS OIDC and does not hold the Cloudflare token unless a deploy step specifically requires it.

## Evidence boundary

- The configured `cloudflare-api` MCP credential returns `9109 Unauthorized` on `/user/tokens` and `/accounts/{id}/tokens` — no token-management authority. This is the intended least-privilege posture; do not widen it to automate rotation.
- No token values were written to this file, to git, or to any artifact produced by this session.
- Rotation cannot be verified from this session (no permitted token-management path); verification steps above are owner-performed.

---

## Incident status and closure criteria (2026-09-18 addendum)

```text
HEAD scrubbed        ≠ incident closed
credentials rotated  = incident contained
consumers verified   = incident operationally closed
```

**Deployment freeze:** credential-dependent deployment changes are frozen until rotation completes. **Tranche 11 (`projects + documents` view adapters) is held** under the single-writer lock and resumes only after live rotations and consumer verification are done.

**Git history:** not rewriting at this time — rotation neutralizes the literals; a rewrite is disruptive and does not substitute for rotation. Revisit only if the repo is broadly cloned/shared or compliance requires it.

### Rotation ledger

Four fields per credential — no secret values, no distinguishing prefixes beyond the label needed to tell credentials apart.

| credential_id / label                                                   | Consumer locations                                                                   | Rotation timestamp | Post-rotation verification                                                           |
| ----------------------------------------------------------------------- | ------------------------------------------------------------------------------------ | ------------------ | ------------------------------------------------------------------------------------ |
| `cfut` — deploy script token (was hardcoded in `deploy-mcp-gateway.sh`) | local env `CLOUDFLARE_API_TOKEN`; GitHub secret `CLOUDFLARE_API_TOKEN` (4 workflows) | _pending_          | `wrangler whoami` + `wrangler deployments list`                                      |
| `cfut` — "read all resources" (session JSON)                            | unknown — verify before rotate                                                       | _pending_          | `GET /user/tokens/verify` on new literal                                             |
| `cfut` — Workers AI (session JSON)                                      | Workers AI callers; `CLOUDFLARE_WORKERS_AI_TOKEN` env                                | _pending_          | `POST …/ai/v1/chat/completions` 200                                                  |
| `cfut` — zone DNS edit (session JSON)                                   | unknown — likely deploy scripts                                                      | _pending_          | DNS read on `spineworkspace.com` zone                                                |
| `cfut` — Workers edit #1 (session JSON)                                 | wrangler deploys                                                                     | _pending_          | `wrangler deployments list`                                                          |
| `cfut` — Workers edit #2 (session JSON)                                 | wrangler deploys                                                                     | _pending_          | `wrangler deployments list`                                                          |
| `cfut` — Tunnel + D1 (session JSON)                                     | cloudflared config; D1 deploys                                                       | _pending_          | tunnel `cloudflared tunnel list`; `wrangler d1 list`                                 |
| `cfat` — account token (session JSON)                                   | unknown                                                                              | _pending_          | `GET /accounts/{id}/tokens/verify` on new literal                                    |
| `cfut` — kimi (arch doc + chat)                                         | Workers AI callers; gateway runtime                                                  | _pending_          | `POST …/ai/v1/chat/completions` 200                                                  |
| `cfut` — gateway (chat only)                                            | IW gateway runtime / agent callers                                                   | _pending_          | gateway Worker health 200                                                            |
| `cfat` — account token (chat only)                                      | unknown                                                                              | _pending_          | `GET /accounts/{id}/tokens/verify` on new literal                                    |
| R2 S3 keypair (chat only)                                               | any S3 client using `*.r2.cloudflarestorage.com`; possibly backup/loader scripts     | _pending_          | list-buckets call with new keypair; old keypair revoked at R2 → Manage R2 API Tokens |

### Remaining owner actions after rotations

1. `wrangler secret list` on every deployed Worker — the API surface for secret enumeration was not verified from this session.
2. Update GitHub Actions `CLOUDFLARE_API_TOKEN` and re-run a deploy workflow to confirm authentication.
3. Purge residual copies: Windsurf `~/.codeium/database/.../embedding_database.sqlite`; `~/.local/share/devin/cli/summaries/history_5981*.md` and `history_e7d3*.md`; any exported env files or notes.
4. Migrate the surviving secret set into AWS Secrets Manager/SSM as part of the AWS dev move (GitHub Actions → AWS OIDC; Actions stops holding the Cloudflare token unless a deploy step requires it).

---

## Secrets-store topology (2026-09-18 addendum)

Infisical (app.infisical.com, SpineWorkspace org `8c667de9-…`) is now the
canonical store. Two projects, by design:

| Project        | workspaceId                       | Purpose                                                                                                                                                                                    |
| -------------- | --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `IW`           | `dc298d2a-…`                      | IW service keys only — project-wide `iw-rules` validation enforces `iw_sk_(live\|test)_org_*` values. Holds `mcp`. Repo `.infisical.json` points here.                                     |
| `iw-providers` | `6b21acb7-…` (created 2026-09-18) | Provider credentials — all 24 `registry.yaml` entries + `CLOUDFLARE_WORKERS_AI_TOKEN` seeded in `dev` and `prod` as `PENDING_ROTATION` (account IDs filled; they are config, not secrets). |

**Rotation update path (per ledger row):**

```bash
# from any dir whose .infisical.json points at iw-providers (e.g. a dedicated ops dir):
infisical secrets set <KEY>=<new-value> --env prod
# consumers pull at runtime — no literal touches files or chat:
infisical run --env prod -- <command>
# or sync into local env via scripts/sync-local-env.sh once it targets this project
```

**Consolidation note:** the eight ad-hoc tokens from the session JSON collapse
into the declared entries — `CLOUDFLARE_API_TOKEN` (deploy/DNS/Workers/Tunnel
ops), `CLOUDFLARE_WORKERS_AI_TOKEN` (model calls), `R2_ACCESS_KEY_ID` +
`R2_SECRET_ACCESS_KEY` (object storage). Revoke the ad-hoc literals rather than
recreating them one-for-one; recreate only what a real consumer needs.

**Follow-up:** `scripts/sync-local-env.sh` / `secrets-manager.sh` currently
resolve the `IW` project via repo `.infisical.json`; they need a second project
context (or `--projectId 6b21acb7-…`) to pull provider secrets. Update when the
first rotated value lands.
