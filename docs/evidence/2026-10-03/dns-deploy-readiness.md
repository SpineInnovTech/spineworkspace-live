# Evidence — DNS / multi-host deploy readiness (no prod deploy)

**Date:** 2026-10-03  
**Branch:** `cursor/multi-domain-estate-6413`  
**Trace:** SPINE-OPS · SPINE-DOC  
**Blast:** L0 (docs / readiness only)

## Intent

Document the multi-subdomain estate host inventory and what must be true
before distinct DNS / Worker / app deploys. **No production DNS or Worker
deploy is performed in this change.**

## Estate classes (SSOT)

Source: `packages/workbench-config/src/domain-estate.ts`

| Class | Examples | Deploy posture |
| --- | --- | --- |
| Work projection | `sales`, `account-success`, `finance`, `ops`, … | Same common shell (`apps/web`); hostname → projection hint only |
| Work alias | `cs`→account-success, `businessops`→operations, `service`→support, `engineering`→productengineering | CNAME/alias to same shell; resolve via `estateProjectionIdForLabel` |
| Common control | `auth`, `onboarding`/`activation`, `connector`, `platform`, `mcp`, `marketplace`, `admin` | Distinct services / routes; never Work projections |
| Internal | `docs`, `orgmemory`, `portfolio`, `changelog`, `blog` | IW-owned surfaces; not Role×Dept Work |
| Corporate | `www`, `security`, `developers`, `status` | Apex presence |

## Prerequisites before DNS cutover

1. Wildcard or explicit records for `*.spineworkspace.com` covering Work + alias labels.
2. Distinct hosts for common-control surfaces point at the owning app/service
   (`auth`, `platform`, `mcp`, `marketplace`, `admin`, `connector`, `onboarding`).
3. Gateway `HOST_TO_PROJECTION` / estate labels stay the authority for Work hints;
   hostname never grants entitlements.
4. Preview verify first; prod deploy only on founder instruction.
5. Founder lock still open if TARGET primaries (`businessops` / `service`) should
   replace aliases rather than remain aliases → `operations` / `support`.

## Boundary

- No Cloudflare DNS API calls.
- No Wrangler prod deploy.
- No certificate or custom-hostname mutation.
