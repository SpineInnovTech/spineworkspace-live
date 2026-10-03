# P0.6 Operator Next Steps — Live Certification

**Branch:** `cursor/p0-6-runtime-certification`  
**Release SHA:** `f77ded16a6e4883ae4286b479e25f8007bf97dc0`  
**Status:** Local gates PASS; **not** release-ready until freeze + live traces complete.

## 1. Deploy missing worker

Gateway prod declares `FOLDER_WATCHER` → `folder-watcher-prod`. Worker is **not** on the Cloudflare account.

```bash
pnpm exec wrangler deploy --config services/folder-watcher/wrangler.toml --env prod
node scripts/p0-6-capture-revisions.mjs --apply   # requires CLOUDFLARE_API_TOKEN
```

## 2. Populate pre-flight freeze (mandatory before C01)

Do **not** invent vendor names. Use One Access + registry hints:

```bash
node scripts/p0-6-preflight-hints.mjs
node scripts/p0-6-preflight-field-guide.mjs --missing-only
# Edit docs/evidence/2026-10-02/P0-6-PREFLIGHT-FREEZE.yaml
node scripts/p0-6-preflight-validate.mjs   # must exit 0
```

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
