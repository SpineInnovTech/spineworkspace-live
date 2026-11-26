# Spine Workspace public homepage brief (locked)

**Status:** Marketing copy reference for `apps/marketing`, aligned to the reviewed implementation on 18 Oct 2026.
**Authority:** Spine Workspace Component Catalogue + operating model (Work-centered, host-first).
**Claim gate:** See `docs/marketing/MARKETING-CLAIM-VALIDATION-GATE.md`.

## Product position

- **Spine Workspace** — human–AI shared workspace organized around **Business Context** and **Work**.
- **Business Context** — shared foundation; **Work** — durable coordination unit.
- Accounts, projects, cases, opportunities are **associated with work**, not substitutes for it.
- **Account Brief** — one illustrative capability lens; not the whole product.

**Doctrine:** Humans govern. AI helps. Spine preserves continuity.
**Anchor:** Context you own. AI you rent. Approval in between.

**Do not position as:** Account 360 only, context viewer only, integration marketplace, chatbot, autonomous agent, another dashboard.

## Host-first connections

Reuse authorized tools through compatible hosts when a supported route exposes the required capability. Host credentials stay with their owner; adding Spine Network MCP does not imply access to every private host connection. Do not ask users to reconnect the stack because role, agent, or session changed. Activation Hub is **in-bench**, not pre-work onboarding or a Platform sidebar destination.

## Homepage sections (implementation order)

The apex renders `ProductHome` inside `ProductFrame`; lens hosts render `LensAuthDoor`.

1. Hero — "Keep Your AI. Keep Your Tools. Connect Your Work.", qualified lead, unchanged CTAs and doctrine, eight-view illustrative `WorkspacePreview`.
2. Context band — existing `PageHeroVisual`, shared business context, source authority.
3. Illustrative account follow-up — five steps, clearly labelled example.
4. Product overview — linked Workbench, Twin, and Fabric cards.
5. Supporting system — Network MCP, Runtime, Platform, Marketplace.
6. How work comes together — preserve `#how-it-works`, seven steps, exact approval boundaries.
7. Boundaries — role-aware access, source authority, proposals distinct from actions.
8. Lens entry — existing fifteen lens links.
9. Final CTA — existing solution/contact destinations.
10. `ClaimNote`, followed by the shared `SiteFooter`.

Keep the current centered layout, design tokens, fonts, visuals, and interactive modes. Do not
add a parallel promise grid or comparison matrix. Keep the illustrative preview qualification
visible at every breakpoint. Hero copy must fit its container with a clear heading-to-lead gap.

## Navigation (public)

Product · Solutions · How it works · Security · Pricing | Sign in · Get started

CTA destination: `https://app.spineworkspace.com/signup?next=%2Fworkspace%2Fmy-work`

## Agent session protocol

Before editing marketing copy or homepage structure:

1. Read this file and `MARKETING-CLAIM-VALIDATION-GATE.md`.
2. Inspect `apps/marketing` implementation; preserve the effective design, preview modes, product links, and workflow anchor.
3. Classify every capability claim before publishing.
4. Record evidence in `docs/evidence/YYYY-MM-DD/` when changing live-facing claims.

Optional: sync distilled memories via `node scripts/maintenance/marketing-sync-supermemory.mjs` when `SUPERMEMORY_API_KEY` is set.
