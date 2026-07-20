# Marketing Pages Issues & Alignment

## Current State

### Pages Implemented ✅

1. LandingPage (/)
2. PlatformPage (/platform)
3. SolutionsPage (/solutions)
4. PricingPage (/pricing)
5. AboutPage (/about)
6. ContactPage (/contact)
7. BlogPage (/blog)
8. DevelopersPage (/developers)
9. ResourcesPage (/resources)
10. ChangelogPage (/changelog)
11. PortfolioPage (/portfolio)
12. EcosystemPage (/ecosystem)
13. WorkbenchesPage (/workbenches)
14. DocsPage (/docs)

### Pages Missing ❌

- **/use-cases** - Critical! Should display 11×11 persona × industry matrix with slug-based routing

## Issues to Fix

### 1. Missing Use Cases Page (CRITICAL)

- **What**: `/use-cases` page showing persona × industry matrix
- **Why**: Central to marketing message - shows how IntegrateWise projects for different roles/departments
- **Impact**: Currently no way to demonstrate persona-specific experiences
- **Slug routing**: `/use-cases/:persona/:industry` or `/use-cases/:combination`

### 2. Marketing Pages Content Alignment

All marketing pages need alignment with the Twin infrastructure narrative:

- Emphasize Spine (shared memory), Workbench (human surface), Twin (AI home)
- Position connectors as foundational - AI connectors are core Twin infrastructure
- Reference the 11 departments × 5 industries grid for business focus

### 3. Marketing Pages to Update

| Page       | Current State      | Needs                                                                        |
| ---------- | ------------------ | ---------------------------------------------------------------------------- |
| Platform   | Basic              | Add Twin architecture diagram, emphasize Spine/Workbench/Twin layers         |
| Solutions  | 8 solutions listed | Map to personas with department/industry callouts, show AI connector support |
| Pricing    | Exists             | Add per-industry pricing tiers, highlight governance posture levels          |
| About      | Basic              | Include Twin infrastructure philosophy                                       |
| Developers | Basic              | Highlight MCP connectors, AI model routing                                   |

### 4. AI Connectors Marketing Integration

- PlatformPage should showcase AI connectors as core Twin capabilities
- Solutions page should call out AI models available per persona/industry
- Use Cases page should show which AI connectors are recommended per use case
- Navigation should include breadcrumbs/links showing Twin → AI Connector relationships

### 5. Routing Issues

- Slug-based routing works for `/marketing/:slug` pages
- Need to add `/use-cases/:combination` dynamic routing
- Marketing pages catch all via `/:slug` - could conflict with future routes (ensure conflict-free)

## Implementation Priority

1. **URGENT**: Create Use Cases page with persona/industry matrix
2. **HIGH**: Update Platform page with Twin architecture visuals
3. **HIGH**: Enhance Solutions page with AI connector callouts
4. **MEDIUM**: Update other pages with Twin narrative
5. **LOW**: Add interactive routing for nested use cases

## Content Sources

The complete marketing content brief exists in `/v0_memories/team/MEMORY.md`:

- 10 pages with complete copy
- Twin infrastructure explanation
- 11 personas × 5 industries matrix
- Pricing tiers by industry governance posture
- Continuity Bridge metaphor throughout

## Technical Notes

- Apps/web uses React Router with slug-based routing
- Marketing pages wrap with `<MarketingShell>` for meta/analytics
- Content lives in separate files in `/src/content/`
- Pages can redirect to `VITE_MARKETING_SITE_URL` when set for production migration
