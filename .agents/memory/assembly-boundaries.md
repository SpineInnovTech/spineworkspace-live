---
name: Assembly and authority boundaries
description: User-supplied product boundaries for assembling Spine Workspace in Replit.
---

The user's implementation plan says **"assembly-first, not rebuild-first."**

- Keep the existing Platform Console and the single Human/Twin Workbench application. No separate deployable app per domain for V1.
- Reuse shared SDK, contracts, design system, workbenches, domain manifests, and existing backend services. Do not introduce a competing Spine Workspace application.
- Replit is for development, assembly, testing, and previews. It must not become a second backend, identity system, or source of business truth.
- Gateway remains the backend entry point. Do not duplicate authentication, connector bindings, MCP registries, or the business-context database.
- No direct production database access from Replit. No direct AI writes to canonical business truth.
- Preserve working routes, existing build/deployment contracts, and application boundaries. Do not move or delete code before confirming ownership and dependencies.
- Keep the imported Spine applications in Next.js on Replit; do not convert them to Vite during main-branch synchronization.
- Production promotion requires explicit approval and the established reviewed release process.

**Why:** The user supplied these constraints to consolidate an existing product without duplicating authority or discarding working functionality. The user explicitly chose Next.js because the canonical monorepo and its routes should remain intact during selective synchronization.

**How to apply:** Before resuming migration, use the latest canonical repository and its current decisions. Prefer adapting existing implementations over generating replacements. Use Replit workflows to run and preview the existing Next.js apps. Environment limitations are blockers to report, not permission to change the product architecture.
