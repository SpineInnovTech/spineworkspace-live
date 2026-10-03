# Evidence — Workbench Cloudflare Workers + Static Assets + Edge BFF

**Date:** 2026-10-03  
**Branch:** `cursor/multi-domain-estate-6413`  
**Trace:** SPINE-OPS · SPINE-UI · SPINE-DOC  
**Blast:** L2 (deploy fabric ADR + Edge BFF scaffold; no prod deploy)

## Decision

Founder direction locked in
`docs/canonical/adr/ADR-2026-10-03-01-workbench-cloudflare-workers-edge-bff.md`:

> Workbench = Cloudflare Workers + Static Assets + thin Edge BFF.  
> Browser → Workbench Edge → Service Bindings → Gateway / Spine services.  
> Do not split onto Vercel/Netlify unless a measured Workers incompatibility
> blocks release — and never let the frontend host become a second backend.

## What landed

| Artifact | Role |
| --- | --- |
| ADR-2026-10-03-01 | Binding decision + Next-on-Workers evaluation posture |
| `services/workbench/` | Edge BFF: `/health`, `/bootstrap`, `/api/*` → GATEWAY, ASSETS SPA |
| `services/workbench/public/` | Placeholder shell until `apps/web` CF build attaches |
| DNS readiness update | Work hosts → same Workbench Worker |

## Proof

```text
Proof: pnpm --filter @spineworkspace/workbench-edge test — 6/6 pass
Proof: pnpm --filter @spineworkspace/workbench-edge exec tsc --noEmit — clean
```

## Boundary

- No Wrangler prod/preview deploy from this change.
- No DNS mutation.
- `apps/web` remains Next.js 16 locally; OpenNext/vinext (or Vite) asset
  pipeline is the next seam (gap matrix 9b).
- Account360 QA hydrate fix is adjacent Workbench UI reliability work, not
  a hosting change.
