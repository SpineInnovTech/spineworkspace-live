# P0.6 live wiring audit (G08 / C03)

**Date:** 2026-10-03
**Status:** Integrated — prod bindings + Customer Zero D1 registry verified live
**Trace:** SPINE-OPS · SPINE-CTX
**Branch:** `cursor/p0-6-context-fetch-v2-6413`

## Verdict

Live Cloudflare account audit confirms the **wiring layer** for bounded active
context is deployed:

- Gateway **v6** binds `CONTEXT_FETCH` → `spineworkspace-context-fetch`
- Context-fetch **v2** (`resolveActiveTenant`) is the active script version
- Prod D1 holds `iw-customer-zero` tenant row plus **accounts** and **tickets**
  view registry entries (active)

This advances G08 from config-only to **Integrated** wiring proof. It does
**not** satisfy PRODUCTION PROVEN — signed `context:fetch` through the gateway
still requires operator auth credentials and populated pre-flight vendor fields.

## Live state (Cloudflare MCP `execute`, read-only)

| Check | Result |
| --- | --- |
| Gateway version | **6** — `7d5b163b-0849-4c6b-8a39-65387fa8e11e` |
| Gateway bindings | **48** incl. `CONTEXT_FETCH → spineworkspace-context-fetch` (production) |
| Context-fetch version | **2** — `14507084-dc01-40d2-bc92-a31e05b96e62` |
| D1 tenant `iw-customer-zero` | **active** (`id` + `tenant_id` aligned) |
| D1 view registry | **accounts**, **tickets** — both `active` |
| D1 `entity_spine` rows | **0** (hydration pending via Pipeline — expected pre-C01) |

## External HTTP boundary

Sandbox and VM curl probes to `gateway.spineworkspace.com` and
`spineworkspace-context-fetch.*.workers.dev` return **403** (edge policy /
workers.dev disabled). Live signed fetch must run from an operator environment
with One Access JWT + assertion secret — not from unauthenticated external HTTP.

## Proof

```text
Cloudflare MCP execute — GET gateway settings → CONTEXT_FETCH present (48 bindings)
Cloudflare MCP execute — GET versions → gateway v6, context-fetch v2
Cloudflare MCP execute — D1 query → tenant + 2 views for iw-customer-zero
node scripts/p0-6-live-wiring-audit.mjs --from-evidence — wiring_ok true
```

Machine-readable artifact: `docs/evidence/2026-10-03/p0-6-live-wiring-audit.json`

## Operator next step (signed fetch)

1. Populate pre-flight freeze vendor fields from One Access.
2. Mint authorized gateway session (demo or production One Access JWT).
3. `POST https://gateway.spineworkspace.com/api/v1/context:fetch` with bounded
   body for `iw-customer-zero` / `accounts` view.
4. Record trace via `node scripts/p0-6-record-live-trace.mjs --cert C01`.

## Boundary

Wiring + D1 registry only. C03 PRODUCTION PROVEN and C01 multi-source traces
remain blocked on operator freeze population and live harness execution.
