# Marketing site alignment (2026-10-06)

## Scope

Full `apps/marketing` alignment to Component Catalogue + homepage brief:

- Work-centered, host-first narrative
- Claim validation gate on interior pages
- Unified public nav (Product · How it works · Solutions · Trust · Pricing)
- Solution pages from `PUBLIC_SOLUTIONS` when legacy workbench map missing
- Removed fabricated outcome metrics from route proof sections

## Proof

```text
pnpm --filter @spineworkspace/marketing test
```

## Canon

- `docs/marketing/HOMEPAGE-BRIEF-2026-10-06.md`
- `docs/marketing/MARKETING-CLAIM-VALIDATION-GATE.md`
- `apps/marketing/lib/marketing-site-copy.ts`

## Boundary

Browser visual QA not run in this evidence pass. Supermemory sync optional via `scripts/marketing-sync-supermemory.mjs` when `SUPERMEMORY_API_KEY` is set.
