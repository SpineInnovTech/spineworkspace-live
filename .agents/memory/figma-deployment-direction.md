---
name: Figma-to-deployment pipeline
description: The adopted source and deployment model for SpineWorkspace across design and development tools.
---

Figma Make is the primary UI design, generation, refinement, and approval environment. The canonical GitHub repository owns versioned source, contracts, tests, and release manifests. Start the deployment path with Figma → GitHub → Replit; add Lovable next and v0 for supported UI workflows.

A single Spine Deployment Bridge should manage source versions, target-specific adapters, environment configuration, deployment status, and rollback. Automatic preview deployment is appropriate; production deployment remains approval-controlled. Figma publishing alone does not guarantee portable deployable source, so verify each target's import, hosting, and automation capabilities before enabling one-click deployment. Beacon pairing connects the deployed Workbench to the central Spine Platform; do not duplicate identity, databases, or business context.

The user supplied 16 Spine Platform and SpineWorkspace screenshots as screen-level migration references. The latest canonical `origin/main` indexes these sources in `docs/operations/screen-reference-sources.md` (ADR-2026-11-26-01): `SpinePlatform-main` is primary; screenshots guide structure, content, and flows, not wholesale code copying. The canonical design tokens come from `packages/design-system` v1 (Atkinson Hyperlegible, Fraunces, IBM Plex Mono, primary `#0176D3`); do not substitute the superseded v2 palette from secondary references.

The role-specific landing pages share one structure and visual shell; vary the user problem, connected-work preview, and domain features without duplicating the overall design. Keep ownership boundaries: Platform surfaces in `apps/platform`, Human/Twin and domain work in `apps/web`, and marketing pages in `apps/marketing`. Product pages should show realistic UI in context and retain distinct product roles; use screenshots as direction, not permission to replace canonical routes or functional interfaces with static mockups.

**Why:** The user adopted this as the project model and supplied screen references; the canonical repo records their source priority, product ownership, and design-token authority.

**How to apply:** Preserve the canonical repository and existing product architecture. Use the primary screen source and canonical design system selectively when migrating public/product surfaces, preserving behavior and role boundaries. Verify synchronization and each adapter before claiming automation, keep production behind reviewed approval, and keep Spine Platform as the only authority for identity and business truth.
