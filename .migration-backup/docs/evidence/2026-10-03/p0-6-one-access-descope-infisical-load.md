# P0.6 One Access — Descope credentials via Infisical

**Date:** 2026-10-03  
**Program:** P0.6 One Access live confirm  
**Authority:** Descope (Customer Zero IdP) — WorkOS not required  
**Vault:** Infisical `iw-providers` (`6b21acb7-79c9-48bf-82e7-bf1a4dc9c031`) env `prod` path `/`

## What this proves

- Confirm script can load `DESCOPE_PROJECT_ID` + `DESCOPE_MANAGEMENT_KEY` from Infisical when `INFISICAL_TOKEN` is present (`--from-infisical`).
- Without `INFISICAL_TOKEN`, `--from-infisical` fails closed (exit 2); registry/template/freeze still pass in default mode.
- No secret values are printed — only key names, fingerprints, and pass/fail.

## Commands run

```bash
node --test scripts/p0-6-one-access-descope-confirm.test.mjs
# 3/3 pass (includes --from-infisical without token → exit 2)

node scripts/p0-6-one-access-descope-confirm.mjs --json
# ok=true (registry gate; live skipped)

node scripts/p0-6-one-access-descope-confirm.mjs --from-infisical --json
# ok=false; live.vault.token_present=false (agent env lacked INFISICAL_TOKEN)
```

## Resolution

Agent received `DESCOPE_PROJECT_ID` + `DESCOPE_MANAGEMENT_KEY` (Infisical-sourced)
directly in env. Live confirm used `--live` (credentials_source=env):

```bash
node scripts/p0-6-one-access-descope-confirm.mjs --live --write --json
# live.ok=true · subject U3JTnantN8p3F9RWrVP55mp53Alh · loginId founder@spineworkspace.com
```

See `p0-6-one-access-descope-live.md`.

## Boundary

- Does not invent IW-owned Nango connectors.
- Does not treat WorkOS as Customer Zero One Access.
