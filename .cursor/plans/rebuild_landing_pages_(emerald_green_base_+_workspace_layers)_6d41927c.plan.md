---
name: Rebuild Landing Pages (Emerald Green Base + Workspace Layers)
overview: Replace the current dark landing pages with a clean Emerald Green & White design. The new structure will merge the 'Stop being the human cable' messaging with the Figma workspace components (ContextCrisisHero, WorkspacePreview, ThreePlaneArchitecture, etc.) to give the full frontend experience.
todos:
  - id: update-theme
    content: Update apps/web/src/app.css with the Emerald Green theme variables from Source 1
    status: completed
  - id: fetch-figma-components
    content: Fetch and save Figma Make components (ContextCrisisHero, WorkspacePreview, etc.) to apps/web/src/components/landing/
    status: completed
  - id: assemble-homepage
    content: Create the new HomePage.tsx assembling the fetched sections
    status: completed
  - id: update-layout
    content: Update LandingLayout.tsx to use the new Header and Footer
    status: completed
  - id: update-routes
    content: Update routes.tsx to point to the new HomePage
    status: completed
  - id: cleanup-old-landing
    content: Delete the old dark landing pages and sections from apps/web/
    status: completed
  - id: fix-imports
    content: Fix any broken import paths or UI component dependencies in the new landing pages
    status: completed
isProject: false
---

# Redo Landing Pages: Emerald Green Base + Workspace Layers

We will completely replace the current dark-themed marketing pages with the comprehensive new design from your Figma Make link and the Emerald Green design system.

### 1. Update Global Theme (Emerald Green & White Base)

- **Action:** Replace the root color variables in `apps/web/src/app.css`.
- **Source:** We will use the color palette from the first zip (`/Users/nirmal/Downloads/Design IntegrateWise UI_UX System/src/styles/theme.css`).
- **Details:** 
  - `--background: #ffffff;`
  - `--foreground: #0f1a15;`
  - `--primary: #059669;` (Emerald Green)
  - Remove the hardcoded dark `#0B0D10` body background, replacing it with pure white.

### 2. Import the New Workspace-Centric Components

- **Action:** Fetch and save the components from the Figma Make project (`fY5ZYxB5IYyZdk2AxfqV7P`) into `apps/web/src/components/landing/`.
- **Components to include:** 
  - `ContextCrisisHero.tsx` ("From Scattered Data to Clear, Confident Decisions")
  - `WorkspacePreview.tsx`
  - `ThreePlaneArchitecture.tsx`
  - `GovernedLoopSection.tsx`
  - `RoleBasedIntelligence.tsx`
  - `AudienceSection.tsx`
  - `ValueDeliveryCTA.tsx`
  - The new `Header.tsx` and `Footer.tsx`

### 3. Assemble the New HomePage and Rewire the Router

- **Action:** Rebuild `HomePage.tsx` merging the "Stop being the human cable" messaging with these new workspace preview sections.
- **Action:** Update `apps/web/src/routes.tsx` to point the index route `/` to the new `HomePage.tsx`.
- **Action:** Update `LandingLayout.tsx` to use the new `Header` and `Footer` components and remove the dark background classes.

### 4. Clean Up Old Dark Theme Pages

- **Action:** Delete the obsolete dark-themed landing files.
- **Details:** Remove the old `apps/web/src/pages/landing/` and `apps/web/src/components/landing/sections/` entirely.

### 5. Workspace Isolation

- **Action:** Retain all 599 workspace components.
- **Details:** The `/app` route and the `AppShell` will remain strictly untouched so your 25MB of core product logic is perfectly preserved.

*Note: Once you approve this plan, I will execute these steps sequentially using the MCP tools to fetch the exact components from Figma and local sources.*