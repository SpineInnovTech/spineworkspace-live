# Task #117 — Workbench App Router not-found recovery

**Date:** 2026-12-09  
**Branch:** `cursor/fix-web-not-found-638e` (PR #912)  
**Status:** Structural fix + regression guard landed; no production deploy

## Dual cause (locked)

1. **Structural.** `apps/web` lacked App Router `not-found.tsx`. Next/Turbopack then throws
   `PageNotFoundError: route not found /_not-found/page` (ENOENT) and `GET /` returns 500.
   Platform and marketing already ship `not-found.tsx`. Workbench only had
   `app/404-workspace/page.tsx`, which is **not** the App Router `/_not-found` boundary.
2. **Operational.** Turbopack logs "frequent file updates… waiting for filesystem to settle"
   under `node_modules`. Stale/incomplete `apps/web/.next` plus concurrent installs amplify
   the failure. Logs alone do not prove which factor fired first; both are real.

## Structural fix (shipped)

- `apps/web/app/not-found.tsx` — `052574332` on this branch; also present on
  `cursor/shared-surfaces-638e` @ `fdb564eca`.

## Regression guard (shipped)

- `apps/web/app-not-found.guard.test.ts` — fails if the file is missing or does not
  default-export a component (same pattern as `public-assets.guard.test.ts`).

```sh
pnpm --filter @spineworkspace/web exec vitest run app-not-found.guard.test.ts public-assets.guard.test.ts
```

Recorded local result (2026-12-09 cloud agent): **2 files / 5 tests passed**.

## Operational recovery (Replit / local Workbench)

Do not start Next while dependency installs are still churning.

1. Stop the Workbench / Next dev server (Ctrl+C).
2. Let `pnpm install` (or any concurrent install) finish completely.
3. Clear the stale Turbopack/Next cache: `rm -rf apps/web/.next`
4. From the **repo root**: `pnpm dev` (or the usual Workbench start script).
5. Confirm `GET /` is no longer 500 with `/_not-found/page` ENOENT.
6. Keep `apps/web/app/not-found.tsx` in tree permanently — the guard test enforces this.

## Boundary

- Source candidate only. No merge of PR #912 by this task. No production deploy.
- Guard does not bootstrap a full Next server; it proves the App Router module is present
  and importable.
- Live Replit/host acceptance after pull remains an operator step (recovery sequence above).

## Trace

SPINE-UI · Task #117 · PR https://github.com/SpineInnovTech/spineworkspace-live/pull/912
