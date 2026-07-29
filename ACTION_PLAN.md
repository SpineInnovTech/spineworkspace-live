# IntegrateWise — Action Plan

**Status:** Product shape is finalized and aligned from initial v0 through current version.
**Last updated:** 2026-07-27

---

## 1. What is locked and complete

The product shape is fully defined:

- **Workbench** — one adaptive workspace where records, documents, views, and Canvas objects live.
- **Twin** — persistent contextual identity that understands the user, their role, their tools, and their work history.
- **Co-worker** — Twin's active working relationship with the user; accepts and completes bounded work.
- **Triage Hub** — first-class communication and trust boundary between the external ecosystem and the Fortress Spine.
- **Continuity Triage Hub** — governs what enters and exits the Spine; routes external AI agents, tools, MCP clients, and workflows through a controlled access plane.
- **Spine Access Plane** — provides authorized projections, approved memory, knowledge retrieval, capability discovery, and assignment status to the external world.
- **Fortress Spine** — canonical organizational truth; never exposed directly to external AI agents.
- **Capability Fabric** — resolves what can perform a given assignment.
- **Governance** — determines authority, policy, and approval.
- **Hermes / orchestrator** — coordinates execution according to the plan and authority it receives.
- **Projection Engine** — returns updated operational reality to the Workbench.

The canonical acquisition flow is defined:

```
integratewise.ai → Activate → Choose Plugin or MCP Marketplace →
Install IW-Spine-Network Plugin or connect IW-Spine-Network MCP →
Identity + OAuth → Account/Workspace → Connect tools → Base Spine activation →
Data hydration → Adaptive Workbench → Twin observes → User assigns work →
Twin + Co-worker coordinate → Results returned
```

---

## 2. Marketing site — completed

All demo/sales CTAs were removed and replaced with marketplace activation language:

| Change         | File                                         | Before                                | After                                        |
| -------------- | -------------------------------------------- | ------------------------------------- | -------------------------------------------- |
| Primary CTA    | `apps/marketing/components/hero-section.tsx` | `Get started`                         | `Activate IntegrateWise`                     |
| Secondary CTA  | `apps/marketing/components/hero-section.tsx` | `See How It Works` → `#spine-section` | `Explore the Spine Network` → `/marketplace` |
| Header nav     | `apps/marketing/components/header.tsx`       | `Contact`                             | `Marketplace`                                |
| Final CTA      | `apps/marketing/components/final-cta.tsx`    | `Get started`                         | `Activate IntegrateWise`                     |
| Mobile nav CTA | `apps/marketing/components/header.tsx`       | `Get started` → signup                | `Activate IntegrateWise` → signup            |

Committed as `280b99f`.

---

## 3. Remaining work — action plan

### Phase 1: Marketing site content (content files only)

Update the following marketing content files to replace demo/sales language with marketplace activation language:

| File                                                                | What to change                                                                                                                                      |
| ------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| `apps/marketing/app/contact/content.tsx`                            | Replace "Get started" CTA with "Activate IntegrateWise"; remove `mailto:connect@integratewise.ai?subject=Meeting%20Request`                         |
| `apps/marketing/app/contact/page.tsx`                               | Update meta description from "Get started free or request a connector" to "Activate IntegrateWise — connect your tools and activate your workspace" |
| `apps/marketing/app/why/content.tsx`                                | Replace "Get started" CTA with "Activate IntegrateWise"                                                                                             |
| `apps/marketing/app/product/content.tsx`                            | Replace "Get started" CTAs at lines 277 and 628                                                                                                     |
| `apps/marketing/app/business-ops/content.tsx`                       | Replace "Get started" CTAs at lines 707 and 1127                                                                                                    |
| `apps/marketing/app/account-success/content.tsx`                    | Replace "Get started" CTAs at lines 317 and 528                                                                                                     |
| `apps/marketing/app/personal-ops/content.tsx`                       | Replace "Get started" CTAs at lines 138 and 368                                                                                                     |
| `apps/marketing/app/pricing/page.tsx`                               | Update "No credit card required to get started" → "No credit card required to activate"                                                             |
| `apps/marketing/app/pricing/comparison.tsx`                         | Replace "Get started" with "Activate IntegrateWise"                                                                                                 |
| `apps/marketing/app/services/content.tsx`                           | Replace "Get started →" CTAs                                                                                                                        |
| `apps/marketing/app/security/content.tsx`                           | Replace "Get started" CTA                                                                                                                           |
| `apps/marketing/app/platform/security/content.tsx`                  | Replace "Get started" CTA                                                                                                                           |
| `apps/marketing/app/platform/infrastructure/content.tsx`            | Replace "Get started" CTA                                                                                                                           |
| `apps/marketing/app/solutions/_shared/RoleSolutionLayout.tsx`       | Replace `ctaLabel = "Get started"` with `ctaLabel = "Activate IntegrateWise"`                                                                       |
| `apps/marketing/app/solutions/_shared/SignalStoryLayout.tsx`        | Same                                                                                                                                                |
| `apps/marketing/app/solutions/_shared/DayInLifeLayout.tsx`          | Same                                                                                                                                                |
| `apps/marketing/app/solutions/_shared/ExecutiveDashboardLayout.tsx` | Same                                                                                                                                                |
| `apps/marketing/app/solutions/_shared/WorkflowTransformLayout.tsx`  | Same                                                                                                                                                |
| `apps/marketing/app/solutions/_shared/IndustrySolutionLayout.tsx`   | Same                                                                                                                                                |
| `apps/marketing/EXACT_PAGE_CONTENTS.md`                             | Update all "Book a demo" and "Get started" CTA references → "Activate IntegrateWise"                                                                |
| `apps/marketing/PAGE_CONTENTS_SUMMARY.md`                           | Update "Book a demo" reference and "Demo CTA" reference                                                                                             |

### Phase 2: Shared layouts (default CTA)

These 6 shared layout files have a default `ctaLabel = "Get started"` that flows into multiple pages. Changing the default propagates the new CTA everywhere these layouts are used without an explicit override:

- `apps/marketing/app/solutions/_shared/RoleSolutionLayout.tsx`
- `apps/marketing/app/solutions/_shared/SignalStoryLayout.tsx`
- `apps/marketing/app/solutions/_shared/DayInLifeLayout.tsx`
- `apps/marketing/app/solutions/_shared/ExecutiveDashboardLayout.tsx`
- `apps/marketing/app/solutions/_shared/WorkflowTransformLayout.tsx`
- `apps/marketing/app/solutions/_shared/IndustrySolutionLayout.tsx`

### Phase 3: Verify no remaining demo/sales language

Run a final sweep:

```bash
grep -rn -i "talk to sales\|book a demo\|schedule a call\|get a demo\|request a demo\|join a demo\|speak to sales\|contact sales\|demo request" apps/marketing/ --include="*.tsx" --include="*.ts" --include="*.md"
```

Expected: zero matches (excluding the `faq-section.tsx` where "sales" appears in a product description, not a CTA).

### Phase 4: Build and verify

```bash
cd apps/marketing && pnpm build
```

Verify the built output has no remaining demo/sales language.

---

## 4. Task list summary

| #   | Task                                                                        | Status               |
| --- | --------------------------------------------------------------------------- | -------------------- |
| 1   | Replace header "Contact" → "Marketplace" and CTAs                           | ✅ Done (280b99f)    |
| 2   | Replace hero primary CTA "Get started" → "Activate IntegrateWise"           | ✅ Done (280b99f)    |
| 3   | Replace hero secondary CTA "See How It Works" → "Explore the Spine Network" | ✅ Done (280b99f)    |
| 4   | Replace final-cta "Get started" → "Activate IntegrateWise"                  | ✅ Done (280b99f)    |
| 5   | Update contact page content to remove sales-oriented language               | ⏳ Pending (Phase 1) |
| 6   | Update all content files CTAs                                               | ⏳ Pending (Phase 1) |
| 7   | Update shared layout default ctaLabel                                       | ⏳ Pending (Phase 2) |
| 8   | Update EXACT_PAGE_CONTENTS.md and PAGE_CONTENTS_SUMMARY.md                  | ⏳ Pending (Phase 1) |
| 9   | Final verification sweep for remaining demo/sales language                  | ⏳ Pending (Phase 3) |
| 10  | Build and verify marketing site                                             | ⏳ Pending (Phase 4) |
