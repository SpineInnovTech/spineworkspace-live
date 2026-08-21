# Roadmap

## Immediate (P0)

- **P0-1** Cloudflare token with `Secrets Store: Edit` → unblock `govern-prod→pipeline-prod→hermes-prod→gateway-prod`
- **P0-2** Hermès prod profile deploy (`services/hermes/wrangler.toml:146-224` ready, dry-run validated)

## Next (P1)

- Extend deployment 11 core → 52 services; verify 41 non-core `wrangler.toml` env sections
- D1→Neon migration completeness (R12) + `validateBoundaryGuard()` enforcement
- Remaining marketing vocab outside marketing surfaces
- `14A` full wiring: availability graph → capability eligibility → projection compiler order audit

## Package Hardening (this release)

- New `packages/adaptive-spine@1.1.0` — canonical Stages 0-17
- Reactivated `packages/context` (Stages 15-16), `loader` (Stage 8), `normalizer` (Stage 5), `orchestrator` (Stage 17)
- Standardized naming: `hub-controller-api→@integratewise/api`, `iw-spine-network→@integratewise/spine-network`, `integratewise-webhooks→@integratewise/webhooks`
- Removed backups `config-backup-*` / `lib-backup-*`; created `@integratewise/domain-shells`

## Docs

- `docs/site/content/14a-adaptive-algorithm.md` added; `mkdocs.yml` nav updated; `docs/architecture/14A_...md` canonical
- 10 Diataxis docs remain for non-core `wrangler.toml` verification stories
