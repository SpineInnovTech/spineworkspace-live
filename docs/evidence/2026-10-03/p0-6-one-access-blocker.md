# P0.6 — One Access confirm (Descope) — blocker closed

**Date:** 2026-10-03  
**Status:** **Superseded / Closed** — One Access for Customer Zero is **Descope**, not WorkOS

## Correction

The earlier “WorkOS MCP has no dashboard account” note was the **wrong authority path**.

| Authority | Role for Customer Zero |
| --- | --- |
| **Descope** | Sole One Access / primary IdentityAuthority (`config/auth/idp-registry.json`) |
| WorkOS MCP | Not CZ One Access — do not require `setup_account` for freeze confirm |

Gateway already validates Descope session JWTs (`services/gateway/src/descope-auth.ts`). Packages: `@spineworkspace/auth`, `@spineworkspace/descope-mcp`.

## How confirm completes

```bash
# Registry + freeze principal gate (no secrets)
node scripts/p0-6-one-access-descope-confirm.mjs --write

# Optional live management lookup when DESCOPE_* secrets are present
node scripts/p0-6-one-access-descope-confirm.mjs --live --write

# Apply freeze under Descope One Access
node scripts/p0-6-preflight-apply.mjs \
  --from docs/evidence/2026-10-03/p0-6-preflight-freeze-operator-template.json \
  --confirm-one-access --via-descope
```

Founder principal (Descope subject): `nirmal@spineworkspace.com` / `U3JTnantN8p3F9RWrVP55mp53Alh`.

Evidence: `p0-6-one-access-founder-attest.json` (`idp: descope`, `confirmed_by_descope: true`).

## Plane (unchanged Cap-First)

| Category | Plane | Value |
| --- | --- | --- |
| communication | host | `customer-io` / `host:devin:customer-io` |
| support | managed | `linear` / `linear_shawn-avowed` |
| CRM | managed | `pipedrive-openapi` / `pipedrive_faint-ninja` |

Host discovery + managed only. Do **not** open IW Nango to bypass One Access.

## Trace

`SPINE-AUTH` · `SPINE-CAP` · `SPINE-OPS`
