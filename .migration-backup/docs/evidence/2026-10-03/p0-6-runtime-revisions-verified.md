# P0.6 runtime revisions — live verify (C00)

**Date:** 2026-10-03  
**Source:** Cloudflare Workers Versions API via MCP execute

## Result

All seven certification worker revision ids in
`docs/evidence/2026-10-02/P0-6-PREFLIGHT-FREEZE.yaml` match live prod versions.

| Worker | Version | Revision id |
| --- | --- | --- |
| spineworkspace-gateway | 7 | `682c90c6-5fc2-477a-9838-0b3a62c1cf4b` |
| spineworkspace-pipeline | 2 | `980ecefe-1b7b-43e2-9696-6b7c475e50b4` |
| spineworkspace-hermes | 3 | `e21f7475-8a5e-4266-8edd-041e72213953` |
| spineworkspace-context-fetch | 3 | `2df2c0f4-bc49-4bf1-bb56-4541997b5ffe` |
| mcp-connector-prod | 11 | `dc916af0-a9b4-4947-a152-a7b9661ecfce` |
| spineworkspace-continuity | 2 | `d5823004-bd64-4092-8651-0c3234700f29` |
| spineworkspace-intelligence | 2 | `911e0615-debd-46c8-8a0e-bd2871436287` |

## Proof

```bash
node scripts/p0-6-capture-revisions.mjs \
  --from-json docs/evidence/2026-10-03/p0-6-runtime-revisions-live.json \
  --verify
# verify: PASS
```

Artifact: `docs/evidence/2026-10-03/p0-6-runtime-revisions-live.json`

## Boundary

Revision verify proves deploy target alignment at audit time — not CRM/support
wiring, not live trace lineage, not PRODUCTION PROVEN for C00–C14 holistically.
