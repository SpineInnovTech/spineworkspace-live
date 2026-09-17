# Cloudflare token exposure inventory — 2026-09-18

**Status:** Inventory complete · Rotation pending (manual, owner-performed)
**Scope:** All `cfut_` / `cfat_` Cloudflare API tokens and the R2 S3 keypair exposed via committed files and chat transcripts.
**Rule:** No token values are recorded in this document. Credentials are identified by prefix class and file location only.

## Exposed credentials (11 distinct literals → ~10 logical credentials)

| # | Class | Source of exposure | Notes |
| - | ----- | ------------------ | ----- |
| 1 | `cfut_` | `scripts/deploy-mcp-gateway.sh` (committed) | Hardcoded `CLOUDFLARE_API_TOKEN` export, line 5 |
| 2 | `cfut_` (read-all) | `docs/zcode-sessions/v2-sessions/6ac2a0dc4410/claude-import-*.json` (committed) | Session artifact, turn 6 paste |
| 3 | `cfut_` (Workers AI) | same JSON | |
| 4 | `cfut_` (zone DNS edit) | same JSON | |
| 5 | `cfut_` (Workers edit) | same JSON | |
| 6 | `cfut_` (Workers edit, 2nd) | same JSON | |
| 7 | `cfut_` (Tunnel + D1) | same JSON | |
| 8 | `cfat_` (account token) | same JSON | |
| 9 | `cfut_` (kimi) | `docs/architecture/SPINEWORKSPACE_SUBDOMAIN_ARCHITECTURE.md` line 329 (committed) + chat paste | Chat-pasted literal differs from doc literal by one character — possibly transcription truncation; treat both as compromised |
| 10 | `cfut_` (gateway) | chat paste only | Not found in any committed file |
| 11 | `cfat_` + R2 S3 keypair (access key id + secret) | chat paste only | Standing R/W to object storage; does not self-expire |

## Consumer / storage locations

| Surface | Finding | Disposition |
| ------- | ------- | ----------- |
| `scripts/deploy-mcp-gateway.sh` | Live token hardcoded | **Scrubbed** — now requires `CLOUDFLARE_API_TOKEN` from environment |
| `docs/zcode-sessions/.../claude-import-*.json` | 7 token literals committed | **Redacted in place**; literals remain in git history → rotation is the mitigation |
| `docs/architecture/SPINEWORKSPACE_SUBDOMAIN_ARCHITECTURE.md` | kimi literal | **Scrubbed** |
| `.env` / `.env.local` / `.envrc` / `.envrc.mise` | 0 exposed literals; `.env` holds `CLOUDFLARE_ACCOUNT_ID` + `AI_GATEWAY_ID` only; `.envrc` placeholder | Clean — verify at rotation time that the operator's env holds the *new* token |
| `~/.iw/secrets.env` | absent | — |
| Shell history (`~/.zsh_history`, `~/.bash_history`) | 0 matches | Clean |
| `~/.wrangler/config/default.toml` | 0 matches | Clean |
| `~/.agents`, `~/.claude` | 0 matches | Clean |
| `~/.codeium/database/.../embedding_database.sqlite` | ≥1 `cf` token literal inside Windsurf IDE embedding index | **Owner action** — purge/re-index IDE database |
| `~/.local/share/devin/cli/summaries/history_5981*.md`, `history_e7d3*.md` | `cf` token literals in CLI session summaries | **Owner action** — delete or redact summary files |
| GitHub Actions secrets (`integratewise/integratewise-live`) | `CLOUDFLARE_API_TOKEN` set 2026-07-14 | **Update after rotation** — consumed by `ci-cd.yml`, `cleanup-workers.yml`, `deploy-cloudflare.yml`, `deploy-workers.yml` |
| Cloudflare Worker secrets | **Unverified** — API check (`GET /accounts/{id}/workers/scripts/{name}/secrets`) interrupted; credential scope unconfirmed | Owner: `wrangler secret list` per Worker, or dashboard → Workers → Settings → Variables |
| AWS Secrets Manager / SSM | `aws` CLI not installed locally; target-state migration not yet landed | Owner action post-rotation |
| MCP/agent runtime configs (`~/.config/devin`) | 0 matches | Clean |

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
