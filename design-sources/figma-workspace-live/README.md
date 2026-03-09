# Figma Workspace-Live Design Source

This folder contains the **workspace** design and component source fetched from the Figma Make file **Workspace-Live**. It serves as the canonical design reference for the app workspace (sidebar, top bar, shell, L1 modules, intelligence overlay, command palette).

## Source

- **Figma Make URL:** [Workspace-Live](https://www.figma.com/make/pnwJsfafZHLDCzcCT6OGeY/Workspace-Live?t=hIWhasf6IIYHRKCA-1)
- **Fetched via:** Figma MCP `get_design_context` (fileKey: `pnwJsfafZHLDCzcCT6OGeY`, nodeId: `0:1`)

## Contents

| File | Description |
|------|--------------|
| `workspace-shell.tsx` | Main workspace container: Sidebar + TopBar + L1 content, CTX switcher, Deep Dive shells, Intelligence overlay, Command palette |
| `sidebar.tsx` | Context switcher (CTX), Workspace/Connect/Deep Dive/System nav, Intelligence ⌘J, user, Back to Site |
| `top-bar.tsx` | Breadcrumb, search (⌘K), notifications, RBAC role, user avatar |
| `l1-module-content.tsx` | Module → view routing (Home, Docs, Sales, Marketing, Admin, etc.) |
| `command-palette.tsx` | ⌘K palette: Quick actions, Deep Dives, core modules, search |
| `intelligence-overlay-new.tsx` | Bottom-up Intelligence overlay (Think, Spine, HITL, Act, Govern, Digital Twin, etc.) |
| `DashboardShell.tsx` | Architecture dashboard shell (L0–L3 layers, LayerAudit) — separate from main workspace |
| `spine-types.ts` | Design-time types: `CTXEnum`, `L1Module`, `IntelligenceAlert`, etc. |
| `PROJECT_STRUCTURE.md` | Figma project structure and color/architecture notes |

## Mapping to This Repo

- **Current workspace (to be replaced):** `apps/web/src/components/workspace/`
  - `workspace-shell-new.tsx` — current shell (Personal | Work views, domain from config)
  - `content-router.tsx` — lazy module routing
  - `workspace-config.ts` — domain/navigation config
- **Spine types:** `apps/web/src/components/spine/types.ts` (aligned with design `CTXEnum`, `L1Module`)
- **Domain shells:** `apps/web/src/components/domains/` (account-success, revops, salesops, personal, etc.)

**Status:** Marketing/landing pages in apps/web are updated. The **existing workspace** in apps/web is **intentionally unchanged** and will be **replaced** with this new design in **next iterations**. This folder is the single source of truth for that replacement (CTX-based sidebar, 10 contexts, L1 modules per context, Deep Dive domains: Account Success, Personal, RevOps, SalesOps).

## Usage

- **Design reference:** Use these files when implementing or updating workspace UI to match Figma.
- **Not runnable as-is:** Imports (e.g. `./spine/spine-client`, `./ui/*`, `./landing/logo`) point at Figma Make paths; the runnable code lives under `apps/web/src/`.
