# P0.6 live wiring audit (G08 / C03)

**Date:** 2026-10-03
**Status:** Integrated — prod bindings, assertion secret, and Customer Zero D1 registry verified live
**Trace:** SPINE-OPS · SPINE-CTX · SPINE-AUTH
**Branch:** `cursor/p0-6-context-fetch-v2-6413`

## Verdict

Live Cloudflare account audit confirms the **wiring + auth layer** for bounded
active context is deployed:

- Gateway **v7** binds `CONTEXT_FETCH` → `spineworkspace-context-fetch`
- Gateway **v7** binds `CONTEXT_FETCH_ASSERTION_SECRET` (Secrets Store)
- Context-fetch **v3** binds the same assertion secret for verification
- Prod D1 holds `iw-customer-zero` tenant row plus **accounts** and **tickets**
  view registry entries (active)

This advances G08 from config-only to **Integrated** wiring proof with auth
path available. It does **not** satisfy PRODUCTION PROVEN — signed
`context:fetch` through the gateway still requires operator JWT and populated
pre-flight vendor fields.

## Live state (Cloudflare MCP `execute`, read-only)

| Check | Result |
| --- | --- |
| Gateway version | **7** — `682c90c6-5fc2-477a-9838-0b3a62c1cf4b` |
| Gateway bindings | **49** incl. `CONTEXT_FETCH` + `CONTEXT_FETCH_ASSERTION_SECRET` |
| Context-fetch version | **3** — `2df2c0f4-bc49-4bf1-bb56-4541997b5ffe` |
| Context-fetch bindings | **5** incl. `CONTEXT_FETCH_ASSERTION_SECRET` |
| Secrets Store secret | `CONTEXT_FETCH_ASSERTION_SECRET` — **active** |
| D1 tenant `iw-customer-zero` | **active** (`id` + `tenant_id` aligned) |
| D1 view registry | **accounts**, **tickets** — both `active` |
| D1 `entity_spine` rows | **0** (hydration pending via Pipeline — expected pre-C01) |
| `auth_ready` | **true** |

See also: `context-fetch-assertion-secret-binding.md`

## External HTTP boundary

Sandbox and VM curl probes to `gateway.spineworkspace.com` and
`spineworkspace-context-fetch.*.workers.dev` return **403** (edge policy /
workers.dev disabled). Live signed fetch must run from an operator environment
with One Access JWT — not from unauthenticated external HTTP.

## Proof

```text
Cloudflare MCP execute — GET gateway settings → 49 bindings, assertion secret present
Cloudflare MCP execute — GET context-fetch settings → 5 bindings, assertion secret present
Cloudflare MCP execute — secrets store → CONTEXT_FETCH_ASSERTION_SECRET active
Cloudflare MCP execute — D1 query → tenant + 2 views for iw-customer-zero
node scripts/p0-6-live-wiring-audit.mjs --from-evidence — wiring_ok true, auth_ready true
```

Machine-readable artifact: `docs/evidence/2026-10-03/p0-6-live-wiring-audit.json`

## Operator next step (signed fetch)

1. Populate pre-flight freeze vendor fields from One Access.
2. Mint authorized gateway session (demo or production One Access JWT).
3. `POST https://gateway.spineworkspace.com/api/v1/context:fetch` with bounded
   body for `iw-customer-zero` / `accounts` view.
4. Record trace via `node scripts/p0-6-record-live-trace.mjs --cert C01`.

## Boundary

Wiring + assertion secret + D1 registry only. C03 PRODUCTION PROVEN and C01
multi-source traces remain blocked on operator freeze population and live
harness execution.
