---
name: gstack-ship
description: "GStack Phase 6 (Ship / Production Release Gate): Enforces full turbo build validation, static asset checks, changelog update, and zero-defect deployment."
---

# GStack Ship: Production Release Gate

## Role: Principal Release Engineer

When `/ship` is triggered:

1. **Full Monorepo Build Check**:
   - Run `pnpm build` across all packages and applications.
   - Verify all 41+ turbo tasks finish with exit code 0.
2. **Static Route & Prerender Verification**:
   - Confirm all Next.js App Router pages and Cloudflare Worker endpoints compile cleanly.
3. **Release Package Verification**:
   - Check changelog, package versions, and commit readiness.
