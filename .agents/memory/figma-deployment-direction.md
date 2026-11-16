---
name: Figma-to-deployment pipeline
description: The adopted source and deployment model for SpineWorkspace across design and development tools.
---

Figma Make is the primary UI design, generation, refinement, and approval environment. The canonical GitHub repository owns versioned source, contracts, tests, and release manifests. Start the deployment path with Figma → GitHub → Replit; add Lovable next and v0 for supported UI workflows.

A single Spine Deployment Bridge should manage source versions, target-specific adapters, environment configuration, deployment status, and rollback. Automatic preview deployment is appropriate; production deployment remains approval-controlled. Figma publishing alone does not guarantee portable deployable source, so verify each target's import, hosting, and automation capabilities before enabling one-click deployment. Beacon pairing connects the deployed Workbench to the central Spine Platform; do not duplicate identity, databases, or business context.

**Why:** The user adopted this as the project model, and each target tool has different import and hosting capabilities.

**How to apply:** Preserve the canonical repository and existing product architecture. Verify synchronization and each adapter before claiming automation, keep production behind reviewed approval, and keep Spine Platform as the only authority for identity and business truth.
