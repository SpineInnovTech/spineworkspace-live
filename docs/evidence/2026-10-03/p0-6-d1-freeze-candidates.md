# P0.6 D1 freeze candidates — Customer Zero connection audit

**Date:** 2026-10-03  
**Tenant:** `iw-customer-zero`  
**D1:** `ed1f534a-df1e-4783-8a74-8d6d70d067ff`  
**Source:** Cloudflare MCP execute (read-only D1 query)

## Summary

D1 `tenant_connections` for Customer Zero contains **five** active connections
(github, vercel, neon, descope, devin). **None** are CRM, support, or
communication providers required for C01/C14 renewal-risk certification.

## Observational candidates (One Access confirmation required)

| Freeze field | D1 candidate | Notes |
| --- | --- | --- |
| `workspace` | `iw-customer-zero` | From `tenant_connections.workspace_id` |
| `user` | `U3JTnantN8p3F9RWrVP55mp53Alh` | From `owner_actor_id` on all rows |

Do **not** auto-write these into the freeze without One Access confirmation.

## Certification blockers

1. **CRM** — no D1 row for eligible providers (`apollo`, `pipedrive-openapi`)
2. **Support** — no D1 row; not on eligible MCP surface — One Access mandatory
3. **Communication** — no D1 row for eligible providers (`gmail`, `google-calendar`, `google-workspace`)

## Replay

```bash
node scripts/p0-6-d1-freeze-candidates.mjs --from-json docs/evidence/2026-10-03/p0-6-d1-freeze-candidates.json
node scripts/p0-6-preflight-hints.mjs
node scripts/p0-6-preflight-field-guide.mjs --missing-only
```

## Boundary

This audit is observational evidence only. Operator must connect authorized
CRM/support/communication capabilities and populate vendor fields from One Access
before `p0-6-preflight-validate.mjs` can pass.
