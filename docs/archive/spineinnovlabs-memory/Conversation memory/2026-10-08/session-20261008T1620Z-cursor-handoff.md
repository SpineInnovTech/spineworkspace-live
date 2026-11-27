# Handoff — 2026-10-08T1620Z — telemetry runtime exposure closed

**Agent:** Cursor Grok 4.7
**Branch:** `dev` at `24703312b` + pending docs commit (`9e50e5757` base)
**Profile:** Development Environment — **live security operation performed on the deployed telemetry Worker**
**Deployed:** TEST Workers unchanged. The deployed telemetry worker still runs the old build; its **public route is now disabled**.

## Declaration

I have read the SpineInnovLabs constitutional documents.

## Security operation (P0 per review)

- **Exposure confirmed live**: `https://spineworkspace-telemetry.connect-a1b.workers.dev/api/logs` returned HTTP 200 unauthenticated with raw `worker_logs` rows (June-era through today; contents not reproduced). The deployed build pre-dates PR #380.
- **Remediated live**: workers.dev subdomain disabled via the Cloudflare API. `PATCH` is rejected for the user-token auth scheme (10405); `POST /workers/scripts/spineworkspace-telemetry/subdomain {"enabled":false}` succeeded → `{"enabled": false, "previews_enabled": false}`.
- **Verified closed**: public re-probe 404 after propagation + authoritative settings read.
- Vault notes: `CLOUDFLARE_API_TOKEN` in `iw-providers` prod is a valid `cfut_` user token; the Infisical CLI stdout carries an npm update banner — token extraction must filter for the `cfut_` line. The vault-held **Neon** credential rotation is still pending (pasted in chat earlier).

## Evidence

- Runtime remediation (separate from the source fix, per review): `docs/evidence/2026-10-08/telemetry-runtime-exposure-remediated.md`
- Source fix: `docs/evidence/2026-10-08/cloudflare-native-cicd-adoption.md` (PR #380)
- CHANGELOG: runtime section added under [Unreleased] → Security

## Residuals

1. Redeploy the reviewed telemetry build at the next TEST/prod deploy (`workers_dev = false` is in wrangler.toml now).
2. Review/purge retained `worker_logs` rows (spine-cache D1) under the ADR-03 retirement sequence — contents may include business-context payloads; exposure window 2026-06-02 → 2026-10-08.
3. Review telemetry request metrics for the exposure window (read counts unauthenticated).
4. MCP registry decision implemented: extension-local servers (gitkraken/gitlens, kilo, visualization, notebooks, data-agent-kit) stay IDE-local — no L1 registration.
5. Neon: reuse the existing database; inspect its schema before creating anything; rotate the pasted credential.

## Next (unchanged order)

1. TEST Gateway/Store/app deploys (post-024 + post-schema-compat + telemetry build).
2. Descope health → T1 → T2 → T3.
3. Workers Builds dashboard connection per ADR-03 (spinemarketing first).
4. Prod `PRAGMA` audit before any prod migration.

**Invariant:** runtime verification is separate evidence from source fixes; no public log surface exists.