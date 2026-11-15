# T1 — operator Descope / Cloudflare check (2026-10-07)

**Session:** TEST lane GO implementation  
**CLOUDFLARE_API_TOKEN:** unset (wrangler OAuth path)

## Verified in-repo

| Check | Result |
| --- | --- |
| `config/environments/test.yaml` Descope project | `P3KImUawqbaEhUX8Ihoep2ojGTNt` |
| `services/gateway/wrangler.toml` `[env.test.vars]` `DESCOPE_PROJECT_ID` | `P3KImUawqbaEhUX8Ihoep2ojGTNt` (matches test YAML) |
| `PROJECTION_AUTHORITY` test binding | `projection-test` (aligned with `services/projection/wrangler.toml`) |

## Operator pending (blocks full UAT_BEARER mint)

| Item | Status |
| --- | --- |
| `INFISICAL_TOKEN` in agent shell | **Not set** — `scripts/vault-get.ts DESCOPE_MANAGEMENT_KEY` skipped |
| `DESCOPE_MANAGEMENT_KEY` live validity | **Unverified this session** — prior evidence: 401 against Descope API until rotated in console + Infisical |

**Action:** Rotate management key in Descope → update Infisical `iw-providers` → re-run vault-get (metadata only) → mint `UAT_BEARER` for dry-run.

Boundary: No secret values recorded in this artifact.
