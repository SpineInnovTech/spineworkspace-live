# P0.6 Operator Next Steps — Live Certification

**Branch:** `main`
**Release SHA:** `dd180331` (see `P0-6-PREFLIGHT-FREEZE.yaml`)
**Status:** Local gates **23/23 pass** (1 known-fail pre-existing); **not** release-ready until freeze + live traces complete.

## 1. Deploy missing worker — **resolved**

`folder-watcher-prod` deployed (version 1 `ee258a28-4b84-47d0-9992-a0abb76dfa0c` @ 2026-10-03). Re-deploy after wrangler.toml changes:

```bash
pnpm exec wrangler deploy --config services/folder-watcher/wrangler.toml --env prod
```

## 2. Populate pre-flight freeze (mandatory before C01)

Do **not** invent vendor names. Use One Access + registry hints:

```bash
node scripts/p0-6-preflight-blockers.mjs              # aggregate validate + D1 + hints
node scripts/p0-6-preflight-scaffold.mjs --apply      # release_sha + tenant only
node scripts/p0-6-d1-freeze-candidates.mjs              # D1 connection audit (blockers)
node scripts/p0-6-ecosystem-freeze-candidates.mjs --write-template docs/evidence/2026-10-03/p0-6-preflight-freeze-operator-template.json
# Operator: confirm bindings in One Access, fill template JSON, set confirmed_by_one_access=true
node scripts/p0-6-preflight-apply.mjs --from docs/evidence/2026-10-03/p0-6-preflight-freeze-operator-template.json --confirm-one-access --dry-run
node scripts/p0-6-preflight-apply.mjs --from docs/evidence/2026-10-03/p0-6-preflight-freeze-operator-template.json --confirm-one-access
node scripts/p0-6-preflight-validate.mjs   # must exit 0
```

**D1 audit result (2026-10-03):** Customer Zero has **no** CRM, support, or
communication connections in D1. Operator must connect authorized providers
(apollo/pipedrive-openapi, One Access support path, gmail/google-calendar) before
C01 can start. See `docs/evidence/2026-10-03/p0-6-d1-freeze-candidates.md`.

Eligible Customer Zero MCP surface (hints only): apollo, gmail, google-calendar, iw-spine, pipedrive-openapi.

Support provider requires explicit One Access confirmation (Linear/HubSpot are disabled on CZ MCP surface).

## 3. Run live certification harnesses

After freeze validates:

```bash
node scripts/p0-6-c01-multi-source-harness.mjs
node scripts/p0-6-g42-host-install-harness.mjs
node scripts/p0-6-c14-harness.mjs
# Fill trace templates, then:
node scripts/p0-6-record-live-trace.mjs --cert C01 --from <filled.json>
node scripts/p0-6-record-live-trace.mjs --cert C10 --from <filled.json>
node scripts/p0-6-record-live-trace.mjs --cert C14 --from <filled.json>
```

## 4. External org actions (out-of-repo)

- Disconnect Vercel GitHub App (CI still runs failing Vercel deployment checks)
- Revoke Vercel secrets in Infisical; complete G45 rotation ledger
- Set `SUPERMEMORY_API_KEY` on `spineworkspace-continuity` for C13 live ingest

## 5. Re-verify gates

```bash
node scripts/p0-6-operator-runbook.mjs
node scripts/p0-6-certification-status.mjs
node scripts/verify-p0-6-certification.mjs
```

**PRODUCTION PROVEN** requires C00–C14 live dimensions + TRACEABILITY **Release-ready** — not claimed until operator steps above complete with timestamped evidence.
