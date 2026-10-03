# context-fetch redeploy (v2)

**Date:** 2026-10-03
**Status:** Deployed; `resolveActiveTenant` present in live script
**Trace:** SPINE-OPS · SPINE-CTX · SPINE-AUTH
**Branch:** `main` (bundle includes hybrid tenant resolution)

## Deploy record

- Worker: `spineworkspace-context-fetch`
- Account: `a1bbbb12a32cdbb68dd170b09fe8b5f3`
- Version id: `14507084-dc01-40d2-bc92-a31e05b96e62` (version **2**)
- Created: `2026-10-03T09:12:47.564961Z` (source: api / upload)
- Bundle: 7 KV chunks, 92160 chars b64, string hash **2425094527**
- Script size (live GET): ~400616 chars module payload
- Method: Cloudflare MCP `execute` — KV-staged upload (`p06-context-fetch-v2`),
  hash-verified reassembly, multipart PUT. Staging keys deleted post-deploy.

## Code delta vs v1

v2 includes `resolveActiveTenant` hybrid lookup (`tenant_id`, `id`, `slug`) from
`services/context-fetch/src/resolve-active-tenant.ts`, aligning prod worker
with Customer Zero D1 provision (`iw-customer-zero` tenant + view registry).

Live script probe (MCP GET script content):

- `resolveActiveTenant`: **present**
- Hybrid tenant fields (`tenant_id` + `slug`): **present**

## Hash algorithm fix (deploy tooling)

Initial deploy attempt failed hash check: manifest used SHA256 digest bytes;
deploy step hashed the base64 **string** char-by-char. Local bundle matched KV;
only the checker algorithm was wrong.

Fixed in:

- `scripts/p0-6-mcp-kv-staged-deploy-context-fetch.mjs` — manifest uses string hash
- `scripts/p0-6-mcp-upload-runner.mjs` — verify uses same `>>> 0` string hash

## Live bindings

Same as v1 (DB + MEMORY + SPINE + VECTORIZE). See
`context-fetch-deploy-v1.md` for binding detail. Gateway `CONTEXT_FETCH`
routing remains a separate operator step (`gateway-redeploy-runbook.md`).

## Rollout / rollback

- Rollout: v2 is the active script version; gateway must bind `CONTEXT_FETCH`
  to this worker for first live invocation.
- Rollback: redeploy v1 bundle (`fc0714fd-c6a1-4aae-8bdf-1b740431e835`) or
  prior KV-staged artifact from `docs/evidence/2026-10-03/context-fetch-gzip.b64`.
- Freeze: update `runtime.context_fetch_revision` to v2 id in
  `P0-6-PREFLIGHT-FREEZE.yaml` and `p0-6-cloudflare-account-audit.json`.

## Proof

```text
Cloudflare MCP GET versions?per_page=1 → 14507084-dc01-40d2-bc92-a31e05b96e62 (number 2)
Cloudflare MCP GET script → resolveActiveTenant present, content_len 400616
node scripts/p0-6-mcp-kv-staged-deploy-context-fetch.mjs --print-meta → hash 2425094527, 7 chunks, 92160 bytes
node scripts/verify-p0-6-certification.mjs → 21 pass, 2 known-fail, 0 fail
```

## Boundary

Deploy proves worker existence, bundle integrity, and hybrid tenant code on
prod script. C00–C14 are not PRODUCTION PROVEN. No live Customer Zero trace.
Pre-flight freeze vendor fields (CRM/support/communication) still require One
Access operator confirmation. Gateway CONTEXT_FETCH wiring not executed here.
