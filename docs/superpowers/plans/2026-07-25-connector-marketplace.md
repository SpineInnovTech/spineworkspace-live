# Connector Marketplace Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Publish a resilient, searchable marketplace from the connector implementations already in the monorepo and the connectors explicitly published in the Spine registry.

**Architecture:** Build a pure catalog merge layer, feed it from the existing connector package on the server, render it at the canonical `/marketplace` route, and expose the same model through a public API and manifest. The existing activation API remains the only write path.

**Tech Stack:** Next.js 16, React 18, TypeScript, Tailwind CSS v4, Vitest/Node test runner, IntegrateWise connector package, Spine store.

## Global Constraints

- The Spine remains the source of operational publication and connection truth.
- Code-only connectors are `preview`, never `available`.
- Credentials remain provider-owned; the marketplace stores governed references only.
- `/marketplace/spine` remains compatible through a redirect.
- No new runtime dependency is introduced.

---

### Task 1: Catalog model and merge behavior

**Files:**

- Create: `apps/web/src/lib/marketplace/catalog-types.ts`
- Create: `apps/web/src/lib/marketplace/catalog.ts`
- Test: `apps/web/src/lib/marketplace/catalog.test.ts`

- [ ] Write failing tests for ID normalization, available/preview status, Spine-only inclusion, deduplication, and search/filter behavior.
- [ ] Run `pnpm --filter @integratewise/web test:unit` and confirm the tests fail because the catalog module does not exist.
- [ ] Implement the pure catalog builder and filter functions.
- [ ] Re-run the unit tests and confirm they pass.

### Task 2: Server catalog adapter

**Files:**

- Create: `apps/web/src/lib/marketplace/catalog.server.ts`

- [ ] Import `getSerializableCatalog` from `@integratewise/connectors/catalog`.
- [ ] Merge package metadata with Spine registry entries through the pure catalog builder.
- [ ] Add static fallback package metadata for the two IntegrateWise marketplace packages.

### Task 3: Canonical route and public API

**Files:**

- Create: `apps/web/src/app/marketplace/page.tsx`
- Create: `apps/web/src/app/api/marketplace/catalog/route.ts`
- Modify: `apps/web/src/app/marketplace/spine/page.tsx`
- Create: `apps/web/public/marketplace/index.json`

- [ ] Load live Spine state when configured and degrade to the code catalog when unavailable.
- [ ] Expose the catalog as versioned JSON with cache headers.
- [ ] Redirect the legacy route to the canonical route.
- [ ] Publish a stable discovery manifest pointing to the page and API.

### Task 4: Marketplace UI

**Files:**

- Modify: `apps/web/src/app/marketplace/spine/_components/spine-marketplace.tsx`

- [ ] Add search and filter controls.
- [ ] Add available/preview and connection-state treatment.
- [ ] Disable activation for preview connectors.
- [ ] Add empty results and reset behavior.
- [ ] Preserve package activation and existing error handling.

### Task 5: Publication documentation and verification

**Files:**

- Create: `marketplace/PUBLISHING.md`

- [ ] Document owned, ChatGPT Plugin Directory, and MCP Registry publication paths.
- [ ] Run unit tests, typecheck, lint, and build.
- [ ] Create a pull request and inspect CI/deployment checks.
- [ ] Verify the deployed route and JSON endpoint before merging.
