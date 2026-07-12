# Workspace App Migration Plan

## Objective
Port 102 pages, 13 layouts, 60 components from `_reference/app/app/` into `apps/workspace/`, using `apps/web/` as base.

## Structure
- `apps/workspace/` uses Next.js with `src/` directory (same as apps/web)
- `@/*` maps to `./src/*`
- All reference app content goes under `apps/workspace/src/`

## Key Decisions
1. **Auth**: Keep working JWT auth from `apps/web/src/lib/api.ts` (localStorage token, calls gateway.integratewise.ai/api)
2. **Missing providers**: The reference app uses Clerk, Vercel Analytics, RBACProvider, DepartmentProvider — create minimal stubs so ported code compiles
3. **CSS**: Merge the reference app's globals.css (comprehensive design system) with our simpler one
4. **lib/utils.ts**: Create standard shadcn `cn()` utility (required by all UI components)
5. **Components**: Extract all 60 components from reference app into `src/components/`
6. **Pages**: Copy all 102 pages + 13 layouts maintaining Next.js App Router structure
7. **Cleanup**: Remove __MACOSX and .DS_Store files
8. **Import paths**: Reference app uses `@/components/...` and `@/lib/...` — these map correctly to `src/components/` and `src/lib/`

## Stages
1. Copy base config from apps/web
2. Create directory structure
3. Copy pages and layouts from reference app
4. Copy components from reference app
5. Create lib/utils.ts and stub providers
6. Preserve api.ts from apps/web
7. Create merged root layout
8. Clean up artifacts
9. Report results
