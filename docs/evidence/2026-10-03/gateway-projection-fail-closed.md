# Gateway projection binding fail-closed (2026-10-03)

## Change

`projectionAuthorityPorts` no longer invokes in-process `AuthorityResolver` / `AudienceResolver` when `PROJECTION_AUTHORITY` or `PROJECTION_AUDIENCE` service bindings are absent. Inline resolvers require explicit `PROJECTION_INLINE_RESOLVERS=true` (local dev only).

## Proof

```text
pnpm --filter ./services/gateway exec vitest run src/projections.test.ts src/gateway.test.ts — 192/192 pass
```

Includes outer Gateway tests:

- `fails closed when PROJECTION_AUTHORITY is missing` → 503, zero Spine reads
- `fails closed when PROJECTION_AUDIENCE is missing` → 503, zero Spine reads

## Boundary

Deployed Workers with wrangler service bindings unchanged. No production deploy performed.

## Trace

SPINE-PROJ · SPINE-AUTH
