# Cursor handoff — 2026-10-08T0800Z

## Declaration

I have read the SpineInnovLabs constitutional documents.

## Identity lock (applied)

| Layer | Name |
| --- | --- |
| Parent | Spine InnovLabs |
| Product | SpineWorkspace |
| Product hosts | `*.spineworkspace.com` |
| Agent declaration | I have read the SpineInnovLabs constitutional documents |
| Continuity folder | `SpineInnovLabs - Memory/` |
| Canon file | `docs/canonical/00-SPINEWORKSPACE-SPINEINNOVLABS-CANON.md` |
| Retired | `integratewise.ai`, IntegrateWise as a live brand |

## Not renamed (live Cloudflare inventory)

Worker / D1 / KV / R2 / queue / Vectorize names such as `integratewise-hermes-test` stay as resource IDs. Changing them without a Cloudflare rename would break bindings.

`RETIRED_PUBLIC_ROOTS` still lists `integratewise.ai` so the compiler can reject it.

## Proof

- `node scripts/check-architecture-boundaries.mjs` — all pass
- `pnpm --filter @spineworkspace/config exec vitest run src/public-hosts.test.ts` — 4/4 pass

## Do not

- Deploy prod
- `pnpm install` (JFrog routing not ready)
- Slice 6/7
